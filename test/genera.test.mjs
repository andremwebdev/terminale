import { TUTTI_TIPI } from '../src/gen/index.js';
import { corretta, normalizza } from '../src/gen/util.js';
import { execFileSync } from 'node:child_process';
let n = 0, errori = 0; const campioni = [];
for (const t of TUTTI_TIPI) for (const liv of [1, 2, 3]) for (let i = 0; i < 400; i++) {
  let e; try { e = t.gen(liv); } catch (err) { console.log('CRASH', t.id, liv, err.message); errori++; break; }
  n++;
  const ok = e.tipo === 'scelta' ? (e.giusta >= 0 && e.opzioni.length >= 2 && new Set(e.opzioni).size === e.opzioni.length && corretta(e, e.giusta)) : (e.accetta.length && corretta(e, e.accetta[0]));
  if (!ok || /undefined|NaN/.test(e.domanda + e.spiegazione)) { errori++; if (errori < 10) console.log('KO', t.id, liv, JSON.stringify(e).slice(0, 300)); }
  if (i === 0) campioni.push({ t: t.id, liv, e });
}
// Controllo indipendente del subnetting con Python ipaddress
import { subnet } from '../src/gen/subnet.js';
const casi = [];
for (const t of subnet.filter((x) => ['rete', 'broadcast', 'range'].includes(x.id))) for (let i = 0; i < 300; i++) { const e = t.gen(3); casi.push([t.id, e.domanda, e.accetta[0]]); }
const py = `
import json,sys,re,ipaddress
casi=json.load(sys.stdin); bad=0
for tid,dom,ris in casi:
  ip,p=re.search(r'\`([\\d.]+)/(\\d+)\`',dom).groups()
  net=ipaddress.ip_network(ip+'/'+p,strict=False)
  if tid=='rete': exp=str(net.network_address)
  elif tid=='broadcast': exp=str(net.broadcast_address)
  else: exp=str(net.network_address+1) if 'primo' in dom else str(net.broadcast_address-1)
  if exp!=ris: bad+=1; print('PY KO',tid,dom,ris,exp)
print('python ok' if bad==0 else f'python bad {bad}')`;
console.log(execFileSync('python3', ['-c', py], { input: JSON.stringify(casi) }).toString().trim());
console.log(`${n} esercizi generati, ${errori} errori`);
console.log(normalizza(' 0x0ff ', 'hex'), normalizza('0b0101', 'bin'), normalizza('/24', 'num'));
for (const c of campioni.filter((_, i) => i % 7 === 0)) console.log('\n--', c.t, c.liv, '\n', c.e.domanda, '\n', c.e.spiegazione);
if (errori) process.exit(1);
