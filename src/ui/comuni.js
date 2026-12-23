import { h } from 'preact';
import { useState, useMemo, useRef, useEffect } from 'preact/hooks';
import { signal } from '@preact/signals';
import htm from 'htm';
import { md, mdInline } from '../md.js';
import { corretta, shuffle } from '../gen/util.js';

export const html = htm.bind(h);

// ───────── laboratorio (il Linux vero, in un iframe che resta vivo) ─────────
// 'off' = chiuso · 'full' = a tutto schermo · 'side' = affiancato (schermi larghi)
export const labMode = signal('off');
export function apriLab(vista = 'full', lezione) {
  labMode.value = vista;
  const manda = () => {
    const f = document.getElementById('lab-frame');
    if (f?.contentWindow) f.contentWindow.postMessage({ terminaleLab: 'vai', lezione }, location.origin);
  };
  if (lezione != null) { setTimeout(manda, 60); setTimeout(manda, 1400); } // dà tempo all'iframe di nascere
}
export function apriLabSfida(vista = 'full', livello = 2) {
  labMode.value = vista;
  const manda = () => { const f = document.getElementById('lab-frame'); if (f?.contentWindow) f.contentWindow.postMessage({ terminaleLab: 'sfida', livello }, location.origin); };
  setTimeout(manda, 60); setTimeout(manda, 1400);
}
export function chiudiLab() { labMode.value = 'off'; }

export const Md = ({ s, cls = 'md' }) => html`<div class=${cls} dangerouslySetInnerHTML=${{ __html: md(s) }}></div>`;
export const MdI = ({ s }) => html`<span dangerouslySetInnerHTML=${{ __html: mdInline(s) }}></span>`;

export function vai(percorso) { location.hash = '#/' + percorso; }

export function Copia({ testo }) {
  const [ok, setOk] = useState(false);
  const copia = async () => {
    try { await navigator.clipboard.writeText(testo); } catch {
      const t = document.createElement('textarea'); t.value = testo; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); } catch {} t.remove();
    }
    setOk(true); setTimeout(() => setOk(false), 1400);
  };
  return html`<button class="copia" onClick=${copia}>${ok ? 'copiato' : 'copia'}</button>`;
}

export const Codice = ({ testo }) => html`
  <div class="codice"><pre class="out">${testo}</pre><${Copia} testo=${testo} /></div>`;

// Markdown con pulsante "copia" sui blocchi di codice
export const MdC = ({ s }) => html`<div>${String(s || '').split('```').map((parte, i) =>
  i % 2 ? html`<${Codice} testo=${parte.replace(/^[a-z]*\n/, '').replace(/\n$/, '')} />` : parte.trim() && html`<${Md} s=${parte} />`)}</div>`;

export const Dove = ({ dove }) => {
  const t = { termux: 'Termux', kali: 'Kali', carta: 'carta', ovunque: 'Termux o Kali' }[dove] || dove;
  return html`<span class=${'badge dove-' + dove}>${t}</span>`;
};

export const Indietro = ({ a, testo = 'indietro' }) =>
  html`<button class="indietro" onClick=${() => (a ? vai(a) : history.back())}>← ${testo}</button>`;

export const Barra = ({ v, tot }) => html`<div class="barra"><div style=${{ width: `${tot ? Math.round((v / tot) * 100) : 0}%` }}></div></div>`;

// Un esercizio: scelta multipla o risposta scritta, con correzione e spiegazione
export function Esercizio({ e, onAvanti, etichetta }) {
  const [risp, setRisp] = useState('');
  const [esito, setEsito] = useState(null); // null | true | false
  const [scelta, setScelta] = useState(null);
  const [aiuto, setAiuto] = useState(false);
  const input = useRef();
  // ordine delle opzioni mescolato una volta per esercizio
  const ordine = useMemo(() => (e.tipo === 'scelta' ? shuffle(e.opzioni.map((_, i) => i)) : []), [e]);
  useEffect(() => { setRisp(''); setEsito(null); setScelta(null); setAiuto(false); input.current?.focus({ preventScroll: true }); }, [e]);

  const verifica = (val) => {
    if (esito !== null) return;
    const giusto = corretta(e, val);
    setEsito(giusto);
  };
  const scegli = (i) => { if (esito !== null) return; setScelta(i); verifica(i); };
  const invio = (ev) => { ev.preventDefault(); if (esito !== null) onAvanti(esito); else if (risp.trim()) verifica(risp); };

  return html`
    <form class="eserc" onSubmit=${invio}>
      ${etichetta && html`<div class="eserc-et">${etichetta}</div>`}
      ${e.cmd && html`<div class="prompt-riga"><span class="pr">$</span> <code>${e.cmd}</code></div>`}
      ${e.errore && html`<pre class="out errore">${e.errore}</pre>`}
      <${Md} s=${e.domanda} cls="md domanda" />
      ${e.contesto && html`<pre class="out">${e.contesto}</pre>`}
      ${e.tipo === 'scelta'
        ? html`<div class="opzioni">
            ${ordine.map((i) => {
              let c = 'opz';
              if (esito !== null) { if (i === e.giusta) c += ' giusta'; else if (i === scelta) c += ' sbagliata'; else c += ' spenta'; }
              return html`<button type="button" class=${c} onClick=${() => scegli(i)}><${MdI} s=${e.opzioni[i]} /></button>`;
            })}
          </div>`
        : html`<div class="scrivi">
            <span class="pr">›</span>
            <input ref=${input} value=${risp} onInput=${(ev) => setRisp(ev.target.value)} disabled=${esito !== null}
              autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck=${false} placeholder="la tua risposta" />
            ${esito === null && html`<button class="btn" type="submit" disabled=${!risp.trim()}>verifica</button>`}
          </div>`}
      ${esito === null && e.aiuto && (aiuto
        ? html`<div class="nota"><${MdI} s=${e.aiuto} /></div>`
        : html`<button type="button" class="link" onClick=${() => setAiuto(true)}>mostra un aiuto</button>`)}
      ${esito !== null && html`
        <div class=${'esito ' + (esito ? 'ok' : 'ko')}>
          <div class="esito-tit">${esito ? '✓ giusto' : '✗ non proprio'}
            ${!esito && e.tipo === 'scrivi' && html` · risposta: <code>${e.accetta[0]}</code>`}</div>
          <${Md} s=${e.spiegazione} />
        </div>
        <button class="btn pieno" type="submit" autoFocus>avanti →</button>`}
    </form>`;
}

// Una serie di esercizi con riepilogo finale
export function Sessione({ titolo, esercizi, onRisposta, onFine, uscita }) {
  const [i, setI] = useState(0);
  const [giuste, setGiuste] = useState(0);
  const [sbagliate, setSbagliate] = useState([]);
  if (!esercizi.length) return html`<div class="vuoto">Niente da fare qui per ora.</div>`;
  if (i >= esercizi.length) {
    return html`<div class="riepilogo">
      <div class="big">${giuste}/${esercizi.length}</div>
      <p>${giuste === esercizi.length ? 'Tutte giuste.' : giuste >= esercizi.length * 0.7 ? 'Bene.' : 'Da ripassare: rileggi le spiegazioni qui sotto.'}</p>
      ${sbagliate.length > 0 && html`<div class="sbagliate"><h4>Da rivedere</h4>${sbagliate.map((e) => html`<div class="sb"><${Md} s=${e.domanda} /><${Md} s=${e.spiegazione} /></div>`)}</div>`}
      <div class="riga-btn">
        ${onFine && html`<button class="btn pieno" onClick=${onFine}>ancora</button>`}
        <button class="btn" onClick=${() => (uscita ? vai(uscita) : history.back())}>esci</button>
      </div>
    </div>`;
  }
  const e = esercizi[i];
  return html`<div>
    <div class="sess-testa"><span>${titolo}</span><span>${i + 1}/${esercizi.length}</span></div>
    <${Barra} v=${i} tot=${esercizi.length} />
    <${Esercizio} e=${e} etichetta=${e._et} onAvanti=${(ok) => {
      onRisposta && onRisposta(e, ok);
      if (ok) setGiuste((g) => g + 1); else setSbagliate((s) => [...s, e]);
      setI(i + 1); window.scrollTo(0, 0);
    }} />
  </div>`;
}
