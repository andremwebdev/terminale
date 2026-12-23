import { int, pick, scelta } from './util.js';

const TRIPLE = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
const COMUNI = [755, 644, 700, 600, 750, 640, 777, 711, 444, 400, 775, 664, 744, 754, 705, 660];

export const simb = (oct) => String(oct).padStart(3, '0').split('').map((d) => TRIPLE[Number(d)] ?? '???').join('');
export const oct = (s) => s.match(/.{3}/g).map((t) => TRIPLE.indexOf(t)).join('');

function permCasuale(liv) {
  if (liv === 1) return pick(COMUNI.slice(0, 8));
  if (liv === 2) return pick(COMUNI);
  return Number(`${int(0, 7)}${int(0, 7)}${int(0, 7)}`);
}

const spiegaTripla = (t) => `\`${t}\` = ${t[0] === 'r' ? 4 : 0} + ${t[1] === 'w' ? 2 : 0} + ${t[2] === 'x' ? 1 : 0} = ${TRIPLE.indexOf(t)}`;

function spiegaOttale(s) {
  const [u, g, o] = s.match(/.{3}/g);
  return (
    `Dividi in tre gruppi: **utente** (proprietario), **gruppo**, **altri**. Ogni gruppo: r = 4, w = 2, x = 1, si sommano.\n` +
    `- utente ${spiegaTripla(u)}\n- gruppo ${spiegaTripla(g)}\n- altri ${spiegaTripla(o)}\n` +
    `Risultato: **${oct(s)}**. È binario travestito: \`rwx\` = \`111\` = 7, \`r-x\` = \`101\` = 5.`
  );
}

const CHI = { u: 'utente', g: 'gruppo', o: 'altri' };

export function applica(perm, comando) {
  // perm: stringa rwx da 9; comando tipo "g+w,o-r" (solo + e -)
  let p = perm.split('');
  for (const parte of comando.split(',')) {
    const m = parte.match(/^([ugoa]+)([-+=])([rwx]*)$/);
    const chi = m[1] === 'a' ? 'ugo' : m[1];
    for (const c of chi) {
      const base = { u: 0, g: 3, o: 6 }[c];
      if (m[2] === '=') for (let i = 0; i < 3; i++) p[base + i] = '-';
      for (const lettera of m[3]) {
        const i = base + { r: 0, w: 1, x: 2 }[lettera];
        p[i] = m[2] === '-' ? '-' : lettera;
      }
    }
  }
  return p.join('');
}

export const chmod = [
  {
    id: 'simb-oct',
    nome: 'rwx → ottale',
    gen(liv) {
      const s = simb(permCasuale(liv));
      return {
        domanda: `In \`ls -l\` vedi \`-${s}\`. Che numero useresti con \`chmod\`?`,
        tipo: 'scrivi', confronto: 'num', accetta: [oct(s)],
        aiuto: 'r = 4, w = 2, x = 1. Tre gruppi: utente, gruppo, altri.',
        spiegazione: spiegaOttale(s) + `\nIl primo carattere \`-\` non conta per chmod: dice solo che è un file normale (\`d\` = cartella).`,
      };
    },
  },
  {
    id: 'oct-simb',
    nome: 'Ottale → rwx',
    gen(liv) {
      const n = permCasuale(liv);
      const s = simb(n);
      return {
        domanda: `Dopo \`chmod ${String(n).padStart(3, '0')} file\`, cosa mostra \`ls -l\` nei 9 caratteri dei permessi? (es. rw-r--r--)`,
        tipo: 'scrivi', confronto: 'esatto', accetta: [s],
        spiegazione: String(n).padStart(3, '0').split('').map((d, i) => `- ${['utente', 'gruppo', 'altri'][i]}: ${d} = ${[4, 2, 1].filter((v) => Number(d) & v).join(' + ') || '0'} → \`${TRIPLE[Number(d)]}\``).join('\n') + `\nRisultato: **${s}**`,
      };
    },
  },
  {
    id: 'chi-puo',
    nome: 'Chi può fare cosa?',
    gen(liv) {
      const n = permCasuale(liv);
      const s = simb(n);
      const chi = pick(['u', 'g', 'o']);
      const az = pick([['r', 'leggere'], ['w', 'modificare'], ['x', 'eseguire']]);
      const base = { u: 0, g: 3, o: 6 }[chi];
      const puo = s[base + { r: 0, w: 1, x: 2 }[az[0]]] !== '-';
      const nomi = { u: 'il proprietario', g: 'un utente del gruppo del file', o: 'un utente qualsiasi (altri)' };
      const { opzioni, giusta } = scelta(puo ? 'Sì' : 'No', ['Sì', 'No']);
      return {
        domanda: `File con permessi **${String(n).padStart(3, '0')}**. Può ${nomi[chi]} **${az[1]}** il file?`,
        tipo: 'scelta', opzioni, giusta,
        spiegazione: `${String(n).padStart(3, '0')} = \`${s}\`. La terna di "${CHI[chi]}" è \`${s.slice(base, base + 3)}\`: ${puo ? `c'è la \`${az[0]}\`` : `al posto della \`${az[0]}\` c'è un trattino`} → **${puo ? 'sì' : 'no'}**.`,
      };
    },
  },
  {
    id: 'chmod-simbolico',
    nome: 'chmod u+x, g-w...',
    gen(liv) {
      const start = simb(pick(liv === 1 ? [644, 600, 755] : COMUNI));
      const mods = liv === 1
        ? [pick(['u+x', 'a+x', 'o-r', 'g+w', 'u-w'])]
        : liv === 2
          ? [pick(['u+x', 'g+w', 'o-r', 'g-r', 'a+r', 'o+x']), pick(['o-w', 'g+x', 'u+w', 'o-x'])]
          : [pick(['u=rwx', 'g=rx', 'o=', 'a-x', 'go-w', 'u+x']), pick(['g+w', 'o-r', 'o+x', 'a+r'])];
      const comando = mods.join(',');
      const fine = applica(start, comando);
      return {
        domanda: `Un file ha \`${start}\` (${oct(start)}). Lanci \`chmod ${comando} file\`. Che numero ottale ha adesso?`,
        tipo: 'scrivi', confronto: 'num', accetta: [oct(fine)],
        aiuto: 'u = utente, g = gruppo, o = altri, a = tutti. + aggiunge, − toglie, = imposta esattamente.',
        spiegazione: `Parti da \`${start}\` e applica ${mods.map((m) => `\`${m}\``).join(' poi ')}: ottieni \`${fine}\`.\n` + spiegaOttale(fine),
      };
    },
  },
  {
    id: 'scegli-perm',
    nome: 'Scegli i permessi giusti',
    gen() {
      const casi = [
        ['Uno script tuo che solo tu devi leggere, modificare ed eseguire', '700', ['755', '777', '600']],
        ['Una chiave privata SSH (solo tu la leggi e scrivi, nessun altro niente)', '600', ['644', '700', '400']],
        ['Una pagina web che tutti devono poter leggere, ma solo tu modificare', '644', ['666', '600', '755']],
        ['Uno script che tutti possono eseguire, ma solo tu modificare', '755', ['777', '711', '700']],
        ['Un file di sola lettura anche per te, nascosto agli altri', '400', ['444', '600', '644']],
        ['Una cartella condivisa con il gruppo (entrare, leggere, scrivere), chiusa agli altri', '770', ['777', '750', '660']],
      ];
      const [desc, giusto, altri] = pick(casi);
      const { opzioni, giusta } = scelta(giusto, altri);
      return {
        domanda: `${desc}. Che permessi metti?`,
        tipo: 'scelta', opzioni, giusta,
        spiegazione: `**${giusto}** = \`${simb(Number(giusto))}\`. ${giusto === '777' ? '' : 'Regola d\'oro: dai solo i permessi che servono. `777` (tutto a tutti) quasi mai.'}\nPer le cartelle la \`x\` vuol dire "poterci entrare" (cd), non "eseguire".`,
      };
    },
  },
];
