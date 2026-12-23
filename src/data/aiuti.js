// Scorciatoie per scrivere i contenuti in modo compatto.

// Domanda a scelta: l'opzione giusta inizia con '*'
export const S = (domanda, opzioni, spiegazione, extra = {}) => {
  const segnate = opzioni.filter((o) => o.startsWith('*'));
  if (segnate.length !== 1) throw new Error(`Serve esattamente una risposta giusta (marcata con *), trovate ${segnate.length}: ${domanda}`);
  const giusta = opzioni.findIndex((o) => o.startsWith('*'));
  return { tipo: 'scelta', domanda, opzioni: opzioni.map((o) => o.replace(/^\*/, '')), giusta, spiegazione, ...extra };
};

// Domanda a risposta scritta: accetta = elenco di risposte valide
export const W = (domanda, accetta, spiegazione, extra = {}) => ({
  tipo: 'scrivi', domanda, accetta, confronto: 'comando', spiegazione, ...extra,
});

// Compito da fare nel terminale, con soluzione da sbloccare
// dove: 'termux' | 'kali' | 'ovunque' | 'carta'
export const C = (titolo, consegna, attesa, soluzione, spiegazione, extra = {}) => ({
  titolo, consegna, attesa, soluzione, spiegazione, dove: 'ovunque', ...extra,
});

// Sezione di promemoria: testo breve + tabella comandi
export const P = (titolo, testo, comandi = []) => ({ titolo, testo, comandi });
