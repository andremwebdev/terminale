import { LEZIONI } from '../src/data/corsi.js';
import { ERRORI } from '../src/data/errori.js';
import { PROGETTI } from '../src/data/progetti.js';
import { corretta } from '../src/gen/util.js';
let p = 0, c = 0, bad = 0;
for (const l of LEZIONI) {
  for (const x of l.previsioni) {
    p++;
    const ok = x.tipo === 'scelta' ? x.giusta >= 0 && new Set(x.opzioni).size === x.opzioni.length : x.accetta.every((a) => corretta(x, a));
    if (!ok || !x.spiegazione) { bad++; console.log('KO', l.id, x.domanda); }
  }
  for (const k of l.compiti) { c++; if (!k.titolo || !k.consegna || !k.soluzione || !k.attesa) { bad++; console.log('compito KO', k.id); } }
}
for (const e of ERRORI) if (e.giusta < 0) { bad++; console.log('errore KO', e.id); }
const ids = new Set(); for (const e of ERRORI) { if (ids.has(e.id)) { bad++; console.log('id doppio', e.id); } ids.add(e.id); }
console.log(`${LEZIONI.length} lezioni · ${p} previsioni · ${c} compiti · ${ERRORI.length} errori · ${PROGETTI.length} progetti · ${bad} problemi`);
if (bad) process.exit(1);
