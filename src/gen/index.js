import { numeri } from './numeri.js';
import { subnet } from './subnet.js';
import { chmod } from './chmod.js';
import { codifiche } from './codifiche.js';

export const FAMIGLIE = [
  { id: 'numeri', nome: 'Binario ed esadecimale', icona: '01', desc: 'Conversioni tra basi, ottetti degli IP, MAC, potenze di 2.', tipi: numeri },
  { id: 'subnet', nome: 'Subnetting e CIDR', icona: '/24', desc: 'Maschere, rete, broadcast, host, stessa rete o no.', tipi: subnet },
  { id: 'chmod', nome: 'Permessi in ottale', icona: '755', desc: 'rwx ↔ numeri, chmod simbolico, chi può fare cosa.', tipi: chmod },
  { id: 'codifiche', nome: 'ASCII, base64, ROT13', icona: 'b64', desc: 'Le codifiche di Bandit 10→12, a mano.', tipi: codifiche },
];
export const TUTTI_TIPI = FAMIGLIE.flatMap((f) => f.tipi.map((t) => ({ ...t, famiglia: f.id })));
