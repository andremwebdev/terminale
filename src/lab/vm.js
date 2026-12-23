// Macchine virtuali: ogni macchina è un PC emulato (v86) con dentro Alpine Linux.
// Partono da uno "stato" già acceso, così non si aspetta l'avvio.
const RAM = 192 << 20;
// I file grossi stanno in IndexedDB: le altre app dello stesso indirizzo non lo toccano.
const NOME_DB = 'terminale-laboratorio';
const vecchia = 'terminale-laboratorio'; // cache del primo prototipo: da lì si recupera senza riscaricare
let db;
const apri = () => (db ??= new Promise((ok, no) => {
  const r = indexedDB.open(NOME_DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore('file');
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
}));
const usa = async (modo, f) => { const d = await apri(); return new Promise((ok, no) => { const t = d.transaction('file', modo); const r = f(t.objectStore('file')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };

async function salvato(chiave, url, byte) {
  try { const b = await usa('readonly', (s) => s.get(chiave)); if (b?.size === byte) return b; } catch { /* niente IndexedDB */ }
  try {
    const h = await (await caches.has(vecchia) ? (await caches.open(vecchia)).match(url) : null);
    if (h) { const b = await h.blob(); if (b.size === byte) { await usa('readwrite', (s) => s.put(b, chiave)); return b; } }
  } catch { /* si scarica */ }
  return null;
}
async function scaricato(chiave, url, avanti) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const pezzi = []; const l = r.body.getReader();
  for (;;) { const { done, value } = await l.read(); if (done) break; pezzi.push(value); avanti(value.length); }
  const b = new Blob(pezzi);
  try { await usa('readwrite', (s) => s.put(b, chiave)); } catch { senzaSpazio = true; }
  return b;
}
export let senzaSpazio = false;

export async function scarica(elenco, base, onAvanti) {
  const tot = elenco.file.reduce((s, f) => s + f.byte, 0);
  const dati = {}; const mancano = [];
  const chiave = (f) => `${f.nome}?v=${elenco.versione}`;
  for (const f of elenco.file) { const b = await salvato(chiave(f), `${base}${chiave(f)}`, f.byte); if (b) dati[f.nome] = b; else mancano.push(f); }
  let fatti = tot - mancano.reduce((s, f) => s + f.byte, 0);
  if (mancano.length) {
    try { await navigator.storage?.persist?.(); } catch { /* il browser può rifiutare */ }
    onAvanti(fatti, tot);
    for (const f of mancano) {
      try { dati[f.nome] = await scaricato(chiave(f), `${base}${chiave(f)}`, (n) => { fatti += n; onAvanti(fatti, tot); }); }
      catch (e) { throw navigator.onLine === false || e instanceof TypeError ? new Error('Manca internet e la macchina non è ancora tutta su questo dispositivo. Collegati una volta e riprova.') : e; }
    }
  }
  // versioni vecchie: via, solo dopo che quella nuova è completa
  if (!senzaSpazio) try {
    const buone = new Set(elenco.file.map(chiave));
    for (const k of await usa('readonly', (s) => s.getAllKeys())) if (!buone.has(k)) await usa('readwrite', (s) => s.delete(k));
    await caches.delete(vecchia);
  } catch { /* pazienza */ }
  const unisci = (p) => new Blob(elenco.file.filter((f) => f.nome.startsWith(p)).map((f) => dati[f.nome]));
  return {
    disco: unisci('disco'), stato: unisci('stato'),
    bios: await dati['bios.bin'].arrayBuffer(), vga: await dati['vga.bin'].arrayBuffer(),
    wasm: await dati['v86.wasm'].arrayBuffer(),
  };
}

const aperto = (blob) => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const b64 = (s) => { const u = new TextEncoder().encode(s); let r = ''; for (let i = 0; i < u.length; i += 8192) r += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(r); };
const daB64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));

export async function accendi({ dati, onTesto, onFrame }) {
  const stato = await aperto(dati.stato);
  const emu = new window.V86({
    wasm_fn: async (imp) => (await WebAssembly.instantiate(dati.wasm.slice(0), imp)).instance.exports,
    memory_size: RAM, vga_memory_size: 2 << 20,
    bios: { buffer: dati.bios.slice(0) }, vga_bios: { buffer: dati.vga.slice(0) },
    hda: { buffer: new File([dati.disco], 'disco'), async: true },
    initial_state: { buffer: stato },
    net_device: { type: 'virtio' }, preserve_mac_from_state_image: true,
    uart1: true, disable_speaker: true, disable_keyboard: true, disable_mouse: true, autostart: true,
  });
  const attesa = new Map(); let riga = ''; let n = 0;
  let pezzi = []; let inCoda = false;
  emu.add_listener('serial0-output-byte', (b) => {
    pezzi.push(b);
    if (!inCoda) { inCoda = true; setTimeout(() => { inCoda = false; const u = Uint8Array.from(pezzi); pezzi = []; onTesto?.(u); }, 8); }
  });
  // seconda seriale: il canale nascosto con cui l'app prepara e controlla le missioni
  emu.add_listener('serial1-output-byte', (b) => {
    if (b !== 10) { if (b !== 13) riga += String.fromCharCode(b); return; }
    const m = riga.match(/@@(r\d+) ?(.*)$/); riga = '';
    if (m && attesa.has(m[1])) { attesa.get(m[1])(m[2] ? daB64(m[2]) : ''); attesa.delete(m[1]); }
  });
  emu.add_listener('net0-send', (f) => onFrame?.(new Uint8Array(f)));
  await new Promise((r) => emu.add_listener('emulator-started', r));
  let fila = Promise.resolve();
  const m = {
    scrivi: (s) => emu.serial_send_bytes(0, new TextEncoder().encode(s)),
    ricevi: (f) => emu.bus.send('net0-receive', f),
    // esegue da root un comando per volta e restituisce quello che ha stampato
    esegui: (cmd, ms = 60000) => (fila = fila.catch(() => {}).then(() => new Promise((ok, no) => {
      const id = 'r' + (++n);
      const t = setTimeout(() => { attesa.delete(id); no(new Error('la macchina non risponde')); }, ms);
      attesa.set(id, (x) => { clearTimeout(t); ok(x); });
      emu.serial_send_bytes(1, new TextEncoder().encode(`${id} ${b64(cmd)}\n`));
    }))),
    spegni: () => emu.destroy(),
  };
  await m.esegui(`date -u -s @${Math.floor(Date.now() / 1000)} >/dev/null`);
  return m;
}

// Il cavo tra le macchine: ogni pacchetto passa di qui, quindi si può guardare e rallentare.
export class Rete {
  constructor(onPacchetto) { this.onPacchetto = onPacchetto; this.nodi = {}; this.ritardo = 0; }
  collega(nome, macchina) { this.nodi[nome] = macchina; }
  scollega() { this.nodi = {}; }
  manda(da, frame) {
    this.onPacchetto(da, frame, this.ritardo);
    const consegna = () => { for (const [n, m] of Object.entries(this.nodi)) if (n !== da) m.ricevi(frame); };
    if (this.ritardo) setTimeout(consegna, this.ritardo); else consegna();
  }
}
