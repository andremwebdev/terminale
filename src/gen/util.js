// Utilità comuni ai generatori di esercizi.
// Ogni generatore restituisce un oggetto "esercizio":
// { domanda, contesto?, tipo: 'scrivi'|'scelta', accetta?: [..], confronto?: 'num'|'bin'|'hex'|'testo'|'esatto',
//   opzioni?: [..], giusta?: indice, spiegazione, aiuto? }

export const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const bin = (n, w = 0) => n.toString(2).padStart(w, '0');
export const hex = (n, w = 0) => n.toString(16).toUpperCase().padStart(w, '0');
export const gruppi4 = (s) => s.replace(/\B(?=(\d{4})+(?!\d))/g, ' ');

// Mischia le opzioni e restituisce {opzioni, giusta}
export function scelta(giusta, sbagliate) {
  const uniche = [...new Set(sbagliate.filter((s) => s !== giusta))];
  const tutte = shuffle([giusta, ...uniche.slice(0, 3)]);
  return { opzioni: tutte, giusta: tutte.indexOf(giusta) };
}

// Normalizza una risposta scritta secondo il tipo di confronto
export function normalizza(s, confronto = 'testo') {
  let x = String(s ?? '').trim();
  if (confronto === 'esatto') return x;
  if (confronto === 'num') return x.replace(/[\s.']/g, '').replace(/^\//, '').replace(/^0+(?=\d)/, '');
  if (confronto === 'bin') return x.replace(/\s/g, '').replace(/^0b/i, '').replace(/^0+(?=[01])/, '');
  if (confronto === 'hex') return x.replace(/\s/g, '').replace(/^0x/i, '').replace(/h$/i, '').toUpperCase().replace(/^0+(?=[0-9A-F])/, '');
  if (confronto === 'ip') return x.replace(/\s/g, '');
  if (confronto === 'comando') return x.replace(/\s+/g, ' ').replace(/\s*\|\s*/g, ' | ').replace(/;$/, '');
  // testo libero
  return x.replace(/\s+/g, ' ').toLowerCase();
}

export function corretta(esercizio, risposta) {
  if (esercizio.tipo === 'scelta') return risposta === esercizio.giusta;
  const c = esercizio.confronto || 'testo';
  const r = normalizza(risposta, c);
  return (esercizio.accetta || []).some((a) => normalizza(a, c) === r);
}
