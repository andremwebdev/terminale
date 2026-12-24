// Costruisce lab/ (il laboratorio con Linux vero). Uso: node build-lab.js [cartella con disco.sqfs, stato.gz, seabios.bin, vgabios.bin]
import { build } from 'esbuild';
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const da = process.argv[2]; const LAB = 'lab/'; mkdirSync(LAB, { recursive: true });
if (da) {
  for (const f of readdirSync(LAB)) if (/\.bin$|wasm$/.test(f)) rmSync(LAB + f);
  const spezza = (file, nome) => { const b = readFileSync(`${da}/${file}`); const P = 20e6; for (let i = 0; i * P < b.length; i++) writeFileSync(`${LAB}${nome}-${i}.bin`, b.subarray(i * P, (i + 1) * P)); };
  spezza('disco.sqfs', 'disco'); spezza('stato.gz', 'stato');
  copyFileSync(`${da}/seabios.bin`, LAB + 'bios.bin'); copyFileSync(`${da}/vgabios.bin`, LAB + 'vga.bin');
}
copyFileSync('node_modules/v86/build/v86.wasm', LAB + 'v86.wasm'); copyFileSync('node_modules/v86/build/libv86.js', LAB + 'v86.js');
const file = readdirSync(LAB).filter((f) => /\.bin$|wasm$/.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((nome) => { const b = readFileSync(LAB + nome); return { nome, byte: b.length, h: createHash('sha256').update(b).digest('hex') }; });
const versione = createHash('sha256').update(file.map((f) => f.h).join()).digest('hex').slice(0, 10);
const js = (await build({ entryPoints: ['src/lab/main.js'], bundle: true, minify: true, format: 'iife', target: ['es2022'], write: false, legalComments: 'none' })).outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('node_modules/@xterm/xterm/css/xterm.css', 'utf8') + readFileSync('src/lab/stile.css', 'utf8');
writeFileSync(LAB + 'index.html', `<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,interactive-widget=resizes-content"><title>Terminale, laboratorio</title>
<meta name="claude:search" content="Laboratorio Linux in italiano: un Linux vero emulato nella pagina, con missioni controllate, una seconda macchina in rete e i pacchetti mostrati livello per livello."><style>${css}</style></head><body><div id="app"></div>
<script>window.__ELENCO__=${JSON.stringify({ versione, file: file.map(({ nome, byte }) => ({ nome, byte })) })}</script><script>${js}</script></body></html>`);
writeFileSync(LAB + 'sw.js', readFileSync('src/lab/sw.js', 'utf8').replace('__VERSIONE__', createHash('sha256').update(js + css).digest('hex').slice(0, 10)));
console.log('lab: versione', versione, (file.reduce((s, f) => s + f.byte, 0) / 1e6).toFixed(1), 'MB');
