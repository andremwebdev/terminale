# Terminale — PWA

App di studio offline per Linux, networking, Bash e Python, pensata per il tablet con Termux in schermo diviso.
Segue il piano di studio del progetto Cybersecurity Fundamentals (L1–L8, N1–N8, B1–B4, P1–P5).

## Cosa c'è
- **Oggi**: sessione mista di 8 esercizi, lezione attuale, compito suggerito, un progetto "per quando ti annoi".
- **Corsi**: 25 lezioni con promemoria (teoria sintetica e comandi), previsioni corrette dall'app e compiti da fare in Termux con la soluzione da sbloccare.
- **Palestra**: conversioni generate al momento con livello adattivo (binario/esadecimale, subnetting e CIDR, permessi in ottale, ASCII/base64/ROT13), errori da leggere, tutti i compiti filtrabili, progetti Bash e Python con indizi a scalini.
- **Prontuario**: comandi cercabili, glossario dell'inglese tecnico, schede strumenti, setup di Termux.
- **Tu**: statistiche e backup tra dispositivi (esporta / importa con "Unisci").

I progressi restano solo sul dispositivo (localStorage).

## Struttura
```
src/main.js          router e menu
src/ui/              interfaccia (Preact + htm)
src/data/            contenuti: linux1.js, linux2.js, reti.js, bash.js, python.js, errori.js, progetti.js, glossario.js
src/gen/             generatori di esercizi (numeri, subnet, chmod, codifiche)
src/stile.css        tema
test/                controlli sui generatori e sui contenuti
index.html, sw.js    generati da `npm run build`: sono i file pubblicati
```

## Modificare
```
npm install
npm test          # 30.000 esercizi generati + controllo dei contenuti
npm run build     # rigenera index.html e sw.js
```

## Pubblicare (GitHub Pages)
Settings → Pages → Deploy from a branch → `main`, cartella `/ (root)`.
Sul tablet: apri `https://andremwebdev.github.io/terminale/` e "Aggiungi a schermata Home". Dopo la prima apertura funziona offline; ogni nuova versione arriva la prima volta che la apri con internet.

## Laboratorio (cartella `lab/`)
Un Linux vero (Alpine a 32 bit, 192 MB RAM) emulato nella pagina con v86: missioni controllate sulla macchina, una seconda macchina in rete, pacchetti smontati livello per livello; i Raggi X mostrano anche le pipe (cosa scorre dopo ogni |), i permessi (rwx per utente/gruppo/altri, con la colonna "sei tu") e l'albero dei processi. Download una volta sola (~110 MB), poi offline (IndexedDB).
Strumenti dentro la macchina: bash, python3, nmap (+script), tcpdump, masscan, arp-scan, ngrep, tcpflow, curl, ssh/dropbear, netcat, socat, john (jumbo: zip2john/ssh2john/…), hydra, ffuf, nftables, fail2ban, rsyslog, strace/ltrace/lsof, tmux, vim, nano, jq, sqlite, xxd, hexyl, git, whois, zip/unzip, man.
Campagna Moka Nera (nel menu a tendina delle Missioni): 3 atti su due macchine — entra (recon, bacheca, ssh), scala (sudo→root), difendi (cambia password, togli l'escalation, sistema la bacheca); i controlli di difesa guardano lo stato vero del server. Sfide infinite (scheda Sfide): macchine generate da un seme (codice condivisibile), parti come `studente` e scali fino a root trovando user.txt e root.txt; vettori verificati da un risolutore automatico (password in chiaro, hash deboli+john, sudo -u, sudo-GTFObins, SUID). Nota: gli hash da craccare sono md5 (sha512crypt è troppo lento sulla CPU emulata).
```
immagine/            ricetta del sistema: build.sh gira in un container Alpine i386; john/ è john compilato a 32 bit; salva-stato.mjs avvia la macchina e salva lo stato acceso
src/lab/             vm.js (macchine e cavo), pacchetti.js (raggi X), missioni.js (per lezione + campagna Moka Nera in 3 atti), sfide.js (macchine infinite da bucare), main.js (interfaccia)
build-lab.js         genera lab/; con una cartella come argomento aggiorna anche disco e stato
test/gioca-lab.py    gioca tutte le missioni in Chromium e prova l'offline
```
