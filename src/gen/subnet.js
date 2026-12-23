import { int, pick, bin, scelta } from './util.js';

export const ipInt = (ip) => ip.split('.').reduce((a, o) => a * 256 + Number(o), 0);
export const intIp = (n) => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
export const maskInt = (p) => (p === 0 ? 0 : (2 ** 32 - 2 ** (32 - p)));
export const maschera = (p) => intIp(maskInt(p));
// AND/OR senza operatori bit a bit (che in JS sono a 32 bit con segno)
const and = (a, b) => {
  let r = 0;
  for (let i = 31; i >= 0; i--) {
    const p = 2 ** i;
    if (Math.floor(a / p) % 2 && Math.floor(b / p) % 2) r += p;
  }
  return r;
};
export const rete = (ip, p) => and(ip, maskInt(p));
export const broadcast = (ip, p) => rete(ip, p) + 2 ** (32 - p) - 1;
export const hostUtili = (p) => (p >= 31 ? 0 : 2 ** (32 - p) - 2);

function prefisso(liv) {
  if (liv === 1) return pick([8, 16, 24]);
  if (liv === 2) return pick([24, 25, 26, 27, 28, 29, 30, 25, 26, 27, 28, 20, 22, 23]);
  return int(9, 30);
}
function ipCasuale(liv) {
  const primo = liv === 1 ? pick([10, 172, 192]) : pick([10, 172, 192, int(11, 223)]);
  const secondo = primo === 192 ? 168 : primo === 172 ? int(16, 31) : int(0, 255);
  return ipInt(`${primo}.${secondo}.${int(0, 255)}.${int(1, 254)}`);
}

// Ottetto "interessante": quello dove la maschera non è né 255 né 0
function ottettoInteressante(p) {
  if (p % 8 === 0) return null;
  return Math.floor(p / 8); // indice 0..3
}

function spiegaBlocco(ip, p) {
  const idx = ottettoInteressante(p);
  const m = maschera(p);
  const ipS = intIp(ip).split('.');
  if (idx === null) {
    const fissi = p / 8;
    return (
      `/${p} = ${fissi} ottetti interi di rete (maschera \`${m}\`). ` +
      `La rete tiene i primi ${fissi} ottetti e mette a 0 gli altri: **${intIp(rete(ip, p))}**; ` +
      `il broadcast li mette tutti a 255: **${intIp(broadcast(ip, p))}**.`
    );
  }
  const mo = Number(m.split('.')[idx]);
  const blocco = 256 - mo;
  const val = Number(ipS[idx]);
  const inizio = Math.floor(val / blocco) * blocco;
  return (
    `Maschera di /${p}: \`${m}\`. L'ottetto che conta è il ${idx + 1}° (vale ${mo}).\n` +
    `- **Blocco** = 256 − ${mo} = **${blocco}**: le reti partono a 0, ${blocco}, ${blocco * 2}, ${blocco * 3}...\n` +
    `- Il ${idx + 1}° ottetto dell'IP è ${val}: il multiplo di ${blocco} subito sotto è **${inizio}**.\n` +
    `- Rete: **${intIp(rete(ip, p))}** · Broadcast (prossima rete − 1): **${intIp(broadcast(ip, p))}**\n` +
    `- Gli ottetti dopo quello interessante vanno a 0 nella rete e a 255 nel broadcast.`
  );
}

function spiegaMaschera(p) {
  const bits = '1'.repeat(p).padEnd(32, '0');
  const ott = bits.match(/.{8}/g);
  return (
    `/${p} = ${p} bit a 1 da sinistra, poi tutti 0:\n\`${ott.join('.')}\`\n` +
    ott.map((o) => `- \`${o}\` = ${parseInt(o, 2)}`).join('\n') +
    `\nMaschera: **${maschera(p)}**. Valori possibili di un ottetto di maschera: 0 128 192 224 240 248 252 254 255.`
  );
}

export const subnet = [
  {
    id: 'cidr-mask',
    nome: 'CIDR ↔ maschera',
    gen(liv) {
      const p = prefisso(liv);
      if (Math.random() < 0.5) {
        return {
          domanda: `Che subnet mask corrisponde a **/${p}**?`,
          tipo: 'scrivi', confronto: 'ip', accetta: [maschera(p)],
          spiegazione: spiegaMaschera(p),
        };
      }
      return {
        domanda: `La maschera \`${maschera(p)}\` in notazione CIDR è /...? (scrivi solo il numero)`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(p), `/${p}`].map((s) => s.replace('/', '')),
        spiegazione: `Conta i bit a 1: ${maschera(p).split('.').map((o) => `${o} = ${bin(Number(o), 8).replace(/0+$/, '') || '0'} (${bin(Number(o), 8).split('').filter((c) => c === '1').length})`).join(', ')}. Totale **/${p}**.\nScorciatoia: 255 = 8 bit, 254 = 7, 252 = 6, 248 = 5, 240 = 4, 224 = 3, 192 = 2, 128 = 1.`,
      };
    },
  },
  {
    id: 'host',
    nome: 'Quanti host?',
    gen(liv) {
      const p = liv === 1 ? pick([24, 16, 30, 25]) : liv === 2 ? int(22, 30) : int(9, 30);
      const h = 32 - p;
      return {
        domanda: `In una rete **/${p}**, quanti indirizzi puoi dare ai dispositivi (host utilizzabili)?`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(hostUtili(p))],
        spiegazione: `Bit per gli host: 32 − ${p} = ${h}. Indirizzi totali: 2^${h} = ${(2 ** h).toLocaleString('it-IT')}. Togli **2**: il primo è l'indirizzo di **rete**, l'ultimo è il **broadcast**. → **${hostUtili(p).toLocaleString('it-IT')}**`,
      };
    },
  },
  {
    id: 'rete',
    nome: 'Indirizzo di rete',
    gen(liv) {
      const p = prefisso(liv);
      const ip = ipCasuale(liv);
      return {
        domanda: `Un dispositivo ha IP \`${intIp(ip)}/${p}\`. Qual è l'**indirizzo di rete**?`,
        tipo: 'scrivi', confronto: 'ip', accetta: [intIp(rete(ip, p))],
        spiegazione: spiegaBlocco(ip, p),
      };
    },
  },
  {
    id: 'broadcast',
    nome: 'Broadcast',
    gen(liv) {
      const p = prefisso(liv);
      const ip = ipCasuale(liv);
      return {
        domanda: `IP \`${intIp(ip)}/${p}\`: qual è l'indirizzo di **broadcast**?`,
        tipo: 'scrivi', confronto: 'ip', accetta: [intIp(broadcast(ip, p))],
        spiegazione: spiegaBlocco(ip, p),
      };
    },
  },
  {
    id: 'range',
    nome: 'Primo e ultimo host',
    gen(liv) {
      const p = liv === 1 ? 24 : liv === 2 ? int(24, 29) : int(12, 29);
      const ip = ipCasuale(liv);
      const primo = Math.random() < 0.5;
      const r = primo ? rete(ip, p) + 1 : broadcast(ip, p) - 1;
      return {
        domanda: `Rete di \`${intIp(ip)}/${p}\`: qual è l'**${primo ? 'primo' : 'ultimo'} host utilizzabile**?`,
        tipo: 'scrivi', confronto: 'ip', accetta: [intIp(r)],
        spiegazione: spiegaBlocco(ip, p) + `\n${primo ? 'Primo host = rete + 1' : 'Ultimo host = broadcast − 1'}: **${intIp(r)}**`,
      };
    },
  },
  {
    id: 'stessa-rete',
    nome: 'Stessa rete?',
    gen(liv) {
      const p = liv === 1 ? 24 : liv === 2 ? int(25, 29) : int(17, 29);
      const a = ipCasuale(liv);
      const base = rete(a, p);
      const dim = 2 ** (32 - p);
      let b;
      const stessa = Math.random() < 0.5;
      if (stessa) b = base + int(1, dim - 2);
      else b = base + (Math.random() < 0.5 ? dim : -dim) + int(1, Math.max(1, dim - 2));
      if (b === a) b = base + 1 === a ? base + 2 : base + 1;
      const vero = rete(a, p) === rete(b, p);
      const { opzioni, giusta } = scelta(vero ? 'Sì, stessa rete' : 'No, reti diverse', ['Sì, stessa rete', 'No, reti diverse']);
      return {
        domanda: `Con maschera **/${p}**, \`${intIp(a)}\` e \`${intIp(b)}\` stanno nella stessa rete (possono parlarsi senza router)?`,
        tipo: 'scelta', opzioni, giusta,
        spiegazione: `Calcola la rete di entrambi:\n- ${intIp(a)} → **${intIp(rete(a, p))}**\n- ${intIp(b)} → **${intIp(rete(b, p))}**\n${vero ? 'Uguali: stessa rete.' : 'Diverse: per parlarsi serve passare dal gateway (router).'}\n\n${spiegaBlocco(a, p)}`,
      };
    },
  },
  {
    id: 'quale-prefisso',
    nome: 'Che /n mi serve?',
    gen(liv) {
      const n = liv === 1 ? pick([2, 6, 10, 20, 50, 100, 200]) : liv === 2 ? int(3, 500) : int(300, 60000);
      let p = 30;
      while (hostUtili(p) < n) p--;
      return {
        domanda: `Ti servono **${n} host** in una sola rete. Qual è il prefisso più piccolo (rete più stretta) che li contiene? (solo il numero)`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(p)],
        spiegazione: `Cerca la potenza di 2 che, tolti 2, basta: 2^${32 - p} − 2 = ${hostUtili(p)} ≥ ${n}` + (p < 30 ? `, mentre 2^${31 - p} − 2 = ${hostUtili(p + 1)} non basta` : '') + `. Bit di host: ${32 - p} → **/${p}**.`,
      };
    },
  },
  {
    id: 'blocco',
    nome: 'Quante sottoreti?',
    gen(liv) {
      if (liv === 1 || Math.random() < 0.5) {
        const p = int(25, 30);
        const mo = Number(maschera(p).split('.')[3]);
        return {
          domanda: `Dividi una /24 in sottoreti **/${p}**. Quante ne ottieni?`,
          tipo: 'scrivi', confronto: 'num', accetta: [String(2 ** (p - 24))],
          spiegazione: `Prendi in prestito ${p} − 24 = ${p - 24} bit dalla parte host: 2^${p - 24} = **${2 ** (p - 24)}** sottoreti, ognuna da ${256 - mo} indirizzi (blocco 256 − ${mo}).`,
        };
      }
      const p = int(17, 30);
      const idx = ottettoInteressante(p) ?? 3;
      const mo = Number(maschera(p).split('.')[idx]);
      return {
        domanda: `Maschera \`${maschera(p)}\`: ogni quanto parte una nuova rete nel ${idx + 1}° ottetto (il "blocco")?`,
        tipo: 'scrivi', confronto: 'num', accetta: [String(256 - mo)],
        spiegazione: `Blocco = 256 − ${mo} = **${256 - mo}**. Le reti partono a 0, ${256 - mo}, ${(256 - mo) * 2}...`,
      };
    },
  },
];
