// Mini-markdown per i contenuti: `codice`, **grassetto**, ```blocchi```, elenchi "- " e "1. ", righe vuote = paragrafi.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function inline(s) {
  // separa i pezzi di codice inline prima di tutto il resto
  return s
    .split(/(`[^`]+`)/g)
    .map((part) => {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 1) return `<code>${esc(part.slice(1, -1))}</code>`;
      return esc(part)
        .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
        .replace(/(^|[\s(])_([^_]+)_(?=[\s).,;:!?]|$)/g, '$1<i>$2</i>');
    })
    .join('');
}

export function md(src) {
  if (!src) return '';
  const out = [];
  const blocchi = String(src).split(/```/);
  blocchi.forEach((b, i) => {
    if (i % 2 === 1) {
      out.push(`<pre class="out">${esc(b.replace(/^[a-z]*\n/, '').replace(/\n$/, ''))}</pre>`);
      return;
    }
    const righe = b.split('\n');
    let lista = null;
    let par = [];
    const chiudiPar = () => {
      if (par.length) out.push(`<p>${par.map(inline).join('<br>')}</p>`);
      par = [];
    };
    const chiudiLista = () => {
      if (lista) out.push(`<${lista.tag}>${lista.items.map((x) => `<li>${inline(x)}</li>`).join('')}</${lista.tag}>`);
      lista = null;
    };
    for (const r of righe) {
      const ul = r.match(/^\s*[-•]\s+(.*)$/);
      const ol = r.match(/^\s*\d+\.\s+(.*)$/);
      if (ul || ol) {
        chiudiPar();
        const tag = ul ? 'ul' : 'ol';
        if (!lista || lista.tag !== tag) {
          chiudiLista();
          lista = { tag, items: [] };
        }
        lista.items.push((ul || ol)[1]);
      } else if (!r.trim()) {
        chiudiPar();
        chiudiLista();
      } else {
        chiudiLista();
        par.push(r);
      }
    }
    chiudiPar();
    chiudiLista();
  });
  return out.join('');
}

export const mdInline = inline;
