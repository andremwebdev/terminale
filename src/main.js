import { render } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { html, vai, labMode, chiudiLab } from './ui/comuni.js';
import { segnaLab, stato } from './stato.js';

// l'app è la fonte dei progressi: riversa il backup nella chiave che legge il laboratorio (stessa origine)
function sincronizzaLab() {
  try {
    const k = 'terminale-lab';
    const cur = JSON.parse(localStorage.getItem(k) || '{}');
    const svolte = { ...(cur.svolte || {}), ...(stato.value.lab || {}) };
    localStorage.setItem(k, JSON.stringify({ svolte, aggiornato: Date.now() }));
  } catch { /* niente */ }
}
import {
  Oggi, SessioneOggi, Corsi, Lezione, Palestra, Famiglia, Allena, Previsioni, Errori, Compiti, Progetti, Progetto, Prontuario, Tu,
} from './ui/viste.js';

const percorso = () => (location.hash.replace(/^#\/?/, '') || 'oggi').split('/');

// a quale voce del menu appartiene ogni pagina
const SEZIONE = {
  oggi: 'oggi', sessione: 'oggi', corsi: 'corsi', lezione: 'corsi',
  palestra: 'palestra', conversioni: 'palestra', allena: 'palestra', previsioni: 'palestra', errori: 'palestra',
  compiti: 'palestra', progetti: 'palestra', progetto: 'palestra', prontuario: 'prontuario', tu: 'tu', lab: 'lab',
};

function Pagina({ p }) {
  const [a, b, c] = p;
  switch (a) {
    case 'sessione': return html`<${SessioneOggi} />`;
    case 'corsi': return html`<${Corsi} />`;
    case 'lezione': return html`<${Lezione} key=${b} id=${b} tab=${c} />`;
    case 'palestra': return html`<${Palestra} />`;
    case 'conversioni': return html`<${Famiglia} id=${b} />`;
    case 'allena': return html`<${Allena} key=${b} id=${b} />`;
    case 'previsioni': return html`<${Previsioni} />`;
    case 'errori': return html`<${Errori} />`;
    case 'compiti': return html`<${Compiti} />`;
    case 'progetti': return html`<${Progetti} />`;
    case 'progetto': return html`<${Progetto} key=${b} id=${b} />`;
    case 'prontuario': return html`<${Prontuario} tab=${b} />`;
    case 'tu': return html`<${Tu} />`;
    default: return html`<${Oggi} />`;
  }
}

const VOCI = [['oggi', '>_', 'oggi'], ['corsi', '§', 'corsi'], ['palestra', '⚒', 'palestra'], ['lab', '▮', 'lab'], ['prontuario', '?', 'prontuario'], ['tu', '@', 'tu']];

// l'iframe del laboratorio nasce la prima volta che lo apri e poi resta vivo (la macchina non si spegne)
let labCreato = false;

function App() {
  const [p, setP] = useState(percorso());
  const lm = labMode.value;
  if (lm !== 'off') labCreato = true;

  useEffect(() => {
    const f = () => {
      const q = percorso();
      // aprendo "lab" dal menu → a tutto schermo; andando altrove da "pieno" → nascondi (ma non spegnere)
      if (q[0] === 'lab') labMode.value = labMode.value === 'side' ? 'side' : 'full';
      else if (labMode.value === 'full') labMode.value = 'off';
      setP(q); window.scrollTo(0, 0);
    };
    addEventListener('hashchange', f);
    // i progressi che il laboratorio ci manda finiscono nel backup dell'app
    const m = (e) => { if (e.origin === location.origin && e.data?.terminaleLab === 'progressi' && e.data.dati?.svolte) segnaLab(e.data.dati.svolte); };
    addEventListener('message', m);
    sincronizzaLab();
    return () => { removeEventListener('hashchange', f); removeEventListener('message', m); };
  }, []);

  const sez = SEZIONE[p[0]] || 'oggi';
  const vaiVoce = (id) => { if (id === 'lab') { labMode.value = 'full'; vai('lab'); } else vai(id); };

  return html`<div class=${'app lab-' + lm}>
    <nav class="nav">
      <div class="logo"><span class="pr">$</span> terminale<span class="cursore">_</span></div>
      ${VOCI.map(([id, ic, nome]) => html`<button class=${'nav-btn' + (sez === id ? ' on' : '')} onClick=${() => vaiVoce(id)}>
        <span class="nav-ic">${ic}</span><span class="nav-t">${nome}</span></button>`)}
    </nav>
    <main class="main"><${Pagina} p=${p} /></main>
    ${labCreato && html`<div class="lab-box">
      <div class="lab-barra">
        <span>laboratorio</span>
        <button onClick=${() => { labMode.value = lm === 'side' ? 'full' : 'side'; }} class="lab-dock">${lm === 'side' ? '⛶ pieno' : '◨ affianca'}</button>
        <button onClick=${chiudiLab} class="lab-chiudi">chiudi ✕</button>
      </div>
      <iframe id="lab-frame" src="./lab/" title="Laboratorio" allow="clipboard-read; clipboard-write"></iframe>
    </div>`}
  </div>`;
}

render(html`<${App} />`, document.getElementById('app'));

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
