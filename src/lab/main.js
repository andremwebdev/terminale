import { h, render } from 'preact';
import { signal, computed } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import htm from 'htm';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import { scarica, accendi, Rete, senzaSpazio } from './vm.js';
import { smonta } from './pacchetti.js';
import { partita as costruisciPartita, nuovaPartita, LEZIONI_LAB, campagna } from './missioni.js';
import { generaSfida, semeACodice, codiceASeme, semeCasuale } from './sfide.js';

const html = htm.bind(h);
const ELENCO = window.__ELENCO__;

const fase = signal('via');            // via | apro | scarico | accendo | pronto | errore
const avanti = signal(0), errore = signal('');
const scheda = signal('missioni');
const partita = signal(nuovaPartita());
const fatte = signal({}), attiva = signal(0), esito = signal(null), controllo = signal(false), indizi = signal({});
const server = signal('spento');       // spento | accendo | acceso
const pacchetti = signal([]), totale = signal(0), scelto = signal(null), moviola = signal(false), ctrl = signal(false);
const misure = signal({});
const sfida = signal(null), sfidaVinte = signal({ u: false, r: false }), sfidaIndizi = signal(0), sfidaMsg = signal('');
const modoX = signal('rete'); // rete | pipe | permessi | processi
const dentroProg = signal(''); // avviso "sei dentro un programma (Python, nano…): esci così"
let dati, mia, sua, term, fit, viaggio, prepSfida = null, preparata = null;

const rete = new Rete((da, frame, ritardo) => {
  const p = smonta(frame); p.verso = da === 'tu' ? 1 : -1; p.n = ++contati; p.ora = performance.now();
  coda.push(p); viaggio?.(p, ritardo);
  if (!attesa) { attesa = true; setTimeout(svuota, 120); }
});
let contati = 0, coda = [], attesa = false;
function svuota() { attesa = false; pacchetti.value = [...pacchetti.value, ...coda].slice(-250); coda = []; totale.value = contati; }

const md = (s) => s.split('`').map((x, i) => (i % 2 ? html`<code>${x}</code>` : x));

/* ---------- progressi (condivisi con l'app Terminale) ---------- */
// fatte = missioni risolte in QUESTA macchina (si azzera col Rimescola)
// svolte = tutto ciò che hai risolto almeno una volta (non si azzera; va nel backup dell'app)
const CHIAVE = 'terminale-lab';
const svolte = signal({});
function caricaProg() {
  try { const s = JSON.parse(localStorage.getItem(CHIAVE) || '{}'); svolte.value = s.svolte || {}; } catch { /* niente */ }
}
function salvaProg() {
  const dati = { svolte: svolte.value, aggiornato: Date.now() };
  try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); } catch { /* pieno */ }
  try { parent !== window && parent.postMessage({ terminaleLab: 'progressi', dati }, location.origin); } catch { /* niente */ }
}
function segnaFatta(id) {
  fatte.value = { ...fatte.value, [id]: true };
  if (!svolte.value[id]) { svolte.value = { ...svolte.value, [id]: true }; salvaProg(); }
}
// l'app può chiederci di saltare a una missione, o passarci un backup da unire
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return;
  const d = e.data;
  if (d.terminaleLab === 'vai') {
    scheda.value = 'missioni';
    if (d.lezione && d.lezione !== partita.value.lez) caricaLezione(d.lezione);
    else if (d.missione != null) { const i = partita.value.missioni.findIndex((m) => m.id === d.missione); if (i >= 0) { attiva.value = i; esito.value = null; } }
    // non avviamo da soli: la prima volta c'è il download, lo lanci tu con "Accendi"
  }
  if (d.terminaleLab === 'sfida') { scheda.value = 'sfide'; if (fase.value === 'pronto') avviaSfida(semeCasuale(), d.livello || 2); }
  if (d.terminaleLab === 'unisci' && d.dati?.svolte) { svolte.value = { ...d.dati.svolte, ...svolte.value }; salvaProg(); }
  if (d.terminaleLab === 'stato') salvaProg(); // ribadisce i progressi all'app
});
caricaProg();

/* ---------- macchine ---------- */
async function avvia() {
  try {
    fase.value = 'apro';
    const t0 = performance.now();
    if (!window.V86) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'v86.js'; s.onload = ok; s.onerror = () => no(new Error('v86.js non si carica')); document.head.append(s); });
    dati ??= await scarica(ELENCO, './', (n, tot) => { fase.value = 'scarico'; avanti.value = Math.min(1, n / tot); });
    const t1 = performance.now();
    await accendiMia();
    misure.value = { scarico: t1 - t0, avvio: performance.now() - t1 };
  } catch (e) { errore.value = String(e?.message || e); fase.value = 'errore'; }
}
async function accendiMia() {
  fase.value = 'accendo';
  mia = await accendi({ dati, onTesto: (u) => term?.write(u, scrutaProg), onFrame: (f) => rete.manda('tu', f) });
  await mia.esegui('ip link set eth0 down; ip link set eth0 address 02:00:00:00:00:0a; ip link set eth0 up; ip addr add 10.0.0.10/24 dev eth0');
  preparata = null;
  if (prepSfida) { for (const c of prepSfida.prepara) await mia.esegui(c, 60000); }
  else if (partita.value.campagna) { for (const m of partita.value.missioni) if (m.prepara) await mia.esegui(m.prepara); }
  else await preparaAttiva();
  rete.collega('tu', mia);
  fase.value = 'pronto';
  dimensioni(); term.reset(); mia.scrivi('\x0c'); term.focus();
}
// Prepara SOLO la missione aperta: pulizia della home + prepara in UN SOLO comando (atomico,
// così non resta mai una home pulita-ma-non-preparata). Tracciata per chiave corso#indice, e
// serializzata (lock) contro chiamate concorrenti. Campagna e sfide escluse: lì lo stato si accumula.
let preparando = Promise.resolve();
function preparaAttiva() {
  preparando = preparando.then(async () => {
    if (!mia || prepSfida || partita.value.campagna) return;
    const i = attiva.value;
    const chiave = (partita.value.lez || 'mix') + '#' + i;
    if (chiave === preparata) return;
    const m = partita.value.missioni[i];
    const pulisci = "find /home/studente -mindepth 1 -maxdepth 1 ! -name '.*' -exec rm -rf {} + 2>/dev/null";
    await mia.esegui(pulisci + ' ; ' + (m?.prepara || 'true')).catch(() => {});
    preparata = chiave;
  });
  return preparando;
}
async function ripristina(tutto) {
  mia?.spegni(); sua?.spegni(); mia = sua = null; rete.scollega(); server.value = 'spento';
  pacchetti.value = []; totale.value = contati = 0; scelto.value = null; esito.value = null;
  if (tutto) { partita.value = partita.value.campagna ? campagna() : costruisciPartita(partita.value.lez); fatte.value = {}; indizi.value = {}; attiva.value = 0; }
  try { await accendiMia(); } catch (e) { errore.value = String(e?.message || e); fase.value = 'errore'; }
  if (partita.value.missioni[attiva.value]?.rete) accendiServer();
}
// carica le missioni di un'altra lezione sulla macchina già accesa (server pulito)
async function caricaLezione(lez) {
  const eraSfida = !!prepSfida; prepSfida = null; sfida.value = null;
  partita.value = lez === 'campagna' ? campagna() : costruisciPartita(lez);
  fatte.value = {}; indizi.value = {}; attiva.value = 0; esito.value = null;
  pacchetti.value = []; totale.value = contati = 0; scelto.value = null;
  sua?.spegni(); sua = null; rete.scollega(); if (mia) rete.collega('tu', mia); server.value = 'spento';
  if (fase.value === 'pronto' && mia) {
    if (eraSfida) { mia.spegni(); mia = null; try { await accendiMia(); } catch (e) { errore.value = String(e?.message || e); fase.value = 'errore'; } } // la sfida lascia la macchina sporca: reboot pulito
    else if (partita.value.campagna) { preparata = null; for (const m of partita.value.missioni) if (m.prepara) await mia.esegui(m.prepara).catch(() => {}); }
    // altri corsi: la missione aperta la prepara l'effetto quando cambiano le missioni (chiave corso#indice diversa)
  }
}
// avvia una sfida (macchina da bucare) partendo da zero, pulita
async function avviaSfida(seme, liv) {
  prepSfida = generaSfida(seme, liv);
  sfida.value = prepSfida; sfidaVinte.value = { u: false, r: false }; sfidaIndizi.value = 0; sfidaMsg.value = ''; scheda.value = 'sfide';
  if (fase.value === 'via') return avvia();
  mia?.spegni(); sua?.spegni(); mia = sua = null; rete.scollega(); server.value = 'spento';
  pacchetti.value = []; totale.value = contati = 0; scelto.value = null;
  try { await accendiMia(); } catch (e) { errore.value = String(e?.message || e); fase.value = 'errore'; }
}
async function accendiServer() {
  if (server.value !== 'spento') return;
  server.value = 'accendo';
  try {
    const m = await accendi({ dati, onFrame: (f) => rete.manda('server', f) });
    for (const c of partita.value.server.prepara) await m.esegui(c);
    sua = m; rete.collega('server', m); server.value = 'acceso';
  } catch (e) { server.value = 'spento'; esito.value = { ok: false, t: 'Il server non parte: ' + e.message }; }
}
function dimensioni() {
  if (!fit) return; try { fit.fit(); } catch { return; }
  mia?.esegui(`stty -F /dev/ttyS0 rows ${term.rows} cols ${term.cols}`).catch(() => {});
}

/* ---------- terminale ---------- */
// Capisce se sei "dentro" un programma interattivo (Python, SQLite, oppure nano/vim/less a tutto
// schermo) e come uscirne: così non resti bloccato a scrivere comandi dove non vengono capiti.
function scrutaProg() {
  if (!term) return;
  try {
    const buf = term.buffer.active;
    if (buf.type === 'alternate') { // nano, vim, less, man, top… usano lo "schermo alternato"
      dentroProg.value = 'Sei in un programma a tutto schermo. Per uscire: nano → Ctrl+X · vim → Esc poi :q! e Invio · less/man/top → q';
      return;
    }
    const riga = buf.getLine(buf.baseY + buf.cursorY)?.translateToString(true) || '';
    if (/^(>>>|\.\.\.)( |$)/.test(riga)) dentroProg.value = 'Sei dentro Python (prompt >>>). Esci con exit() e Invio, oppure Ctrl-D. I comandi di shell (sudo, cat…) qui danno SyntaxError.';
    else if (/^sqlite>/.test(riga)) dentroProg.value = 'Sei dentro SQLite. Esci con .quit e Invio, oppure Ctrl-D.';
    else dentroProg.value = '';
  } catch { /* xterm non ancora pronto */ }
}
const TASTI = [['Esc', '\x1b'], ['Tab', '\t'], ['Ctrl', null], ['↑', '\x1b[A'], ['↓', '\x1b[B'], ['←', '\x1b[D'], ['→', '\x1b[C'], ['|', '|'], ['/', '/'], ['-', '-'], ['~', '~'], ['>', '>']];
function invia(s) {
  if (ctrl.value && s.length === 1 && /[a-z\[\\\]]/i.test(s)) { s = String.fromCharCode(s.toUpperCase().charCodeAt(0) & 31); ctrl.value = false; }
  mia?.scrivi(s);
}
// Frecce: tieni premuto e il cursore continua a muoversi (niente più tap-tap-tap).
const FRECCE = new Set(['\x1b[A', '\x1b[B', '\x1b[C', '\x1b[D']);
let ripeti = null;
function iniziaRipeti(s) {
  fermaRipeti();
  invia(s); // una subito
  const t = setTimeout(() => { if (ripeti) ripeti.iv = setInterval(() => invia(s), 55); }, 350);
  ripeti = { t, iv: null };
}
function fermaRipeti() {
  if (!ripeti) return;
  clearTimeout(ripeti.t);
  if (ripeti.iv) clearInterval(ripeti.iv);
  ripeti = null;
}
function Schermo() {
  const r = useRef();
  useEffect(() => {
    term = new Terminal({ fontSize: innerWidth < 700 ? 13 : 15, cursorBlink: true, scrollback: 3000, fontFamily: 'ui-monospace,"SF Mono",Menlo,Consolas,"DejaVu Sans Mono",monospace',
      theme: { background: '#0a0e13', foreground: '#d7dde6', cursor: '#39d353', green: '#39d353', blue: '#58a6ff', red: '#f0605a', yellow: '#e3a008', brightBlack: '#6b7483' } });
    fit = new FitAddon(); term.loadAddon(fit); term.open(r.current); fit.fit(); term.onData(invia);
    window.__term = term;
    // scorrimento col dito: su mobile xterm non lo gestisce bene da solo, lo traduciamo noi in righe
    const el = r.current;
    let yPrec = 0, resto = 0, attivo = false;
    const altezzaRiga = () => { const vp = el.querySelector('.xterm-viewport'); return vp && term.rows ? vp.clientHeight / term.rows : 18; };
    const tStart = (e) => { if (e.touches.length === 1) { yPrec = e.touches[0].clientY; resto = 0; attivo = true; } else attivo = false; };
    const tMove = (e) => {
      if (!attivo || e.touches.length !== 1) return;
      e.preventDefault(); // prendiamo noi lo scorrimento verticale, niente lotta con lo scroll nativo
      const y = e.touches[0].clientY; resto += yPrec - y; yPrec = y;
      const h = altezzaRiga(); const righe = Math.trunc(resto / h);
      if (righe) { term.scrollLines(righe); resto -= righe * h; }
    };
    el.addEventListener('touchstart', tStart, { passive: true });
    el.addEventListener('touchmove', tMove, { passive: false });
    let t; const o = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(dimensioni, 180); }); o.observe(r.current);
    return () => { o.disconnect(); el.removeEventListener('touchstart', tStart); el.removeEventListener('touchmove', tMove); };
  }, []);
  return html`<section class="schermo">
    <div class="xt"><div class="xt-dentro" ref=${r}></div></div>
    ${fase.value !== 'pronto' && html`<div class="velo"><${Velo} /></div>`}
    ${dentroProg.value && html`<div class="dentro-prog">💡 ${dentroProg.value}</div>`}
    <div class="tasti">${TASTI.map(([n, s]) => FRECCE.has(s)
      ? html`<button onContextMenu=${(e) => e.preventDefault()} onPointerDown=${(e) => { e.preventDefault(); term.focus(); iniziaRipeti(s); }} onPointerUp=${fermaRipeti} onPointerLeave=${fermaRipeti} onPointerCancel=${fermaRipeti}>${n}</button>`
      : html`<button class=${n === 'Ctrl' && ctrl.value ? 'on' : ''} onPointerDown=${(e) => e.preventDefault()} onClick=${() => { if (s === null) ctrl.value = !ctrl.value; else invia(s); term.focus(); }}>${n}</button>`)}</div>
  </section>`;
}
function Velo() {
  const mb = Math.round(ELENCO.file.reduce((s, f) => s + f.byte, 0) / 1e6);
  if (fase.value === 'via') return html`<h2>Un Linux vero, qui dentro</h2><p>Non è una simulazione: è un piccolo PC con Alpine Linux che gira nella pagina. Puoi rompere tutto, il tuo dispositivo non se ne accorge.</p><button class="grande" onClick=${avvia}>Accendi</button><small>La prima volta scarica ${mb} MB, meglio col Wi-Fi. Poi li tiene.</small>`;
  if (fase.value === 'scarico') return html`<p>Scarico la macchina… ${Math.round(avanti.value * mb)} di ${mb} MB</p><div class="barra"><div style=${{ width: avanti.value * 100 + '%' }}></div></div>`;
  if (fase.value === 'apro') return html`<p>Apro la macchina già scaricata…</p>`;
  if (fase.value === 'accendo') return html`<p>Accendo…</p>`;
  return html`<h2>Non è partito</h2><p>${errore.value}</p><button class="grande" onClick=${avvia}>Riprova</button>`;
}

/* ---------- missioni ---------- */
function Missioni() {
  const { missioni } = partita.value; const i = attiva.value; const m = missioni[i]; const quanti = indizi.value[m.id] || 0;
  const campo = useRef();
  useEffect(() => {
    if (fase.value !== 'pronto') return;
    preparaAttiva().then(() => { if (m.rete) accendiServer(); });
  }, [i, fase.value, missioni]);
  const verifica = async (e) => {
    e?.preventDefault(); if (controllo.value || fase.value !== 'pronto') return;
    controllo.value = true; esito.value = null;
    let r; try { r = await m.controlla(mia, campo.current?.value || '', sua); } catch (x) { r = 'La macchina non risponde. Prova a ripristinarla.'; }
    controllo.value = false;
    if (r === true) segnaFatta(m.id);
    esito.value = r === true ? { ok: true, t: m.fine || 'Fatto. Controllato sulla macchina, non sulla fiducia.' } : { ok: false, t: r };
  };
  const vaiA = (j) => { attiva.value = j; esito.value = null; if (campo.current) campo.current.value = ''; };
  return html`<div class="missioni">
    <div class="scelta-lez">
      <select value=${partita.value.campagna ? 'campagna' : (partita.value.lez || '')} onChange=${(e) => caricaLezione(e.target.value || null)} aria-label="Scegli le missioni">
        <option value="">Assaggio (misto)</option>
        <option value="campagna">★ Campagna Moka Nera</option>
        <optgroup label="Lezioni del corso">
          ${LEZIONI_LAB.filter((l) => !l.strumento).map((l) => html`<option value=${l.lez}>${l.nome}</option>`)}
        </optgroup>
        <optgroup label="Percorsi sugli strumenti">
          ${LEZIONI_LAB.filter((l) => l.strumento).map((l) => html`<option value=${l.lez}>${l.nome}</option>`)}
        </optgroup>
      </select>
      <span class="svolte-n">${Object.keys(svolte.value).length} risolte</span>
    </div>
    <div class="passi">${missioni.map((x, j) => html`<button class=${(j === i ? 'on ' : '') + (fatte.value[x.id] ? 'ok' : '')} onClick=${() => vaiA(j)} aria-label=${x.titolo}>${fatte.value[x.id] ? '✓' : j + 1}</button>`)}</div>
    <h2>${m.titolo}</h2><p>${md(m.testo)}</p>
    ${m.rete && html`<p class="stato"><i class=${server.value}></i>${{ spento: 'L\'altra macchina è spenta', accendo: 'Accendo l\'altra macchina…', acceso: 'L\'altra macchina è accesa, da qualche parte in rete' }[server.value]}</p>`}
    <form onSubmit=${verifica}>${m.risposta && html`<input ref=${campo} key=${m.id} id="risposta" placeholder=${m.risposta} autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="La tua risposta" />`}
      <button class="grande" disabled=${controllo.value || fase.value !== 'pronto' || (m.rete && server.value !== 'acceso')}>${controllo.value ? 'Guardo…' : 'Controlla'}</button></form>
    ${esito.value && html`<div class=${'esito ' + (esito.value.ok ? 'ok' : 'no')}><p>${esito.value.t}</p>${esito.value.ok && i < missioni.length - 1 && html`<button class="link" onClick=${() => vaiA(i + 1)}>Prossima: ${missioni[i + 1].titolo}</button>`}</div>`}
    <div class="indizi">${m.indizi.slice(0, quanti).map((t) => html`<p>${md(t)}</p>`)}
      ${quanti < m.indizi.length && html`<button class="link" onClick=${() => { indizi.value = { ...indizi.value, [m.id]: quanti + 1 }; }}>${quanti === 0 ? 'Dammi un indizio' : quanti === m.indizi.length - 1 ? 'Mostrami come si fa' : 'Un altro indizio'}</button>`}</div>
  </div>`;
}

/* ---------- raggi X ---------- */
const COL = { ARP: '#e3a008', ICMP: '#d27bff', TCP: '#58a6ff', HTTP: '#39d353', SSH: '#ff8a5c', UDP: '#4fd1c5' };
const LIV = { 2: '#e3a008', 2.5: '#e3a008', 3: '#d27bff', 4: '#58a6ff', 7: '#39d353' };
function Cavo() {
  const r = useRef();
  useEffect(() => {
    let vivi = 0;
    viaggio = (p, ritardo) => {
      if (!r.current || vivi > 24) return; vivi++;
      const d = document.createElement('span'); d.className = 'punto'; d.textContent = p.bandiere?.includes('SYN') ? p.bandiere.join('+') : p.proto; d.style.background = COL[p.proto] || '#8a94a3';
      r.current.append(d); const w = r.current.clientWidth - d.offsetWidth; const [x, y] = p.verso > 0 ? [0, w] : [w, 0];
      d.style.top = p.verso > 0 ? '6px' : '34px';
      d.animate([{ transform: `translateX(${x}px)` }, { transform: `translateX(${y}px)` }], { duration: Math.max(ritardo, 420), easing: 'linear' }).onfinish = () => { d.remove(); vivi--; };
    };
    return () => { viaggio = null; };
  }, []);
  return html`<div class="cavo"><div class="nodo"><b>tu</b><span>10.0.0.10</span></div><div class="filo" ref=${r}></div>
    <div class=${'nodo ' + server.value}><b>${server.value === 'acceso' ? 'server' : 'nessuno'}</b><span>${fatte.value.host ? partita.value.server.ip : '10.0.0.?'}</span></div></div>`;
}
function Livelli({ p }) {
  const col = new Array(p.byte.length); for (const l of p.livelli) for (let i = l.da; i < l.a; i++) col[i] = LIV[l.n];
  const mostra = Math.min(p.byte.length, 160);
  return html`<div class="livelli-x">
    <button class="link" onClick=${() => { scelto.value = null; }}>Torna alla lista</button>
    <h2>${p.titolo}</h2><p class="dim">Pacchetto ${p.n}, ${p.byte.length} byte, ${p.verso > 0 ? 'da te al server' : 'dal server a te'}. Ogni livello è dentro quello sopra.</p>
    ${p.livelli.map((l, i) => html`<div class="liv" style=${{ '--c': LIV[l.n], marginLeft: i * 10 + 'px' }}>
      <div class="liv-t"><b>${l.nome}</b><span>${l.n === 2.5 ? 'livello 2/3' : 'livello ' + l.n}, ${l.a - l.da} byte</span></div>
      <p>${l.cosa}</p>
      ${l.testo ? html`<pre>${l.testo}</pre>` : html`<dl>${l.campi.map(([k, v]) => html`<dt>${k}</dt><dd>${v}</dd>`)}</dl>`}</div>`)}
    <h3>I byte veri</h3><div class="hex">${Array.from(p.byte.subarray(0, mostra), (b, i) => html`<span style=${{ color: col[i] || '#6b7483' }}>${b.toString(16).padStart(2, '0')}</span>`)}${p.byte.length > mostra && html`<span class="dim">…altri ${p.byte.length - mostra}</span>`}</div>
  </div>`;
}
const recenti = computed(() => pacchetti.value.slice(-120).reverse());
function RaggiRete() {
  if (server.value === 'spento') return html`<div class="vuoto"><${Cavo} /><p>Sul cavo non c'è nessun altro. Accendi la seconda macchina e poi, dal terminale, prova a farle un ping o a cercarla con nmap.</p><button class="grande" disabled=${fase.value !== 'pronto'} onClick=${accendiServer}>Accendi l'altra macchina</button></div>`;
  return html`<div>
    <${Cavo} />
    ${scelto.value ? html`<${Livelli} p=${scelto.value} />` : html`
      <div class="comandi"><label><input type="checkbox" checked=${moviola.value} onChange=${(e) => { moviola.value = e.target.checked; rete.ritardo = moviola.value ? 450 : 0; }} /> Moviola</label>
        <span class="dim">${totale.value} pacchetti</span><button class="link" onClick=${() => { pacchetti.value = []; totale.value = contati = 0; }}>Svuota</button></div>
      ${moviola.value && html`<p class="dim">La rete ora è lenta davvero: ogni pacchetto ci mette 450 ms. Guarda il tempo che ti dice ping.</p>`}
      ${!recenti.value.length && html`<p class="dim">Ancora silenzio. Prova dal terminale: ${md('`ping -c 2 10.0.0.…` o `sudo nmap -sn 10.0.0.0/24`')}</p>`}
      <div class="lista-p">${recenti.value.map((p) => html`<button key=${p.n} onClick=${() => { scelto.value = p; }}><span class="fr">${p.verso > 0 ? '→' : '←'}</span><span class="pr-t" style=${{ color: COL[p.proto] || '#8a94a3' }}>${p.proto}</span><span class="ti">${p.titolo}</span></button>`)}</div>`}
  </div>`;
}

// ── Pipe: mostra cosa scorre dopo ogni | di una pipeline ──
const PIPE_ESEMPI = ['cat /etc/passwd | cut -d: -f1 | sort', 'ls -la /etc | grep conf | wc -l', 'ps aux | awk \'{print $1}\' | sort | uniq -c'];
function RaggiPipe() {
  const inp = useRef(); const [stadi, setStadi] = useState(null); const [occupato, setOccupato] = useState(false);
  const guarda = async (testo) => {
    const t = (testo ?? inp.current?.value ?? '').trim(); if (!t || !mia) return;
    if (/[>`;&]|rm\s|mkfs|dd\s/.test(t)) { setStadi([{ err: 'Per i raggi X tieniti a una pipeline semplice, senza `>`, `;`, `&` o comandi che cancellano.' }]); return; }
    if (inp.current) inp.current.value = t;
    setOccupato(true); setStadi(null);
    const parti = t.split('|').map((x) => x.trim()).filter(Boolean);
    const out = [];
    for (let i = 0; i < parti.length; i++) {
      const pref = parti.slice(0, i + 1).join(' | ');
      const r = await mia.esegui(`{ ${pref} ; } 2>&1 | head -c 4000`, 30000).catch(() => '(errore)');
      const righe = r ? r.replace(/\n$/, '').split('\n') : [];
      out.push({ cmd: parti[i], righe: righe.slice(0, 12), n: righe.length, tronco: righe.length > 12 });
    }
    setStadi(out); setOccupato(false);
  };
  return html`<div class="rx-pipe">
    <p class="dim">Scrivi una pipeline (comandi uniti da <code>|</code>). Vedi cosa esce <b>dopo ogni passaggio</b>: così capisci chi filtra cosa.</p>
    <div class="rx-riga"><input ref=${inp} placeholder="cat file | sort | uniq -c" onKeyDown=${(e) => e.key === 'Enter' && guarda()} /><button class="btn" disabled=${occupato || fase.value !== 'pronto'} onClick=${() => guarda()}>guarda</button></div>
    <div class="rx-esempi">${PIPE_ESEMPI.map((e) => html`<button class="chip" onClick=${() => guarda(e)}>${e.split('|')[0].trim()}…</button>`)}</div>
    ${occupato && html`<p class="dim">Eseguo un pezzo alla volta…</p>`}
    ${stadi?.[0]?.err && html`<p class="sfide-msg">${md(stadi[0].err)}</p>`}
    ${stadi && !stadi[0]?.err && html`<div class="pipe-stadi">${stadi.map((s, i) => html`
      <div class="pipe-stadio">
        <div class="pipe-cmd"><span class="pipe-n">${i + 1}</span><code>${s.cmd}</code><span class="dim">${s.n} righe</span></div>
        <pre class="out">${s.righe.join('\n')}${s.tronco ? '\n…' : ''}</pre>
        ${i < stadi.length - 1 && html`<div class="pipe-giu">│ passa a ${stadi[i + 1].cmd.split(' ')[0]}</div>`}
      </div>`)}</div>`}
  </div>`;
}

// ── Permessi: smonta rwx di un file per utente/gruppo/altri ──
function terna(n) { return [[4, 'r', 'leggere'], [2, 'w', 'scrivere'], [1, 'x', 'eseguire/entrare']].map(([b, l, d]) => ({ l, d, on: !!(n & b) })); }
function RaggiPermessi() {
  const inp = useRef(); const [dati, setDati] = useState(null); const [occupato, setOccupato] = useState(false);
  const guarda = async (testo) => {
    const p = (testo ?? inp.current?.value ?? '').trim(); if (!p || !mia) return;
    if (inp.current) inp.current.value = p;
    setOccupato(true);
    const r = await mia.esegui(`stat -c '%a|%U|%G|%F' ${JSON.stringify(p)} 2>&1; echo '---'; id -nG studente 2>/dev/null`, 20000).catch(() => '');
    const [riga, grp] = r.split('---');
    const m = riga.trim().match(/^(\d+)\|([^|]+)\|([^|]+)\|(.+)$/);
    if (!m) { setDati({ err: `Non riesco a leggere ${p}: ${riga.trim().slice(0, 80)}` }); setOccupato(false); return; }
    const ott = m[1].slice(-3).padStart(3, '0');
    const gruppi = (grp || '').trim().split(/\s+/);
    const chi = m[2] === 'studente' ? 'u' : gruppi.includes(m[3]) ? 'g' : 'o';
    setDati({ path: p, ott, owner: m[2], gruppo: m[3], tipo: m[4], dir: /directory/i.test(m[4]), terne: [terna(+ott[0]), terna(+ott[1]), terna(+ott[2])], chi });
    setOccupato(false);
  };
  const ETICH = [['u', 'proprietario'], ['g', 'gruppo'], ['o', 'tutti gli altri']];
  return html`<div class="rx-perm">
    <p class="dim">Scrivi il percorso di un file o cartella: vedo i permessi smontati, e cosa puoi farci <b>tu</b> (studente).</p>
    <div class="rx-riga"><input ref=${inp} placeholder="/home/studente oppure un file" onKeyDown=${(e) => e.key === 'Enter' && guarda()} /><button class="btn" disabled=${occupato || fase.value !== 'pronto'} onClick=${() => guarda()}>guarda</button></div>
    ${dati?.err && html`<p class="sfide-msg">${dati.err}</p>`}
    ${dati && !dati.err && html`<div>
      <p class="perm-tit"><code>${dati.path}</code> · ${dati.tipo} · <b>${dati.ott}</b> · di ${dati.owner}:${dati.gruppo}</p>
      <div class="perm-griglia">${dati.terne.map((t, i) => html`<div class=${'perm-col' + (ETICH[i][0] === dati.chi ? ' tu' : '')}>
        <div class="perm-et">${ETICH[i][1]}${ETICH[i][0] === dati.chi ? ' · sei tu' : ''}</div>
        ${t.map((p) => html`<div class=${'perm-bit ' + (p.on ? 'si' : 'no')}><b>${p.l}</b><span>${dati.dir && p.l === 'x' ? 'entrare' : dati.dir && p.l === 'w' ? 'creare/cancellare dentro' : dati.dir && p.l === 'r' ? 'elencare' : p.d}</span>${p.on ? '✓' : '✗'}</div>`)}
      </div>`)}</div>
      <p class="dim">La colonna evidenziata è quella che vale per te: ${dati.chi === 'u' ? 'sei il proprietario' : dati.chi === 'g' ? 'sei nel gruppo' : 'non sei né proprietario né nel gruppo, quindi conta "tutti gli altri"'}.</p>
    </div>`}
  </div>`;
}

// ── Processi: l'albero chi-ha-lanciato-chi ──
function RaggiProcessi() {
  const [albero, setAlbero] = useState(null); const [occupato, setOccupato] = useState(false);
  const aggiorna = async () => {
    if (!mia) return; setOccupato(true);
    const r = await mia.esegui(`for d in /proc/[0-9]*; do s=$(cat $d/stat 2>/dev/null) || continue; u=$(stat -c %U $d 2>/dev/null); echo "$u $s"; done`, 20000).catch(() => '');
    const nodi = {};
    for (const riga of r.split('\n')) {
      const m = riga.match(/^(\S+)\s+(\d+)\s+\((.*)\)\s+\S+\s+(\d+)/);
      if (m) nodi[m[2]] = { pid: +m[2], user: m[1], comm: m[3], ppid: +m[4], figli: [] };
    }
    for (const n of Object.values(nodi)) if (nodi[n.ppid] && n.ppid !== n.pid) nodi[n.ppid].figli.push(n);
    const radici = Object.values(nodi).filter((n) => !nodi[n.ppid] || n.ppid === n.pid).sort((a, b) => a.pid - b.pid);
    setAlbero({ radici, tot: Object.keys(nodi).length }); setOccupato(false);
  };
  useEffect(() => { if (fase.value === 'pronto' && !albero) aggiorna(); }, [fase.value]);
  const Ramo = ({ n, liv }) => html`<div class="proc-n" style=${{ marginLeft: liv * 16 + 'px' }}>
    <span class="proc-pid">${n.pid}</span><span class=${'proc-comm' + (n.user === 'root' ? ' root' : '')}>${n.comm}</span><span class="proc-u">${n.user}</span>
    ${n.figli.sort((a, b) => a.pid - b.pid).map((f) => html`<${Ramo} n=${f} liv=${liv + 1} />`)}
  </div>`;
  return html`<div class="rx-proc">
    <div class="rx-riga"><p class="dim" style="flex:1">Ogni processo è lanciato da un altro (il "genitore"). <span class="proc-u root">root</span> = coi poteri massimi.</p><button class="btn" disabled=${occupato || fase.value !== 'pronto'} onClick=${aggiorna}>aggiorna</button></div>
    ${albero && html`<p class="dim">${albero.tot} processi</p><div class="proc-albero">${albero.radici.map((n) => html`<${Ramo} n=${n} liv=${0} />`)}</div>`}
  </div>`;
}

function RaggiX() {
  const modi = [['rete', 'Rete'], ['pipe', 'Pipe'], ['permessi', 'Permessi'], ['processi', 'Processi']];
  return html`<div>
    <div class="rx-modi">${modi.map(([id, n]) => html`<button class=${modoX.value === id ? 'on' : ''} onClick=${() => { modoX.value = id; }}>${n}</button>`)}</div>
    ${modoX.value === 'rete' ? html`<${RaggiRete} />` : modoX.value === 'pipe' ? html`<${RaggiPipe} />` : modoX.value === 'permessi' ? html`<${RaggiPermessi} />` : html`<${RaggiProcessi} />`}
  </div>`;
}

/* ---------- sfide (macchine da bucare) ---------- */
function Sfide() {
  const fu = useRef(), fr = useRef();
  const [liv, setLiv] = useState(2);
  const [codice, setCodice] = useState('');
  const s = sfida.value; const v = sfidaVinte.value;
  const controlla = (quale) => {
    const val = (quale === 'u' ? fu : fr).current?.value.trim();
    const giusto = quale === 'u' ? s.flagUser : s.flagRoot;
    if (val === giusto) {
      const nv = { ...v, [quale]: true }; sfidaVinte.value = nv;
      if (nv.u && nv.r) { segnaFatta(`sfida-l${s.livello}`); sfidaMsg.value = ''; }
    } else sfidaMsg.value = quale === 'u' ? 'Il codice utente non è questo. È in `user.txt`, nella home dell\'altro utente.' : 'Il codice di root non è questo. È in `/root/root.txt`.';
  };
  if (fase.value !== 'pronto' && !s) return html`<p class="dim">Accendi prima la macchina qui a sinistra, poi genera una sfida.</p>`;
  if (!s) return html`<div class="sfide-intro">
    <h2>Sfide infinite</h2>
    <p class="dim">Una macchina generata a caso. Parti come <code>studente</code>, con pochi poteri: devi salire fino a <b>root</b> trovando due codici — <code>user.txt</code> (di un altro utente) e <code>root.txt</code>. Nessun indizio automatico: solo tu, il terminale e i tuoi strumenti.</p>
    <p class="dim">Pensate per <b>dopo</b> aver fatto le lezioni e la campagna: qui si usa tutto insieme (recon, permessi, sudo, SUID, john…).</p>
    <div class="sfide-liv"><span>Difficoltà:</span>${[1, 2, 3].map((n) => html`<button class=${liv === n ? 'on' : ''} onClick=${() => setLiv(n)}>${'●'.repeat(n)}${'○'.repeat(3 - n)}</button>`)}</div>
    <button class="grande" disabled=${fase.value !== 'pronto'} onClick=${() => avviaSfida(semeCasuale(), liv)}>Genera una macchina</button>
    <div class="sfide-codice">
      <span class="dim">oppure la stessa macchina di un amico, dal suo codice:</span>
      <div><input value=${codice} onInput=${(e) => setCodice(e.target.value)} placeholder="codice (6 caratteri)" maxlength="6" />
        <button class="btn" disabled=${fase.value !== 'pronto' || !codice.trim()} onClick=${() => avviaSfida(codiceASeme(codice.trim()), liv)}>Vai</button></div>
    </div>
  </div>`;
  const finita = v.u && v.r;
  return html`<div class="sfide">
    <div class="sfide-testa">
      <div><b>Macchina</b> <span class="cod">#${semeACodice(s.seme)}</span> · ${'●'.repeat(s.livello)}${'○'.repeat(3 - s.livello)}</div>
      <button class="link" onClick=${() => { navigator.clipboard?.writeText(semeACodice(s.seme)).catch(() => {}); sfidaMsg.value = 'Codice copiato: passalo a un amico per la stessa macchina.'; }}>copia il codice</button>
    </div>
    <p class="dim">Sei <code>studente</code>. Trova i due codici e incollali qui. ${s.lento ? 'Una via richiede un po\' di pazienza.' : ''}</p>
    <div class=${'sfide-flag' + (v.u ? ' ok' : '')}>
      <label>user.txt ${v.u ? '✓' : ''}</label>
      ${v.u ? html`<code>${s.flagUser}</code>` : html`<div><input ref=${fu} placeholder="moka{…}" autocapitalize="off" autocomplete="off" spellcheck="false" /><button class="btn" onClick=${() => controlla('u')}>invia</button></div>`}
    </div>
    <div class=${'sfide-flag' + (v.r ? ' ok' : '')}>
      <label>root.txt ${v.r ? '✓' : ''}</label>
      ${v.r ? html`<code>${s.flagRoot}</code>` : html`<div><input ref=${fr} placeholder="moka{…}" autocapitalize="off" autocomplete="off" spellcheck="false" /><button class="btn" onClick=${() => controlla('r')}>invia</button></div>`}
    </div>
    ${sfidaMsg.value && html`<p class="sfide-msg">${md(sfidaMsg.value)}</p>`}
    ${finita && html`<div class="sfide-fine">
      <h3>Dentro. Sei root.</h3>
      <p>La strada prevista era: <b>${s.titoli.utente}</b> per diventare <code>${s.utente}</code>, poi <b>${s.titoli.root}</b> per arrivare a root. C'erano ${s.livello === 1 ? 'poche' : 'parecchie'} false piste.</p>
      <details><summary class="link">come si risolveva, passo per passo</summary>
        <ol class="sfide-sol">${s.soluzione.map((c) => html`<li><code>${c}</code></li>`)}</ol></details>
    </div>`}
    <div class="sfide-azioni">
      <button class="btn" disabled=${fase.value !== 'pronto'} onClick=${() => avviaSfida(semeCasuale(), s.livello)}>Nuova macchina</button>
      ${!finita && sfidaIndizi.value < 2 && html`<button class="link" onClick=${() => { sfidaIndizi.value++; }}>sono bloccato, dammi un indizio</button>`}
    </div>
    ${sfidaIndizi.value > 0 && !finita && html`<div class="sfide-indizi">${s.indizi.slice(0, sfidaIndizi.value).map((t) => html`<p>${md(t)}</p>`)}</div>`}
  </div>`;
}

function App() {
  return html`<div class="lab"><${Schermo} />
    <aside><nav>${[['missioni', 'Missioni'], ['raggi', 'Raggi X'], ['sfide', 'Sfide']].map(([id, n]) => html`<button class=${scheda.value === id ? 'on' : ''} onClick=${() => { scheda.value = id; }}>${n}</button>`)}
      <span class="spazio"></span>${scheda.value !== 'sfide' && html`<button class="rip" disabled=${fase.value !== 'pronto'} onClick=${() => ripristina(false)}>Ripristina</button><button class="rip" disabled=${fase.value !== 'pronto'} onClick=${() => ripristina(true)}>Rimescola</button>`}</nav>
      <div class="corpo">${scheda.value === 'missioni' ? html`<${Missioni} />` : scheda.value === 'sfide' ? html`<${Sfide} />` : html`<${RaggiX} />`}
      ${misure.value.avvio && scheda.value === 'missioni' && html`<p class="misure">Su questo dispositivo: accesa in ${(misure.value.avvio / 1000).toFixed(1)} s.${senzaSpazio ? ' Non c\'è spazio per tenerla salvata: offline non partirà.' : ''}</p>`}</div></aside></div>`;
}
// Tastiera a schermo: quando si apre resta solo la parte in cui si sta scrivendo.
const vv = window.visualViewport; const massima = {};
function tastiera() {
  if (!vv || vv.scale > 1.05) return;
  const w = Math.round(vv.width), a = vv.height; massima[w] = Math.max(massima[w] || 0, a);
  const aperta = a < massima[w] * 0.78 && massima[w] - a > 140;
  const lab = document.querySelector('.lab'); if (!lab) return;
  lab.style.height = a + 'px';
  const inRisposta = document.activeElement?.id === 'risposta';
  lab.classList.toggle('kb-term', aperta && !inRisposta); lab.classList.toggle('kb-form', aperta && inRisposta);
  if (aperta) scrollTo(0, 0);
}
render(html`<${App} />`, document.getElementById('app'));
tastiera(); vv?.addEventListener('resize', tastiera); addEventListener('focusin', () => setTimeout(tastiera, 60));
window.__lab = { fase, server, partita, pacchetti, fatte, attiva, scheda, svolte, caricaLezione, sfida, sfidaVinte, avviaSfida, get mia() { return mia; }, get sua() { return sua; } };
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.__SENZA_SW__) navigator.serviceWorker.register('./sw.js').catch(() => {});
