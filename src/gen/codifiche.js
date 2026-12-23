import { pick, bin, hex, scelta } from './util.js';

const PAROLE3 = ['cat', 'ssh', 'pwd', 'tmp', 'key', 'bit', 'log', 'web', 'cmd', 'man', 'bin', 'etc', 'dev', 'Hi!', 'ok?', 'sql', 'Tab', 'zip'];
const PAROLE = ['linux', 'bandit', 'shell', 'root', 'hash', 'admin', 'flag', 'kali', 'nmap', 'termux', 'pipe', 'grep', 'chmod', 'Ciao', 'password'];
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export const rot13 = (s) => s.replace(/[a-z]/gi, (c) => {
  const b = c <= 'Z' ? 65 : 97;
  return String.fromCharCode(((c.charCodeAt(0) - b + 13) % 26) + b);
});
export const hexStr = (s) => [...s].map((c) => hex(c.charCodeAt(0), 2)).join('').toLowerCase();
export const b64 = (s) => (typeof btoa === 'function' ? btoa(s) : Buffer.from(s, 'binary').toString('base64'));

function spiegaB64(parola) {
  const bytes = [...parola].map((c) => c.charCodeAt(0));
  const bits = bytes.map((b) => bin(b, 8)).join('');
  const pad = (3 - (bytes.length % 3)) % 3;
  const bitsPad = bits.padEnd(Math.ceil(bits.length / 6) * 6, '0');
  const sei = bitsPad.match(/.{6}/g);
  return (
    `1. Ogni carattere in ASCII e poi in 8 bit:\n` +
    [...parola].map((c, i) => `- \`${c}\` = ${bytes[i]} = \`${bin(bytes[i], 8)}\``).join('\n') +
    `\n2. Metti tutti i bit in fila e tagliali a gruppi da **6** (2^6 = 64 simboli):\n\`${sei.join(' ')}\`\n` +
    `3. Ogni gruppo è un indice nella tabella A–Z (0–25), a–z (26–51), 0–9 (52–61), + (62), / (63):\n` +
    sei.map((s) => `- \`${s}\` = ${parseInt(s, 2)} → \`${B64[parseInt(s, 2)]}\``).join('\n') +
    (pad ? `\n4. I byte non erano un multiplo di 3: si aggiunge \`${'='.repeat(pad)}\` come riempimento.` : '') +
    `\nRisultato: **${b64(parola)}**. Verifica in Termux: \`echo -n '${parola}' | base64\``
  );
}

export const codifiche = [
  {
    id: 'ascii',
    nome: 'Caratteri ↔ ASCII',
    gen(liv) {
      const car = pick('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?@#'.split(''));
      const c = car.charCodeAt(0);
      if (liv === 1) {
        return {
          domanda: `Qual è il codice ASCII **decimale** di \`${car}\`?`,
          tipo: 'scrivi', confronto: 'num', accetta: [String(c)],
          aiuto: 'Punti fissi da ricordare: "A" = 65, "a" = 97, "0" = 48, spazio = 32.',
          spiegazione: `Parti da un punto fisso: ${/[A-Z]/.test(car) ? `"A" = 65, e \`${car}\` è ${c - 65} lettere dopo → **${c}**` : /[a-z]/.test(car) ? `"a" = 97, e \`${car}\` è ${c - 97} lettere dopo → **${c}**` : /[0-9]/.test(car) ? `"0" = 48, quindi \`${car}\` = 48 + ${car} = **${c}**` : `i simboli si guardano in tabella (\`man ascii\` in Termux): \`${car}\` = **${c}**`}.\nMinuscola = maiuscola + 32 (un solo bit di differenza: 0x20).`,
        };
      }
      if (liv === 2) {
        return {
          domanda: `Qual è il codice ASCII in **esadecimale** di \`${car}\`?`,
          tipo: 'scrivi', confronto: 'hex', accetta: [hex(c)],
          aiuto: '"A" = 0x41, "a" = 0x61, "0" = 0x30.',
          spiegazione: `\`${car}\` = ${c} in decimale = ${Math.floor(c / 16)}×16 + ${c % 16} = **0x${hex(c)}**. È quello che vedi con \`xxd\`.`,
        };
      }
      const parola = pick(PAROLE).slice(0, 5);
      const h = [...parola].map((x) => hex(x.charCodeAt(0), 2)).join(' ');
      return {
        domanda: `Questi byte in esadecimale che parola formano? \`${h}\``,
        tipo: 'scrivi', confronto: 'esatto', accetta: [parola],
        spiegazione: [...parola].map((x) => `- \`${hex(x.charCodeAt(0), 2)}\` = ${x.charCodeAt(0)} = \`${x}\``).join('\n') + `\nIn Termux: \`echo '${h.replace(/ /g, '')}' | xxd -r -p\``,
      };
    },
  },
  {
    id: 'rot13',
    nome: 'ROT13',
    gen(liv) {
      const parola = liv === 1 ? pick(PAROLE3.filter((p) => /^[a-z]+$/.test(p))) : pick(PAROLE);
      const cod = rot13(parola);
      const inverti = Math.random() < 0.5;
      return {
        domanda: inverti ? `Decodifica il ROT13: \`${cod}\`` : `Codifica in ROT13: \`${parola}\``,
        tipo: 'scrivi', confronto: 'esatto', accetta: [inverti ? parola : cod],
        aiuto: 'Ogni lettera avanza di 13 posti. A↔N, B↔O, ... M↔Z. Codificare e decodificare sono la stessa operazione.',
        spiegazione: `A-M diventano N-Z e viceversa:\n` + [...(inverti ? cod : parola)].map((x) => `\`${x}\`→\`${rot13(x)}\``).join(' ') + `\nRisultato: **${inverti ? parola : cod}**. In Termux: \`echo '${inverti ? cod : parola}' | tr 'A-Za-z' 'N-ZA-Mn-za-m'\` (Bandit 11→12).`,
      };
    },
  },
  {
    id: 'base64',
    nome: 'Base64',
    gen(liv) {
      if (liv === 1) {
        const parola = pick(PAROLE);
        const enc = b64(parola);
        const forme = [
          () => {
            const { opzioni, giusta } = scelta(enc, [hexStr(parola), rot13(parola), parola.split('').reverse().join('')]);
            return { domanda: `Quale di queste è la parola \`${parola}\` in **base64**?`, tipo: 'scelta', opzioni, giusta, spiegazione: `Base64 usa A–Z, a–z, 0–9, + e /, spesso con \`=\` alla fine. Le altre sono hex (solo 0–9 a–f), ROT13 e la parola al contrario.\n\`${parola}\` → **${enc}**. Verifica: \`echo -n '${parola}' | base64\`` };
          },
          () => {
            const n = parola.length;
            const len = Math.ceil(n / 3) * 4;
            return { domanda: `\`${parola}\` ha ${n} caratteri. Quanto sarà lunga in base64?`, tipo: 'scrivi', confronto: 'num', accetta: [String(len)], spiegazione: `Ogni gruppo di **3 byte** diventa **4 caratteri** (24 bit = 4 × 6 bit). ${n} byte → ${Math.ceil(n / 3)} gruppi (l'ultimo completato con \`=\`) → **${len}** caratteri: \`${enc}\`.` };
          },
        ];
        return pick(forme)();
      }
      if (liv === 2) {
        const parola = pick(PAROLE3);
        return {
          domanda: `Codifica a mano in base64: \`${parola}\` (3 caratteri → 4 caratteri)`,
          tipo: 'scrivi', confronto: 'esatto', accetta: [b64(parola)],
          aiuto: 'ASCII → 8 bit → 24 bit in fila → 4 gruppi da 6 bit → tabella (A=0, a=26, 0=52).',
          spiegazione: spiegaB64(parola),
        };
      }
      const parola = pick(PAROLE3);
      return {
        domanda: `Decodifica a mano il base64 \`${b64(parola)}\``,
        tipo: 'scrivi', confronto: 'esatto', accetta: [parola],
        aiuto: 'Al contrario: carattere → indice (A=0, a=26, 0=52) → 6 bit → 24 bit → 3 gruppi da 8 → ASCII.',
        spiegazione: spiegaB64(parola) + `\n(Qui hai fatto il percorso al contrario.) Verifica: \`echo '${b64(parola)}' | base64 -d\``,
      };
    },
  },
  {
    id: 'riconosci',
    nome: 'Che codifica è?',
    gen() {
      const parola = pick(PAROLE);
      const casi = [
        { s: b64(parola + '\n'), r: 'base64', perche: 'lettere maiuscole e minuscole, cifre, e spesso `=` alla fine. Lunghezza multipla di 4', cmd: 'base64 -d' },
        { s: hexStr(parola), r: 'esadecimale', perche: 'solo cifre 0–9 e lettere a–f, lunghezza pari (2 cifre per byte)', cmd: 'xxd -r -p' },
        { s: [...parola].map((c) => bin(c.charCodeAt(0), 8)).join(' '), r: 'binario', perche: 'solo 0 e 1, a gruppi di 8', cmd: 'python3 (int(b, 2))' },
        { s: rot13(parola), r: 'ROT13', perche: 'sembrano lettere normali ma la parola non ha senso, e la lunghezza è uguale all\'originale', cmd: "tr 'A-Za-z' 'N-ZA-Mn-za-m'" },
      ];
      const c = pick(casi);
      const { opzioni, giusta } = scelta(c.r, ['base64', 'esadecimale', 'binario', 'ROT13']);
      return {
        domanda: `Trovi questa stringa in un file: \`${c.s}\`. Che codifica è, a occhio?`,
        tipo: 'scelta', opzioni, giusta,
        spiegazione: `**${c.r}**: ${c.perche}. Si decodifica con \`${c.cmd}\` → \`${parola}\`.`,
      };
    },
  },
];
