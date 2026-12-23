import { int, pick, bin, hex, gruppi4, scelta } from './util.js';

const HEXCIFRE = '0123456789ABCDEF';

// Spiegazione decimale → binario con il metodo della tabella dei pesi
function spiegaDecBin(n, bits) {
  const pesi = [];
  for (let i = bits - 1; i >= 0; i--) pesi.push(2 ** i);
  let resto = n;
  const passi = [];
  const cifre = pesi.map((p) => {
    if (resto >= p) {
      passi.push(`${resto} − ${p} = ${resto - p} → **1**`);
      resto -= p;
      return '1';
    }
    passi.push(`${p} non ci sta in ${resto} → **0**`);
    return '0';
  });
  return (
    `Scrivi i pesi da sinistra: \`${pesi.join(' ')}\`. Per ogni peso: se ci sta nel resto, scrivi 1 e sottrai; se no, 0.\n` +
    passi.map((p, i) => `- ${pesi[i]}: ${p}`).join('\n') +
    `\nRisultato: \`${gruppi4(cifre.join(''))}\``
  );
}

function spiegaBinDec(s) {
  const bits = s.length;
  const parti = [];
  [...s].forEach((c, i) => {
    if (c === '1') parti.push(2 ** (bits - 1 - i));
  });
  return (
    `Ogni 1 vale il suo peso (da destra: 1, 2, 4, 8, 16...). Gli 0 valgono zero.\n` +
    `Qui gli 1 stanno sui pesi ${parti.join(', ') || 'nessuno'}: ${parti.join(' + ') || '0'} = **${parseInt(s, 2)}**`
  );
}

function spiegaHexDec(h) {
  const cifre = [...h];
  const pesi = cifre.map((_, i) => 16 ** (cifre.length - 1 - i));
  const termini = cifre.map((c, i) => `${c}(${HEXCIFRE.indexOf(c)})×${pesi[i]}`);
  return (
    `In esadecimale ogni posizione vale **16 volte** quella a destra (1, 16, 256...). Non si sommano le cifre: la prima va moltiplicata.\n` +
    `A=10 B=11 C=12 D=13 E=14 F=15.\n` +
    `${termini.join(' + ')} = **${parseInt(h, 16)}**`
  );
}

function spiegaDecHex(n) {
  if (n < 16) return `Sotto 16 basta una cifra: ${n} = **${hex(n)}** (A=10 ... F=15).`;
  const passi = [];
  let x = n;
  const cifre = [];
  while (x > 0) {
    const r = x % 16;
    passi.push(`${x} ÷ 16 = ${Math.floor(x / 16)} resto ${r} → \`${hex(r)}\``);
    cifre.unshift(hex(r));
    x = Math.floor(x / 16);
  }
  return (
    `Dividi per 16 e tieni i resti; si leggono **dal basso verso l'alto**.\n` +
    passi.map((p) => `- ${p}`).join('\n') +
    `\nRisultato: **${cifre.join('')}**. Prova al contrario: ${spiegaHexDec(cifre.join('')).split('\n').pop()}`
  );
}

function spiegaBinHex(s) {
  const pad = s.padStart(Math.ceil(s.length / 4) * 4, '0');
  const blocchi = pad.match(/.{4}/g);
  return (
    `Una cifra esadecimale = **4 bit**. Dividi in gruppi da 4 partendo da destra e converti ogni gruppo (8 4 2 1):\n` +
    blocchi.map((b) => `- \`${b}\` = ${parseInt(b, 2)} = \`${hex(parseInt(b, 2))}\``).join('\n') +
    `\nRisultato: **${blocchi.map((b) => hex(parseInt(b, 2))).join('')}**`
  );
}

function spiegaHexBin(h) {
  return (
    `Ogni cifra esadecimale diventa **4 bit** (pesi 8 4 2 1):\n` +
    [...h].map((c) => `- \`${c}\` = ${parseInt(c, 16)} = \`${bin(parseInt(c, 16), 4)}\``).join('\n') +
    `\nRisultato: **${[...h].map((c) => bin(parseInt(c, 16), 4)).join(' ')}**`
  );
}

const rangeDec = (liv) => (liv === 1 ? [1, 15] : liv === 2 ? [16, 255] : [256, 1023]);
const bitsPer = (n) => (n < 16 ? 4 : n < 256 ? 8 : n < 1024 ? 10 : 12);

export const numeri = [
  {
    id: 'dec-bin',
    nome: 'Decimale → binario',
    gen(liv) {
      const [a, b] = rangeDec(liv);
      const n = int(a, b);
      const w = bitsPer(n);
      return {
        domanda: `Scrivi **${n}** in binario${w === 8 ? ' (8 bit, come un ottetto)' : ''}.`,
        tipo: 'scrivi', confronto: 'bin', accetta: [bin(n)],
        aiuto: `Pesi: ${Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i)).join(' ')}`,
        spiegazione: spiegaDecBin(n, w),
      };
    },
  },
  {
    id: 'bin-dec',
    nome: 'Binario → decimale',
    gen(liv) {
      const [a, b] = rangeDec(liv);
      const n = int(a, b);
      const s = bin(n, bitsPer(n));
      return {
        domanda: `Quanto vale in decimale \`${gruppi4(s)}\`?`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(n)],
        spiegazione: spiegaBinDec(s),
      };
    },
  },
  {
    id: 'hex-dec',
    nome: 'Esadecimale → decimale',
    gen(liv) {
      const n = liv === 1 ? int(16, 63) : liv === 2 ? int(64, 255) : int(256, 4095);
      const h = hex(n);
      return {
        domanda: `Quanto vale in decimale \`0x${h}\`?`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(n)],
        aiuto: 'Prima cifra × 16, poi aggiungi la seconda. Non sommarle e basta!',
        spiegazione: spiegaHexDec(h),
      };
    },
  },
  {
    id: 'dec-hex',
    nome: 'Decimale → esadecimale',
    gen(liv) {
      const n = liv === 1 ? int(10, 63) : liv === 2 ? int(64, 255) : int(256, 4095);
      return {
        domanda: `Scrivi **${n}** in esadecimale.`,
        tipo: 'scrivi', confronto: 'hex', accetta: [hex(n)],
        spiegazione: spiegaDecHex(n),
      };
    },
  },
  {
    id: 'bin-hex',
    nome: 'Binario ↔ esadecimale',
    gen(liv) {
      const n = liv === 1 ? int(16, 255) : liv === 2 ? int(256, 4095) : int(4096, 65535);
      const w = n < 256 ? 8 : n < 4096 ? 12 : 16;
      if (Math.random() < 0.5) {
        const s = bin(n, w);
        return {
          domanda: `Converti \`${gruppi4(s)}\` in esadecimale (senza passare dal decimale).`,
          tipo: 'scrivi', confronto: 'hex', accetta: [hex(n)],
          spiegazione: spiegaBinHex(s),
        };
      }
      const h = hex(n);
      return {
        domanda: `Converti \`0x${h}\` in binario (senza passare dal decimale).`,
        tipo: 'scrivi', confronto: 'bin', accetta: [bin(n)],
        spiegazione: spiegaHexBin(h),
      };
    },
  },
  {
    id: 'ip-bin',
    nome: 'Indirizzi IP e MAC',
    gen(liv) {
      if (liv === 1) {
        const o = pick([0, 1, 10, 127, 128, 168, 172, 192, 224, 240, 248, 252, 254, 255, int(1, 254)]);
        return {
          domanda: `Un ottetto di un IP vale **${o}**. Scrivilo in binario a 8 bit.`,
          tipo: 'scrivi', confronto: 'bin', accetta: [bin(o)],
          spiegazione: spiegaDecBin(o, 8),
        };
      }
      if (liv === 2) {
        const ip = [pick([10, 172, 192]), int(0, 255), int(0, 255), int(1, 254)];
        const s = ip.map((o) => bin(o, 8)).join('.');
        return {
          domanda: `Che IP è questo? \`${s}\` (scrivilo in decimale puntato)`,
          tipo: 'scrivi', confronto: 'ip', accetta: [ip.join('.')],
          spiegazione: `Converti ogni ottetto da solo:\n` + ip.map((o) => `- \`${bin(o, 8)}\` = ${o}`).join('\n') + `\nRisultato: **${ip.join('.')}**`,
        };
      }
      // livello 3: MAC address
      const byte = int(0, 255);
      const mac = [hex(byte, 2), ...Array.from({ length: 5 }, () => hex(int(0, 255), 2))].join(':');
      const tipo = pick(['bit', 'dec']);
      if (tipo === 'bit') {
        return {
          domanda: `Il MAC \`${mac}\`: quanti bit sono in tutto?`,
          tipo: 'scrivi', confronto: 'num', accetta: ['48'],
          spiegazione: `6 gruppi da 2 cifre esadecimali = 12 cifre; ogni cifra è 4 bit → 12 × 4 = **48 bit** (6 byte).`,
        };
      }
      return {
        domanda: `Nel MAC \`${mac}\`, quanto vale in decimale il primo byte (\`${hex(byte, 2)}\`)?`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(byte)],
        spiegazione: spiegaHexDec(hex(byte, 2)),
      };
    },
  },
  {
    id: 'potenze',
    nome: 'Potenze di 2 e bit',
    gen(liv) {
      const forme = [
        () => {
          const n = liv === 1 ? int(1, 8) : liv === 2 ? int(8, 16) : int(16, 32);
          return {
            domanda: `Quanti valori diversi puoi scrivere con **${n} bit**?`,
            tipo: 'scrivi', confronto: 'num', accetta: [String(2 ** n)],
            spiegazione: `Ogni bit raddoppia le combinazioni: 2^${n} = **${(2 ** n).toLocaleString('it-IT')}**. Il valore più alto è uno in meno (${(2 ** n - 1).toLocaleString('it-IT')}), perché si parte da 0.`,
          };
        },
        () => {
          const n = liv === 1 ? int(2, 8) : int(8, 16);
          return {
            domanda: `Qual è il numero più grande che scrivi con **${n} bit**?`,
            tipo: 'scrivi', confronto: 'num', accetta: [String(2 ** n - 1)],
            spiegazione: `Tutti 1: 2^${n} − 1 = **${2 ** n - 1}**. (Con 8 bit: 255, ecco perché un ottetto di un IP va da 0 a 255.)`,
          };
        },
        () => {
          const v = pick(liv === 1 ? [2, 4, 8, 16, 32] : [64, 128, 256, 512, 1024, 4096, 65536]);
          return {
            domanda: `Quanti bit servono, al minimo, per ${v} valori diversi (da 0 a ${v - 1})?`,
            tipo: 'scrivi', confronto: 'num', accetta: [String(Math.log2(v))],
            spiegazione: `Cerchi n con 2^n = ${v}: n = **${Math.log2(v)}**.`,
          };
        },
      ];
      return pick(forme)();
    },
  },
  {
    id: 'riconosci-base',
    nome: 'Che base è?',
    gen() {
      const n = int(10, 255);
      const casi = [
        { s: `0x${hex(n)}`, r: 'esadecimale', perche: 'il prefisso `0x` indica esadecimale' },
        { s: `0b${bin(n)}`, r: 'binario', perche: 'il prefisso `0b` indica binario' },
        { s: hex(n, 2) + 'h', r: 'esadecimale', perche: 'la `h` finale è un altro modo di scrivere esadecimale (si vede in assembly)' },
        { s: `\\x${hex(n, 2).toLowerCase()}`, r: 'esadecimale', perche: '`\\x` seguito da 2 cifre è un byte in esadecimale (lo vedi in Python e in `echo -e`)' },
        { s: `${n}`, r: 'decimale', perche: 'niente prefissi e solo cifre 0-9: per convenzione è decimale' },
      ];
      const c = pick(casi);
      const { opzioni, giusta } = scelta(c.r, ['binario', 'decimale', 'esadecimale', 'ottale']);
      return {
        domanda: `In che base è scritto \`${c.s}\`?`,
        tipo: 'scelta', opzioni, giusta,
        spiegazione: `**${c.r}**: ${c.perche}.`,
      };
    },
  },
];
