import { signal } from '@preact/signals';

const CHIAVE = 'terminale_v2';
const vuoto = () => ({
  versione: 2,
  lezioni: {},   // { L1: true }  lezioni fatte in chat
  compiti: {},   // { 'L1-c1': 'fatto' | 'rifare' }
  progetti: {},  // { 'b-01': 'fatto' }
  errori: {},    // { 'e-01': true } errori letti bene
  prev: {},      // { L1: { g: 3, t: 5 } } previsioni per lezione
  gen: {},       // { 'dec-bin': { g, t, liv, serie } } esercizi generati
  giorni: {},    // { '2026-12-11': numero esercizi }
  attiva: null,  // lezione su cui sei adesso
  lab: {},       // { nomeMissione: true } missioni del laboratorio risolte almeno una volta
});

function carica() {
  try {
    const s = localStorage.getItem(CHIAVE);
    if (s) return { ...vuoto(), ...JSON.parse(s) };
  } catch {}
  // primo avvio: si parte da dove sei arrivato nelle chat del progetto (dicembre 2026)
  return { ...vuoto(), lezioni: { L1: true, L2: true, N1: true, N2: true }, attiva: 'L3' };
}

export const stato = signal(carica());

function salva() {
  try { localStorage.setItem(CHIAVE, JSON.stringify(stato.value)); } catch {}
}
function aggiorna(fn) {
  const s = structuredClone(stato.value);
  fn(s);
  stato.value = s;
  salva();
}

export const oggi = () => new Date().toISOString().slice(0, 10);

function contaGiorno(s) {
  const d = oggi();
  s.giorni[d] = (s.giorni[d] || 0) + 1;
}

export function segnaLezione(id, fatta) {
  aggiorna((s) => { if (fatta) s.lezioni[id] = true; else delete s.lezioni[id]; });
}
export function impostaAttiva(id) { aggiorna((s) => { s.attiva = id; }); }
export function segnaLab(svolte) { aggiorna((s) => { s.lab = { ...(s.lab || {}), ...svolte }; }); }
export function segnaCompito(id, valore) {
  aggiorna((s) => { if (valore) s.compiti[id] = valore; else delete s.compiti[id]; });
}
export function segnaProgetto(id, valore) {
  aggiorna((s) => { if (valore) s.progetti[id] = valore; else delete s.progetti[id]; });
}
export function segnaErrore(id, giusto) {
  aggiorna((s) => { if (giusto) s.errori[id] = true; contaGiorno(s); });
}
export function registraPrevisione(lezId, giusto) {
  aggiorna((s) => {
    const p = s.prev[lezId] || { g: 0, t: 0 };
    p.t++; if (giusto) p.g++;
    s.prev[lezId] = p;
    contaGiorno(s);
  });
}

// Livello adattivo: 3 giuste di fila → sale; 2 sbagliate di fila → scende
export function livello(tipoId) { return stato.value.gen[tipoId]?.liv || 1; }
export function registraGenerato(tipoId, giusto) {
  aggiorna((s) => {
    const g = s.gen[tipoId] || { g: 0, t: 0, liv: 1, serie: 0 };
    g.t++;
    if (giusto) {
      g.g++;
      g.serie = g.serie > 0 ? g.serie + 1 : 1;
      if (g.serie >= 3 && g.liv < 3) { g.liv++; g.serie = 0; }
    } else {
      g.serie = g.serie < 0 ? g.serie - 1 : -1;
      if (g.serie <= -2 && g.liv > 1) { g.liv--; g.serie = 0; }
    }
    s.gen[tipoId] = g;
    contaGiorno(s);
  });
}
export function impostaLivello(tipoId, liv) {
  aggiorna((s) => {
    const g = s.gen[tipoId] || { g: 0, t: 0, liv: 1, serie: 0 };
    g.liv = liv; g.serie = 0;
    s.gen[tipoId] = g;
  });
}

export function serieGiorni() {
  const g = stato.value.giorni;
  let n = 0;
  const d = new Date();
  if (!g[oggi()]) d.setDate(d.getDate() - 1); // oggi non ancora iniziato: conta da ieri
  while (g[d.toISOString().slice(0, 10)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function esporta() { return JSON.stringify({ app: 'terminale', ...stato.value }, null, 1); }

// "Unisci": tiene il meglio dei due (niente si perde)
export function importa(testo) {
  let dati;
  try { dati = JSON.parse(testo); } catch { return { ok: false, err: 'Il file non è un backup valido.' }; }
  if (dati.app !== 'terminale') return { ok: false, err: 'Questo backup non è di Terminale.' };
  aggiorna((s) => {
    for (const k of ['lezioni', 'progetti', 'errori', 'lab']) { s[k] = s[k] || {}; Object.assign(s[k], dati[k] || {}); }
    for (const [id, v] of Object.entries(dati.compiti || {})) if (s.compiti[id] !== 'fatto') s.compiti[id] = v;
    for (const k of ['prev', 'gen']) {
      for (const [id, v] of Object.entries(dati[k] || {})) {
        const a = s[k][id];
        s[k][id] = !a || v.t > a.t ? v : a;
      }
    }
    for (const [d, n] of Object.entries(dati.giorni || {})) s.giorni[d] = Math.max(s.giorni[d] || 0, n);
    if (!s.attiva) s.attiva = dati.attiva || null;
  });
  return { ok: true };
}

export function azzera() { stato.value = vuoto(); salva(); }
