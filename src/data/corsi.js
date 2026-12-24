import { L1, L2, L3, L4 } from './linux1.js';
import { L5, L6, L7, L8 } from './linux2.js';
import { N1, N2, N3, N4, N5, N6, N7, N8 } from './reti.js';
import { B1, B2, B3, B4 } from './bash.js';
import { P1, P2, P3, P4, P5 } from './python.js';
import { M1, M2 } from './metodo.js';
import { W1, W2, W3, W4 } from './wireless.js';

// Stesse fasi e stessi codici del piano di studio del progetto
export const FASI = [
  { id: 'linux', nome: 'Fase 1 · Linux', breve: 'Linux', lezioni: [L1, L2, L3, L4, L5, L6, L7, L8] },
  { id: 'reti', nome: 'Fase 2 · Networking', breve: 'Reti', lezioni: [N1, N2, N3, N4, N5, N6, N7, N8] },
  { id: 'bash', nome: 'Fase 3 · Bash', breve: 'Bash', lezioni: [B1, B2, B3, B4] },
  { id: 'python', nome: 'Fase 4 · Python', breve: 'Python', lezioni: [P1, P2, P3, P4, P5] },
  { id: 'metodo', nome: 'Fase 5 · Metodo', breve: 'Metodo', lezioni: [M1, M2] },
  { id: 'wireless', nome: 'Fase 6 · Wireless', breve: 'Wireless', lezioni: [W1, W2, W3, W4] },
];

export const LEZIONI = FASI.flatMap((f) => f.lezioni.map((l) => ({ ...l, fase: f.id })));
export const lezione = (id) => LEZIONI.find((l) => l.id === id);

// id stabili per i compiti (per salvare "fatto")
for (const l of LEZIONI) l.compiti.forEach((c, i) => { c.id = `${l.id}-c${i + 1}`; c.lez = l.id; });

export const SETUP_TERMUX = `Da fare **una volta, a casa, con internet**. Dopo, quasi tutto funziona offline.

\`\`\`
pkg update && pkg upgrade
pkg install man tldr python nano file binutils tree netcat-openbsd iproute2 net-tools dnsutils openssh nmap git traceroute
pkg install xxd        # se non lo trova: pkg install vim
tldr --update
termux-setup-storage   # accesso alla memoria del tablet (~/storage/shared)
mkdir -p ~/lab ~/bin
\`\`\`

**Differenze da ricordare rispetto a Kali**
- Niente root né sudo: \`pkg install\` funziona senza.
- Lo shebang giusto è \`#!/usr/bin/env bash\` (bash non sta in /bin).
- Non c'è /tmp: usa \`$TMPDIR\` o \`mktemp -d\`.
- \`ps\` vede solo i processi di Termux; \`ip a\` può dare "Permission denied" (usa \`ifconfig\`).
- In /sdcard i permessi Linux non valgono e non si può eseguire niente: script nella home.
- Più sessioni: scorri da sinistra e premi **New session**. Utile per server + client.
- Tastiera: la barra sopra la tastiera ha Esc, Ctrl, Tab e le frecce.`;
