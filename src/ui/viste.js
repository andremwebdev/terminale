import { useState, useMemo } from 'preact/hooks';
import { html, Md, MdC, MdI, vai, Codice, Dove, Indietro, Barra, Sessione, apriLab, apriLabSfida } from './comuni.js';
import { FASI, LEZIONI, lezione, SETUP_TERMUX } from '../data/corsi.js';
import { ERRORI } from '../data/errori.js';
import { PROGETTI } from '../data/progetti.js';
import { GLOSSARIO, SYNOPSIS } from '../data/glossario.js';
import { STRUMENTI } from '../data/strumenti.js';
import { FAMIGLIE, TUTTI_TIPI } from '../gen/index.js';
import { pick, shuffle } from '../gen/util.js';
import {
  stato, segnaLezione, impostaAttiva, segnaCompito, segnaProgetto, segnaErrore, registraPrevisione,
  registraGenerato, livello, impostaLivello, serieGiorni, oggi, esporta, importa, azzera,
} from '../stato.js';

// ───────── costruttori di esercizi ─────────
const daPrevisione = (p, lez) => ({ ...p, _lez: lez, _et: lez });
const daErrore = (er) => ({
  tipo: 'scelta', cmd: er.cmd, errore: er.errore, domanda: 'Cosa ti sta dicendo il terminale?',
  opzioni: er.opzioni, giusta: er.giusta, _err: er.id, _et: 'errore · ' + er.lez,
  spiegazione: (er.traduzione !== '—' ? `**Traduzione:** ${er.traduzione}\n\n` : '') + er.spiegazione,
});
const daGeneratore = (tipo) => ({ ...tipo.gen(livello(tipo.id)), _tipo: tipo.id, _et: `${tipo.nome} · liv. ${livello(tipo.id)}` });

function registra(e, ok) {
  if (e._lez) registraPrevisione(e._lez, ok);
  else if (e._tipo) registraGenerato(e._tipo, ok);
  else if (e._err) segnaErrore(e._err, ok);
}

// lezioni che hanno missioni nel laboratorio (il "Provalo" apre quel set)
const LAB_LEZIONE = { L2: 1, L3: 1, L4: 1, L5: 1, L6: 1, L7: 1, L8: 1, N4: 1, N5: 1, N6: 1, N8: 1, B1: 1, B2: 1 };
// percorsi del laboratorio dedicati a singoli strumenti (non legati a una lezione teorica)
const LAB_STRUMENTI = [
  { lez: 'P', nome: 'Python', sub: 'primi script', pre: 'py-' },
  { lez: 'off', nome: 'Offensivi', sub: 'john, hydra, ffuf, nc, dig', pre: 'off-' },
  { lez: 'ana', nome: 'Analisi', sub: 'sqlite, lsof, strace, jq, openssl', pre: 'ana-' },
  { lez: 'difesa', nome: 'Difesa', sub: 'permessi, sudoers', pre: 'dif-' },
  { lez: 'tracce', nome: 'Tracce', sub: 'git, log', pre: 'tr-' },
];
// un percorso-strumento è "toccato" se almeno una sua missione (per prefisso) è risolta
const corsoToccato = (pre, lab) => Object.keys(lab || {}).some((id) => id.startsWith(pre));
// apre un corso del laboratorio adattandosi a schermo grande/piccolo
const vaiLab = (lez) => { if (innerWidth >= 1000) apriLab('side', lez); else { apriLab('full', lez); vai('lab'); } };

const lezioniFatte = () => LEZIONI.filter((l) => stato.value.lezioni[l.id]);
const lezioneAttuale = () => lezione(stato.value.attiva) || LEZIONI.find((l) => !stato.value.lezioni[l.id]) || LEZIONI[0];
const ordineLez = (id) => LEZIONI.findIndex((l) => l.id === id);

function previsioniDa(lezioni, n) {
  const tutte = lezioni.flatMap((l) => l.previsioni.map((p) => daPrevisione(p, l.id)));
  return shuffle(tutte).slice(0, n);
}

// Sessione mista di oggi: previsioni delle lezioni fatte, conversioni, un errore
function sessioneOggi() {
  const fatte = lezioniFatte();
  const base = fatte.length ? fatte : [lezioneAttuale()];
  const prev = previsioniDa(base, 4);
  // conversioni: privilegia i tipi meno allenati
  const tipi = shuffle(TUTTI_TIPI).sort((a, b) => (stato.value.gen[a.id]?.t || 0) - (stato.value.gen[b.id]?.t || 0)).slice(0, 3);
  const gen = tipi.map(daGeneratore);
  const lim = Math.max(...base.map((l) => ordineLez(l.id)));
  const errPossibili = ERRORI.filter((e) => ordineLez(e.lez) <= lim && !stato.value.errori[e.id]);
  const err = errPossibili.length ? [daErrore(pick(errPossibili))] : [daErrore(pick(ERRORI))];
  return shuffle([...prev, ...gen, ...err]);
}

// ───────── OGGI ─────────
export function Oggi() {
  const s = stato.value;
  const strumDeboli = LAB_STRUMENTI.filter((x) => !corsoToccato(x.pre, s.lab));
  const att = lezioneAttuale();
  const compitiDaFare = att.compiti.filter((c) => s.compiti[c.id] !== 'fatto');
  const progettoNoia = useMemo(() => pick(PROGETTI.filter((p) => !s.progetti[p.id])) || pick(PROGETTI), []);
  const fattiOggi = s.giorni[oggi()] || 0;
  const serie = serieGiorni();
  return html`<div>
    <div class="testa"><h1><span class="pr">~ $</span> oggi</h1>
      <div class="stat-mini">${fattiOggi} esercizi oggi${serie > 1 ? html` · ${serie} giorni di fila` : ''}</div></div>

    <button class="card cta" onClick=${() => vai('sessione/oggi')}>
      <div class="cta-tit">▶ Sessione di oggi</div>
      <div class="dim">8 esercizi misti: previsioni sulle lezioni che hai fatto, conversioni, un errore da leggere. 10 minuti.</div>
    </button>

    <div class="card" onClick=${() => vai('lezione/' + att.id)}>
      <div class="card-et">lezione attuale</div>
      <div class="card-tit"><span class="cod">${att.id}</span> ${att.titolo}</div>
      <div class="dim">${att.sommario}</div>
      <div class="riga-info">
        <span>${compitiDaFare.length} compiti Termux da fare</span>
        ${att.sfida && att.sfida !== '—' && html`<span>sfida: ${att.sfida}</span>`}
      </div>
    </div>

    ${compitiDaFare[0] && html`<div class="card" onClick=${() => vai(`lezione/${att.id}/compiti`)}>
      <div class="card-et">compito suggerito · <${Dove} dove=${compitiDaFare[0].dove} /></div>
      <div class="card-tit">${compitiDaFare[0].titolo}</div>
    </div>`}

    <div class="card" onClick=${() => vai('progetto/' + progettoNoia.id)}>
      <div class="card-et">quando ti annoi · progetto ${progettoNoia.lingua} · ${'●'.repeat(progettoNoia.livello)}${'○'.repeat(4 - progettoNoia.livello)}</div>
      <div class="card-tit">${progettoNoia.titolo}</div>
    </div>

    <div class="griglia2">
      ${FAMIGLIE.map((f) => html`<button class="tile" onClick=${() => vai('conversioni/' + f.id)}>
        <span class="tile-ic">${f.icona}</span><span>${f.nome}</span></button>`)}
    </div>

    <h2 class="sez">Pratica nel laboratorio</h2>
    <div class="griglia2">
      <button class="card lab-card" onClick=${() => { const fatte = Object.keys(LAB_LEZIONE).filter((k) => s.lezioni[k]); const normale = [...(fatte.length ? fatte : Object.keys(LAB_LEZIONE)), ...LAB_STRUMENTI.map((x) => x.lez)]; const pool = strumDeboli.length ? strumDeboli.map((x) => x.lez) : normale; vaiLab(pick(pool)); }}>
        <div class="card-et">missione del giorno</div><div class="card-tit">▮ Un esercizio su Linux vero</div>
        <div class="dim">${strumDeboli.length ? 'Punta su quello che hai trascurato.' : 'Una missione a caso tra lezioni e strumenti.'}</div></button>
      <button class="card lab-card" onClick=${() => { const liv = Object.keys(s.lab || {}).length >= 6 ? 3 : Object.keys(s.lab || {}).length >= 3 ? 2 : 1; if (innerWidth >= 1000) apriLabSfida('side', liv); else { apriLabSfida('full', liv); vai('lab'); } }}>
        <div class="card-et">macchina misteriosa</div><div class="card-tit">⚑ Bucala da zero</div>
        <div class="dim">Una macchina generata a caso: da studente fino a root.</div></button>
    </div>
    <div class="lab-strum">
      <div class="lab-strum-et">Allenati su un singolo strumento</div>
      ${strumDeboli.length ? html`<button class="debole" onClick=${() => vaiLab(strumDeboli[0].lez)}>
        Punto debole: non hai ancora provato <b>${strumDeboli[0].nome}</b> →</button>` : ''}
      <div class="lab-strum-riga">
        ${LAB_STRUMENTI.map((x) => html`<button class=${'strum-chip' + (corsoToccato(x.pre, s.lab) ? ' fatto' : '')} onClick=${() => vaiLab(x.lez)}>
          <b>${x.nome}</b><span>${x.sub}</span></button>`)}
      </div>
    </div>
  </div>`;
}

export function SessioneOggi() {
  const [k, setK] = useState(0);
  const es = useMemo(sessioneOggi, [k]);
  return html`<div><${Indietro} a="oggi" />
    <${Sessione} key=${k} titolo="sessione di oggi" esercizi=${es} onRisposta=${registra} onFine=${() => setK(k + 1)} uscita="oggi" /></div>`;
}

// ───────── CORSI ─────────
export function Corsi() {
  const s = stato.value;
  return html`<div>
    <div class="testa"><h1><span class="pr">~ $</span> corsi</h1>
      <div class="stat-mini">Stessi codici del piano di studio. Segna "fatta" quando la chiudi in chat.</div></div>
    ${FASI.map((f) => {
      const n = f.lezioni.filter((l) => s.lezioni[l.id]).length;
      return html`<section class="fase">
        <div class="fase-testa"><h2>${f.nome}</h2><span class="dim">${n}/${f.lezioni.length}</span></div>
        <${Barra} v=${n} tot=${f.lezioni.length} />
        ${f.lezioni.map((l) => {
          const fatti = l.compiti.filter((c) => s.compiti[c.id] === 'fatto').length;
          const p = s.prev[l.id];
          return html`<button class=${'riga-lez' + (s.lezioni[l.id] ? ' fatta' : '') + (s.attiva === l.id ? ' attiva' : '')} onClick=${() => vai('lezione/' + l.id)}>
            <span class="cod">${l.id}</span>
            <span class="rl-tit">${l.titolo}<small>${l.previsioni.length} previsioni · ${fatti}/${l.compiti.length} compiti${p ? ` · ${Math.round((p.g / p.t) * 100)}% giuste` : ''}</small></span>
            <span class="rl-st">${s.lezioni[l.id] ? '✓' : s.attiva === l.id ? '●' : ''}</span>
          </button>`;
        })}
      </section>`;
    })}
  </div>`;
}

export function Lezione({ id, tab = 'promemoria' }) {
  const l = lezione(id);
  if (!l) return html`<div>Lezione non trovata. <${Indietro} a="corsi" /></div>`;
  const s = stato.value;
  const fatta = !!s.lezioni[id];
  const tabs = [['promemoria', 'Promemoria'], ['previsioni', `Previsioni (${l.previsioni.length})`], ['compiti', `Compiti (${l.compiti.length})`]];
  return html`<div>
    <${Indietro} a="corsi" testo="corsi" />
    <div class="testa"><h1><span class="cod">${l.id}</span> ${l.titolo}</h1>
      <div class="dim">${l.sommario}</div>
      <div class="riga-btn">
        <button class=${'btn' + (fatta ? ' attivo' : '')} onClick=${() => segnaLezione(id, !fatta)}>${fatta ? '✓ fatta in chat' : 'segna fatta'}</button>
        <button class=${'btn' + (s.attiva === id ? ' attivo' : '')} onClick=${() => impostaAttiva(s.attiva === id ? null : id)}>${s.attiva === id ? '● lezione attuale' : 'sto facendo questa'}</button>
        ${l.sfida && l.sfida !== '—' && html`<span class="badge">sfida: ${l.sfida}</span>`}
      </div>
    </div>
    <div class="tabs">${tabs.map(([t, n]) => html`<button class=${t === tab ? 'on' : ''} onClick=${() => vai(`lezione/${id}/${t}`)}>${n}</button>`)}</div>
    ${LAB_LEZIONE[id] && html`<button class="prova-lab" onClick=${() => {
      // schermo largo: lab a destra, resti sulla lezione · stretto: lab a tutto schermo
      if (innerWidth >= 1000) apriLab('side', id);
      else { apriLab('full', id); vai('lab'); }
    }}><b>▮ Provalo nel laboratorio</b><span>Linux vero: missioni su questa lezione</span></button>`}
    ${tab === 'promemoria' && html`<div>
      ${l.termux && html`<div class="nota termux"><b>Su Termux</b> · <${MdI} s=${l.termux} /></div>`}
      ${l.promemoria.map((p) => html`<div class="prom">
        <h3>${p.titolo}</h3>
        ${p.testo && html`<${Md} s=${p.testo} />`}
        ${p.comandi.length > 0 && html`<table class="tab"><tbody>${p.comandi.map(([c, d]) => html`<tr><td><code>${c}</code></td><td>${d}</td></tr>`)}</tbody></table>`}
      </div>`)}
    </div>`}
    ${tab === 'previsioni' && html`<${PrevisioniLezione} l=${l} />`}
    ${tab === 'compiti' && html`<div>
      <p class="dim">Fallo nel terminale, poi apri la soluzione per confrontare. Prima di premere Invio, prova sempre a prevedere cosa succede.</p>
      ${l.compiti.map((c) => html`<${Compito} c=${c} />`)}
    </div>`}
  </div>`;
}

function PrevisioniLezione({ l }) {
  const [k, setK] = useState(0);
  const [via, setVia] = useState(false);
  const es = useMemo(() => shuffle(l.previsioni.map((p) => daPrevisione(p, l.id))), [k]);
  if (!via) {
    const p = stato.value.prev[l.id];
    return html`<div class="centro">
      <p>${l.previsioni.length} domande: cosa fa questo comando, cosa stampa, quale serve.</p>
      ${p && html`<p class="dim">Finora ${p.g}/${p.t} giuste.</p>`}
      <button class="btn pieno" onClick=${() => setVia(true)}>inizia</button></div>`;
  }
  return html`<${Sessione} key=${k} titolo=${l.id + ' · previsioni'} esercizi=${es} onRisposta=${registra} onFine=${() => setK(k + 1)} uscita=${'lezione/' + l.id} />`;
}

export function Compito({ c, conLezione }) {
  const st = stato.value.compiti[c.id];
  const [attesa, setAttesa] = useState(false);
  const [sol, setSol] = useState(false);
  return html`<div class=${'compito' + (st === 'fatto' ? ' fatto' : '')}>
    <div class="comp-testa">
      <span class="comp-tit">${conLezione && html`<span class="cod">${c.lez}</span> `}${c.titolo}</span>
      <${Dove} dove=${c.dove} />
    </div>
    <${MdC} s=${c.consegna} />
    <div class="riga-btn">
      <button class="link" onClick=${() => setAttesa(!attesa)}>${attesa ? '▾' : '▸'} cosa dovresti vedere</button>
      <button class="link" onClick=${() => setSol(!sol)}>${sol ? '▾ nascondi soluzione' : '▸ mostra soluzione'}</button>
    </div>
    ${attesa && html`<div class="nota"><${Md} s=${c.attesa} /></div>`}
    ${sol && html`<div class="soluzione"><${Codice} testo=${c.soluzione} /><${Md} s=${c.spiegazione} /></div>`}
    <div class="riga-btn">
      <button class=${'btn small' + (st === 'fatto' ? ' attivo' : '')} onClick=${() => segnaCompito(c.id, st === 'fatto' ? null : 'fatto')}>✓ fatto</button>
      <button class=${'btn small' + (st === 'rifare' ? ' attivo giallo' : '')} onClick=${() => segnaCompito(c.id, st === 'rifare' ? null : 'rifare')}>↻ da rifare</button>
    </div>
  </div>`;
}

// ───────── PALESTRA ─────────
export function Palestra() {
  const s = stato.value;
  const nCompiti = LEZIONI.reduce((a, l) => a + l.compiti.length, 0);
  const nFatti = Object.values(s.compiti).filter((v) => v === 'fatto').length;
  const nProg = Object.keys(s.progetti).length;
  return html`<div>
    <div class="testa"><h1><span class="pr">~ $</span> palestra</h1></div>
    <h2 class="sez">Conversioni e calcoli</h2>
    <div class="griglia2">
      ${FAMIGLIE.map((f) => {
        const t = f.tipi.reduce((a, x) => a + (s.gen[x.id]?.t || 0), 0);
        return html`<button class="tile grande" onClick=${() => vai('conversioni/' + f.id)}>
          <span class="tile-ic">${f.icona}</span><span class="tile-n">${f.nome}</span><small>${f.desc}</small><small class="dim">${t} fatti</small></button>`;
      })}
    </div>
    <h2 class="sez">Terminale</h2>
    <div class="lista">
      <button class="riga" onClick=${() => vai('previsioni')}><b>Previsioni</b><span>cosa stampa, quale comando serve · da tutte le lezioni</span></button>
      <button class="riga" onClick=${() => vai('errori')}><b>Errori da leggere</b><span>${ERRORI.length} messaggi veri da tradurre e capire · ${Object.keys(s.errori).length} capiti</span></button>
      <button class="riga" onClick=${() => vai('compiti')}><b>Compiti Termux</b><span>${nFatti}/${nCompiti} fatti · con soluzione da sbloccare</span></button>
      <button class="riga" onClick=${() => vai('progetti')}><b>Progetti di scripting</b><span>${PROGETTI.length} progetti Bash e Python con indizi a scalini · ${nProg} fatti</span></button>
    </div>
  </div>`;
}

export function Famiglia({ id }) {
  const f = FAMIGLIE.find((x) => x.id === id);
  const s = stato.value;
  if (!f) return null;
  return html`<div>
    <${Indietro} a="palestra" testo="palestra" />
    <div class="testa"><h1>${f.nome}</h1><div class="dim">${f.desc} Il livello sale con 3 giuste di fila e scende con 2 sbagliate.</div></div>
    <button class="card cta" onClick=${() => vai('allena/' + f.id)}><div class="cta-tit">▶ Raffica mista</div><div class="dim">10 esercizi presi da tutti i tipi qui sotto</div></button>
    <div class="lista">
      ${f.tipi.map((t) => {
        const g = s.gen[t.id];
        const liv = g?.liv || 1;
        return html`<div class="riga tipo">
          <button class="tipo-nome" onClick=${() => vai('allena/' + t.id)}><b>${t.nome}</b><span>${g ? `${g.g}/${g.t} giuste` : 'mai fatto'}</span></button>
          <div class="livelli">${[1, 2, 3].map((n) => html`<button class=${n === liv ? 'on' : ''} onClick=${() => impostaLivello(t.id, n)}>${n}</button>`)}</div>
        </div>`;
      })}
    </div>
  </div>`;
}

export function Allena({ id }) {
  const fam = FAMIGLIE.find((f) => f.id === id);
  const tipi = fam ? fam.tipi : TUTTI_TIPI.filter((t) => t.id === id);
  const nome = fam ? fam.nome : tipi[0]?.nome;
  const [k, setK] = useState(0);
  // si genera un esercizio alla volta, così il livello si adatta durante la serie
  const es = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 10; i++) {
      const t = tipi[i % tipi.length];
      arr.push(new Proxy({}, { get: (o, p) => { if (!o.__e) o.__e = daGeneratore(fam ? pick(tipi) : t); return o.__e[p]; } }));
    }
    return arr;
  }, [k]);
  return html`<div><${Indietro} a=${'conversioni/' + (fam ? fam.id : TUTTI_TIPI.find((t) => t.id === id)?.famiglia)} />
    <${Sessione} key=${k} titolo=${nome} esercizi=${es} onRisposta=${registra} onFine=${() => setK(k + 1)} /></div>`;
}

export function Previsioni() {
  const s = stato.value;
  const [scelte, setScelte] = useState(() => new Set(lezioniFatte().map((l) => l.id)));
  const [k, setK] = useState(0);
  const [via, setVia] = useState(false);
  const es = useMemo(() => previsioniDa(LEZIONI.filter((l) => scelte.has(l.id)), 10), [k, via]);
  if (via) return html`<div><${Indietro} a="palestra" /><${Sessione} key=${k} titolo="previsioni" esercizi=${es} onRisposta=${registra} onFine=${() => setK(k + 1)} uscita="palestra" /></div>`;
  const togli = (id) => { const n = new Set(scelte); n.has(id) ? n.delete(id) : n.add(id); setScelte(n); };
  return html`<div>
    <${Indietro} a="palestra" testo="palestra" />
    <div class="testa"><h1>Previsioni</h1><div class="dim">Scegli le lezioni da cui pescare. Di partenza ci sono quelle che hai segnato come fatte.</div></div>
    ${FASI.map((f) => html`<div class="chips"><span class="chips-et">${f.breve}</span>
      ${f.lezioni.map((l) => html`<button class=${scelte.has(l.id) ? 'chip on' : 'chip'} onClick=${() => togli(l.id)}>${l.id}${s.lezioni[l.id] ? ' ✓' : ''}</button>`)}</div>`)}
    <div class="riga-btn">
      <button class="btn pieno" disabled=${!scelte.size} onClick=${() => setVia(true)}>10 domande</button>
      <button class="link" onClick=${() => setScelte(new Set(LEZIONI.map((l) => l.id)))}>tutte</button>
      <button class="link" onClick=${() => setScelte(new Set())}>nessuna</button>
    </div>
  </div>`;
}

export function Errori() {
  const [k, setK] = useState(0);
  const es = useMemo(() => {
    const nuovi = ERRORI.filter((e) => !stato.value.errori[e.id]);
    const pool = nuovi.length >= 6 ? nuovi : ERRORI;
    return shuffle(pool).slice(0, 6).map(daErrore);
  }, [k]);
  return html`<div><${Indietro} a="palestra" />
    <p class="dim">Leggi sempre: chi parla (il nome prima dei due punti), di cosa si lamenta, e la parola chiave inglese.</p>
    <${Sessione} key=${k} titolo="errori da leggere" esercizi=${es} onRisposta=${registra} onFine=${() => setK(k + 1)} uscita="palestra" /></div>`;
}

export function Compiti() {
  const [dove, setDove] = useState('tutti');
  const [solo, setSolo] = useState('tutti');
  const s = stato.value;
  const filtra = (c) => (dove === 'tutti' || c.dove === dove || (c.dove === 'ovunque' && (dove === 'termux' || dove === 'kali')))
    && (solo === 'tutti' || (solo === 'dafare' && s.compiti[c.id] !== 'fatto') || (solo === 'rifare' && s.compiti[c.id] === 'rifare'));
  return html`<div>
    <${Indietro} a="palestra" testo="palestra" />
    <div class="testa"><h1>Compiti</h1></div>
    <div class="chips">${['tutti', 'termux', 'kali', 'carta'].map((d) => html`<button class=${dove === d ? 'chip on' : 'chip'} onClick=${() => setDove(d)}>${d}</button>`)}</div>
    <div class="chips">${[['tutti', 'tutti'], ['dafare', 'da fare'], ['rifare', 'da rifare']].map(([d, n]) => html`<button class=${solo === d ? 'chip on' : 'chip'} onClick=${() => setSolo(d)}>${n}</button>`)}</div>
    ${FASI.map((f) => {
      const cs = f.lezioni.flatMap((l) => l.compiti).filter(filtra);
      return cs.length > 0 && html`<section><h2 class="sez">${f.nome}</h2>${cs.map((c) => html`<${Compito} c=${c} conLezione=${true} />`)}</section>`;
    })}
  </div>`;
}

export function Progetti() {
  const [lingua, setLingua] = useState('tutti');
  const s = stato.value;
  const lista = PROGETTI.filter((p) => lingua === 'tutti' || p.lingua === lingua);
  return html`<div>
    <${Indietro} a="palestra" testo="palestra" />
    <div class="testa"><h1>Progetti</h1><div class="dim">Li scrivi tu in Termux. Gli indizi si sbloccano uno alla volta; la soluzione arriva per ultima. ● = difficoltà.</div></div>
    <div class="chips">${['tutti', 'bash', 'python'].map((d) => html`<button class=${lingua === d ? 'chip on' : 'chip'} onClick=${() => setLingua(d)}>${d}</button>`)}</div>
    <div class="lista">${lista.map((p) => html`<button class=${'riga' + (s.progetti[p.id] ? ' fatta' : '')} onClick=${() => vai('progetto/' + p.id)}>
      <b>${s.progetti[p.id] ? '✓ ' : ''}${p.titolo}</b>
      <span>${p.lingua} · ${'●'.repeat(p.livello)}${'○'.repeat(4 - p.livello)} · serve: ${p.prerequisiti.join(', ')}</span></button>`)}</div>
  </div>`;
}

export function Progetto({ id }) {
  const p = PROGETTI.find((x) => x.id === id);
  const [indizi, setIndizi] = useState(0);
  const [sol, setSol] = useState(false);
  if (!p) return null;
  const fatto = !!stato.value.progetti[id];
  return html`<div>
    <${Indietro} a="progetti" testo="progetti" />
    <div class="testa"><h1>${p.titolo}</h1>
      <div class="dim">${p.lingua} · difficoltà ${'●'.repeat(p.livello)}${'○'.repeat(4 - p.livello)} · lezioni utili: ${p.prerequisiti.map((l) => html`<a class="link" href=${'#/lezione/' + l}>${l}</a> `)}</div></div>
    <h3>Consegna</h3><${MdC} s=${p.consegna} />
    <h3>Esempio</h3><${Md} s=${p.esempio} />
    <h3>Indizi</h3>
    ${p.indizi.slice(0, indizi).map((t, i) => html`<div class="indizio"><span class="cod">${i + 1}</span> <${Md} s=${t} /></div>`)}
    ${indizi < p.indizi.length
      ? html`<button class="btn" onClick=${() => setIndizi(indizi + 1)}>sblocca l'indizio ${indizi + 1} di ${p.indizi.length}</button>`
      : !sol && html`<button class="btn" onClick=${() => setSol(true)}>mostra la soluzione commentata</button>`}
    ${sol && html`<div class="soluzione"><h3>Soluzione</h3><${Codice} testo=${p.soluzione} />
      ${p.prova && html`<p class="dim">Per provarla:</p><${Codice} testo=${p.prova} />`}
      <p class="dim">La tua può essere diversa e andare benissimo: confronta le idee, non le righe.</p></div>`}
    <div class="riga-btn"><button class=${'btn' + (fatto ? ' attivo' : '')} onClick=${() => segnaProgetto(id, fatto ? null : 'fatto')}>${fatto ? '✓ fatto' : 'segna come fatto'}</button></div>
  </div>`;
}

// ───────── PRONTUARIO ─────────
const TUTTI_COMANDI = LEZIONI.flatMap((l) => l.promemoria.flatMap((p) => p.comandi.map(([c, d]) => ({ c, d, l: l.id }))));

export function Prontuario({ tab = 'comandi' }) {
  const [q, setQ] = useState('');
  const qq = q.trim().toLowerCase();
  const tabs = [['comandi', 'Comandi'], ['glossario', 'Glossario'], ['strumenti', 'Strumenti'], ['setup', 'Setup Termux']];
  return html`<div>
    <div class="testa"><h1><span class="pr">~ $</span> prontuario</h1></div>
    <div class="tabs">${tabs.map(([t, n]) => html`<button class=${t === tab ? 'on' : ''} onClick=${() => vai('prontuario/' + t)}>${n}</button>`)}</div>
    ${(tab === 'comandi' || tab === 'glossario') && html`<input class="cerca" placeholder=${tab === 'comandi' ? 'cerca un comando o cosa vuoi fare…' : 'cerca una parola inglese o italiana…'}
      value=${q} onInput=${(e) => setQ(e.target.value)} autocapitalize="off" autocorrect="off" spellcheck=${false} />`}
    ${tab === 'comandi' && html`<table class="tab"><tbody>
      ${TUTTI_COMANDI.filter((x) => !qq || (x.c + ' ' + x.d).toLowerCase().includes(qq)).map((x) => html`<tr>
        <td><code>${x.c}</code></td><td>${x.d}</td><td><a class="cod link" href=${'#/lezione/' + x.l}>${x.l}</a></td></tr>`)}
    </tbody></table>`}
    ${tab === 'glossario' && html`<div>
      ${!qq && html`<div class="prom"><h3>Come si legge una SYNOPSIS</h3><table class="tab"><tbody>${SYNOPSIS.map(([a, b]) => html`<tr><td><code>${a}</code></td><td>${b}</td></tr>`)}</tbody></table></div>`}
      <table class="tab"><tbody>${GLOSSARIO.filter(([a, b]) => !qq || (a + ' ' + b).toLowerCase().includes(qq)).map(([a, b, sez]) => html`<tr><td><b>${a}</b></td><td>${b}</td><td class="dim">${sez}</td></tr>`)}</tbody></table>
    </div>`}
    ${tab === 'strumenti' && html`<${Strumenti} />`}
    ${tab === 'setup' && html`<div class="prom"><${MdC} s=${SETUP_TERMUX} /></div>`}
  </div>`;
}

// Le schede strumenti vengono dalla v1 e sono in HTML
function Blocco({ b }) {
  if (b.t === 'p') return html`<p dangerouslySetInnerHTML=${{ __html: b.x }}></p>`;
  if (b.t === 'h') return html`<h4>${b.x}</h4>`;
  if (b.t === 'nota') return html`<div class="nota" dangerouslySetInnerHTML=${{ __html: b.x }}></div>`;
  if (b.t === 'cmd') return html`<div class="cmdriga"><code>${b.x}</code>${b.d && html`<span>${b.d}</span>`}</div>`;
  if (b.t === 'out') return html`<pre class="out">${b.x}</pre>`;
  if (b.t === 'tab') return html`<table class="tab"><tbody>${b.rows.map((r) => html`<tr><td><code>${r[0]}</code></td><td dangerouslySetInnerHTML=${{ __html: r[1] }}></td></tr>`)}</tbody></table>`;
  if (b.t === 'prova') return html`<div class="nota"><b>Prova:</b> <span dangerouslySetInnerHTML=${{ __html: b.x }}></span></div>`;
  return null;
}
function Strumenti() {
  const [aperta, setAperta] = useState(null);
  return html`<div>
    <p class="dim">${STRUMENTI.desc}</p>
    ${STRUMENTI.moduli.map((m) => html`<section><h2 class="sez">${m.nome}</h2>
      ${m.lezioni.map((l) => html`<div class="prom">
        <button class="acc" onClick=${() => setAperta(aperta === l.id ? null : l.id)}>${aperta === l.id ? '▾' : '▸'} ${l.nome}</button>
        ${aperta === l.id && html`<div class="md">${l.corpo.map((b) => html`<${Blocco} b=${b} />`)}</div>`}
      </div>`)}</section>`)}
  </div>`;
}

// ───────── TU ─────────
export function Tu() {
  const s = stato.value;
  const [msg, setMsg] = useState('');
  const [testo, setTesto] = useState('');
  const scarica = () => {
    const blob = new Blob([esporta()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `terminale-backup-${oggi()}.json`; a.click();
    setMsg('Backup scaricato.');
  };
  const daFile = (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    f.text().then((t) => { const r = importa(t); setMsg(r.ok ? 'Unito: ora hai i progressi di entrambi.' : r.err); });
  };
  const nLez = Object.keys(s.lezioni).length;
  const prevT = Object.values(s.prev).reduce((a, p) => ({ g: a.g + p.g, t: a.t + p.t }), { g: 0, t: 0 });
  return html`<div>
    <div class="testa"><h1><span class="pr">~ $</span> tu</h1></div>
    <div class="griglia3">
      <div class="num"><b>${nLez}</b><span>lezioni fatte su ${LEZIONI.length}</span></div>
      <div class="num"><b>${Object.values(s.compiti).filter((v) => v === 'fatto').length}</b><span>compiti fatti</span></div>
      <div class="num"><b>${Object.keys(s.progetti).length}</b><span>progetti fatti</span></div>
      <div class="num"><b>${prevT.t ? Math.round((prevT.g / prevT.t) * 100) + '%' : '—'}</b><span>previsioni giuste</span></div>
      <div class="num"><b>${serieGiorni()}</b><span>giorni di fila</span></div>
      <div class="num"><b>${Object.keys(s.lab || {}).length}</b><span>missioni laboratorio</span></div>
    </div>
    <h2 class="sez">Conversioni</h2>
    <table class="tab"><tbody>${TUTTI_TIPI.map((t) => {
      const g = s.gen[t.id];
      return html`<tr><td>${t.nome}</td><td>${g ? `${g.g}/${g.t}` : '—'}</td><td>liv. ${g?.liv || 1}</td></tr>`;
    })}</tbody></table>
    <h2 class="sez">Backup tra dispositivi</h2>
    <p class="dim">I progressi stanno solo su questo dispositivo. Scarica il backup e importalo sull'altro: "Unisci" tiene il meglio dei due.</p>
    <div class="riga-btn">
      <button class="btn" onClick=${scarica}>scarica backup</button>
      <label class="btn">importa da file<input type="file" accept=".json,application/json" onChange=${daFile} hidden /></label>
    </div>
    <details><summary class="link">oppure incolla il testo del backup</summary>
      <textarea class="incolla" value=${testo} onInput=${(e) => setTesto(e.target.value)}></textarea>
      <button class="btn" onClick=${() => { const r = importa(testo); setMsg(r.ok ? 'Unito.' : r.err); }}>unisci</button>
    </details>
    ${msg && html`<div class="nota">${msg}</div>`}
    <h2 class="sez">Zona pericolosa</h2>
    <button class="btn rosso" onClick=${() => { if (confirm('Cancellare tutti i progressi su questo dispositivo?')) azzera(); }}>azzera i progressi</button>
    <p class="dim piede">Terminale v2 · offline · i progressi non lasciano mai il dispositivo.</p>
  </div>`;
}
