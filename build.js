// Build: un solo index.html con JS e CSS dentro (funziona offline, anche aperto con doppio clic).
// Uso: npm install, poi npm run build
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';

const versione = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');

const js = await build({
  entryPoints: ['src/main.js'],
  bundle: true, minify: true, format: 'iife', target: ['es2020'], write: false,
  legalComments: 'none',
});
const codice = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = readFileSync('src/stile.css', 'utf8');

const pagina = `<!doctype html>
<html lang="it">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"/>
<meta name="theme-color" content="#0d1117"/>
<title>Terminale — impara Linux</title>
<link rel="manifest" href="./manifest.webmanifest"/>
<link rel="icon" href="./icon.svg"/>
<link rel="apple-touch-icon" href="./icon.svg"/>
<meta name="apple-mobile-web-app-capable" content="yes"/>
<meta name="mobile-web-app-capable" content="yes"/>
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"/>
<meta name="apple-mobile-web-app-title" content="Terminale"/>
<style>${css}</style>
</head>
<body>
<div id="app"></div>
<script>${codice}</script>
</body>
</html>
`;
writeFileSync('index.html', pagina);

// il service worker cambia nome alla cache a ogni build, così l'app si aggiorna
const sw = readFileSync('src/sw.js', 'utf8').replace('__VERSIONE__', versione);
writeFileSync('sw.js', sw);
console.log(`index.html: ${(pagina.length / 1024).toFixed(0)} KB · cache terminale-${versione}`);
