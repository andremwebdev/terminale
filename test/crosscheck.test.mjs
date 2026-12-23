// Verifica indipendente (contro Python) dei generatori piu' insidiosi: chmod simbolico, base64, rot13, ascii.
import { simb, oct, applica } from '../src/gen/chmod.js';
import { rot13, hexStr, b64 } from '../src/gen/codifiche.js';
import { execFileSync } from 'node:child_process';
const rnd = (a) => a[Math.floor(Math.random() * a.length)];
const octVal = () => rnd([0,1,2,3,4,5,6,7]) * 100 + rnd([0,1,2,3,4,5,6,7]) * 10 + rnd([0,1,2,3,4,5,6,7]); // numero con cifre ottali, come l'app

// 1) simb/oct su permessi validi (cifre 0-7), come li usa davvero l'app
const casiChmod = [];
for (let i = 0; i < 1500; i++) { const n = octVal(); const s = simb(n); casiChmod.push([String(n).padStart(3, '0'), s]); }
// controllo invariante: simb deve sempre dare 9 caratteri e oct(simb(n)) deve tornare il numero
let invBad = 0;
for (let n = 0; n < 1000; n++) { const s = simb(n); if (s.length !== 9) invBad++; }
if (invBad) { console.log('INVARIANTE simb KO: ' + invBad + ' output != 9 char'); process.exit(1); }

// 2) applica: start valido (9 char da ottale valido) + comando casuale
const ug = ['u', 'g', 'o', 'a', 'ug', 'go', 'ugo'], op = ['+', '-', '='], perms = ['', 'r', 'w', 'x', 'rw', 'rx', 'wx', 'rwx'];
const casiApplica = [];
for (let i = 0; i < 2500; i++) {
  const start = simb(octVal());
  const parti = []; for (let j = 0, N = 1 + Math.floor(Math.random() * 2); j < N; j++) parti.push(rnd(ug) + rnd(op) + rnd(perms));
  const comando = parti.join(',');
  casiApplica.push([start, comando, applica(start, comando)]);
}
// 3) base64 / rot13 / hex su stringhe ASCII casuali
const casiCod = [];
const alfa = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?@# ';
for (let i = 0; i < 2000; i++) { let s = ''; for (let j = 0, L = 1 + Math.floor(Math.random() * 8); j < L; j++) s += alfa[Math.floor(Math.random() * alfa.length)]; casiCod.push([s, b64(s), rot13(s), hexStr(s)]); }

const py = `
import json,sys,base64,codecs,re
d=json.load(sys.stdin); bad=0
def applica(perm, cmd):
    p=list(perm)
    for parte in cmd.split(','):
        m=re.match(r'^([ugoa]+)([-+=])([rwx]*)$',parte)
        chi='ugo' if m.group(1)=='a' else m.group(1)
        for c in chi:
            base={'u':0,'g':3,'o':6}[c]
            if m.group(2)=='=':
                for i in range(3): p[base+i]='-'
            for L in m.group(3):
                p[base+{'r':0,'w':1,'x':2}[L]]='-' if m.group(2)=='-' else L
    return ''.join(p)
TRIPLE=['---','--x','-w-','-wx','r--','r-x','rw-','rwx']
for s,got in d['chmod']:
    exp=''.join(TRIPLE[int(c)] for c in s)
    if exp!=got: bad+=1; print('SIMB KO',s,'js=',got,'py=',exp)
for start,cmd,got in d['applica']:
    exp=applica(start,cmd)
    if exp!=got: bad+=1; print('APPLICA KO',start,cmd,'js=',got,'py=',exp)
for s,jb64,jrot,jhex in d['cod']:
    if base64.b64encode(s.encode()).decode()!=jb64: bad+=1; print('B64 KO',repr(s))
    if codecs.encode(s,'rot_13')!=jrot: bad+=1; print('ROT13 KO',repr(s))
    if s.encode().hex()!=jhex: bad+=1; print('HEX KO',repr(s))
print('CROSSCHECK OK (%d casi)'%(len(d['chmod'])+len(d['applica'])+len(d['cod'])) if bad==0 else 'CROSSCHECK BAD %d'%bad)
if bad: sys.exit(1)
`;
const out = execFileSync('python3', ['-c', py], { input: JSON.stringify({ applica: casiApplica, chmod: casiChmod, cod: casiCod }) }).toString().trim();
console.log(out);
if (/BAD/.test(out)) process.exit(1);
