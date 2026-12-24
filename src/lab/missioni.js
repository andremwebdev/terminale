// Missioni organizzate per lezione. "prepara" sistema la macchina con dati a caso (eseguito da root
// via l'agente); "controlla" guarda com'è messa davvero la macchina, non si fida della parola.
const caso = (a) => a[Math.floor(Math.random() * a.length)];
const num = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mesc = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const codice = () => 'moka{' + Array.from({ length: 8 }, () => caso('abcdefghjkmnpqrstuvwxyz23456789')).join('') + '}';
const CASA = '/home/studente';
const pari = (r, v) => String(r).trim().toLowerCase() === String(v).toLowerCase();
const q = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

// ───────── la seconda macchina (serve solo alle missioni di rete) ─────────
function datiServer() {
  const host = num(20, 90), porta = num(8000, 8999), bandiera = codice();
  const chi = caso(['marta', 'luca', 'irene', 'davide', 'sara', 'paolo']);
  const gatto = caso(['briciola', 'pallina', 'nebbia', 'zenzero', 'leo']), anni = num(2, 7), nato = 2026 - anni;
  const srv = `10.0.0.${host}`;
  const N = chi[0].toUpperCase() + chi.slice(1), G = gatto[0].toUpperCase() + gatto.slice(1);
  const banner = caso(['Moka Nera', 'Ferrario Impianti', 'Verde Curato', 'Color Arredo']);
  return {
    ip: srv, porta, chi, gatto, nato, anni, bandiera, banner, N, G,
    prepara: [
      `hostname magazzino; ip link set eth0 down; ip link set eth0 address 02:00:00:00:00:${host.toString(16).padStart(2, '0')}; ip link set eth0 up; ip addr add ${srv}/24 dev eth0`,
      `adduser -D -s /bin/bash ${chi}; echo ${q(chi + ':' + gatto + nato)} | chpasswd 2>/dev/null; echo ${q(bandiera)} > /home/${chi}/segreto.txt; chown ${chi} /home/${chi}/segreto.txt; chmod 600 /home/${chi}/segreto.txt; echo '. /etc/profile' > /home/${chi}/.bashrc`,
      `mkdir -p /srv/w; cat > /srv/w/index.html <<X\n<html><body>\n<h1>${banner} - bacheca interna</h1>\n<p>IT: basta password a caso sui foglietti! Fatene una che vi ricordate.</p>\n<p>${N} (magazzino): fatto! Nome del gatto, tutto minuscolo, piu' il suo anno di nascita. Cosi' non la dimentico :)</p>\n<p>Giulia (bar): auguri a ${G}, il gatto di ${N}, che nel 2026 fa ${anni} anni!</p>\n<p>IT: per entrare nel server si usa ssh, il nome utente e' il vostro nome.</p>\n</body></html>\nX`,
      `busybox-extras httpd -p ${porta} -h /srv/w; dropbear -R`,
    ],
  };
}

// ───────── una libreria di missioni, raggruppate per lezione ─────────
// Ogni voce: builder(d) -> missione, dove d = dati casuali (comuni + server).
// id stabile (per i progressi), lez, titolo, testo, risposta?, indizi[], prepara?(stringa shell root),
// controlla(macchina, risposta) -> true | messaggio, fine?, rete? (serve la 2ª macchina).

function datiComuni() {
  return {
    cart: caso(['indagine', 'cantiere', 'archivio', 'bozze', 'lavoro']),
    file: caso(['note', 'piano', 'diario', 'appunti']) + '.txt',
    parola: caso(['cominciamo', 'pronto', 'presente', 'eccomi']),
    script: caso(['saluta', 'avvia', 'backup']) + '.sh',
    dir: caso(['fatture', 'foto', 'turni', 'ordini']),
    quale: num(1, 12),
    nascosto: codice(), flag: codice(),
    byteN: num(100, 400),
    frase: caso(['il cliente ha pagato', 'consegna rimandata', 'ordine confermato', 'riunione lunedi']),
    proc: caso(['aggiorna', 'veglia', 'ronda', 'sentinella']),
    vara: caso(['PROGETTO', 'CLIENTE', 'TURNO']), varb: caso(['moka', 'verde', 'nord']),
    // dati per le missioni sugli strumenti
    pwcrack: caso(['tramonto', 'girasole', 'montagna', 'bottiglia', 'quaderno', 'arancione']),
    nweb: num(8300, 8899), webdir: caso(['admin', 'backup', 'privato', 'interno', 'gestione']), webflag: codice(),
    dbflag: codice(), dbuser: caso(['rossi', 'bianchi', 'ferrari', 'conti']),
    sniffsecret: codice(), sniffport: num(8100, 8299),
    ncport: num(9000, 9199), ncflag: codice(),
    strkey: codice(), strdir: caso(['svc', 'app', 'core']),
    lsofport: num(7000, 7199), lsofname: caso(['guardia', 'demone', 'vedetta', 'ascolto']),
    gitflag: codice(),
    logip: '203.0.113.' + num(2, 250), logn: num(7, 24),
    hyuser: caso(['operatore', 'tecnico', 'ospite', 'cassa']), hypw: caso(['cantiere', 'ombrello', 'salmone', 'pennello', 'girandola']),
    digsecret: codice(), digname: caso(['azienda.local', 'intranet.local', 'server.local', 'vpn.local']),
    jqflag: codice(), jquser: caso(['rossi', 'bianchi', 'verdi', 'neri']),
    osslpass: caso(['tramonto', 'bottiglia', 'quaderno', 'montagna', 'girasole']), osslflag: codice(),
    permfile: caso(['credenziali', 'backup-db', 'chiavi-api', 'config-admin']) + '.conf', permsecret: codice(),
    rogueuser: caso(['demo', 'temp', 'prova', 'vecchio']),
  };
}
// resolver DNS minimo (legge il segreto da /root/dns_secret), per la missione dig — offline
const DNS_PY_B64 = 'aW1wb3J0IHNvY2tldCxzdHJ1Y3QKc2VjPW9wZW4oIi9yb290L2Ruc19zZWNyZXQiLCJyYiIpLnJlYWQoKS5zdHJpcCgpCnM9c29ja2V0LnNvY2tldChzb2NrZXQuQUZfSU5FVCxzb2NrZXQuU09DS19ER1JBTSkKcy5iaW5kKCgiMTI3LjAuMC4xIiw1MzUzKSkKd2hpbGUgVHJ1ZToKICAgIHRyeToKICAgICAgICBkYXRhLGFkZHI9cy5yZWN2ZnJvbSg1MTIpCiAgICAgICAgdGlkPWRhdGFbOjJdCiAgICAgICAgaT0xMgogICAgICAgIHdoaWxlIGRhdGFbaV0hPTA6IGkrPTErZGF0YVtpXQogICAgICAgIHE9ZGF0YVsxMjppKzErNF0KICAgICAgICByZD1iIlx4YzBceDBjXHgwMFx4MTBceDAwXHgwMVx4MDBceDAwXHgwMFx4M2MiK3N0cnVjdC5wYWNrKCI+SCIsbGVuKHNlYykrMSkrYnl0ZXMoW2xlbihzZWMpXSkrc2VjCiAgICAgICAgYW5zPXRpZCtiIlx4ODFceDgwXHgwMFx4MDFceDAwXHgwMVx4MDBceDAwXHgwMFx4MDAiK3ErcmQKICAgICAgICBzLnNlbmR0byhhbnMsYWRkcikKICAgIGV4Y2VwdCBFeGNlcHRpb246CiAgICAgICAgcGFzcwo=';

const CORSI = [
  { lez: 'L2', nome: 'File e cartelle', missioni: [
    { id: 'cartella', titolo: 'Prendi le misure', testo: (d) => `Nella tua home crea una cartella \`${d.cart}\` e dentro un file \`${d.file}\` che contiene la parola \`${d.parola}\`.`,
      indizi: (d) => ['`mkdir` crea una cartella, `echo` stampa del testo.', 'Il segno `>` mette quello che un comando stampa dentro un file.', `\`mkdir ${d.cart}\`, poi \`echo ${d.parola} > ${d.cart}/${d.file}\``],
      controlla: async (m, _, d) => { const r = await m.esegui(`cd ${CASA}; [ -d ${d.cart} ] && echo D; [ -f ${d.cart}/${d.file} ] && echo F; cat ${d.cart}/${d.file} 2>/dev/null`);
        return !r.includes('D') ? `La cartella ${d.cart} non c'è ancora.` : !/^F$/m.test(r) ? `La cartella c'è, ma dentro manca ${d.file}.` : !r.includes(d.parola) ? `Il file c'è, ma non contiene "${d.parola}".` : true; } },
    { id: 'sposta', titolo: 'Fai ordine', testo: (d) => `Nella home c'è \`appunti.txt\`. Crea una cartella \`vecchi\` e sposta il file lì dentro, rinominandolo \`${d.file}\`.`,
      prepara: (d) => `cd ${CASA}; echo 'roba vecchia' > appunti.txt; rm -rf vecchi; chown studente:studente appunti.txt`,
      indizi: (d) => ['`mkdir vecchi` crea la cartella.', '`mv` sposta **e** rinomina in un colpo solo.', `\`mkdir vecchi\`, poi \`mv appunti.txt vecchi/${d.file}\``],
      controlla: async (m, _, d) => { const r = await m.esegui(`cd ${CASA}; [ -f appunti.txt ] && echo RESTA; [ -f vecchi/${d.file} ] && echo OK`);
        return r.includes('RESTA') ? 'appunti.txt è ancora al suo posto: va spostato, non copiato.' : !r.includes('OK') ? `Non trovo ancora vecchi/${d.file}.` : true; } },
    { id: 'punto', titolo: 'Niente si nasconde', testo: () => 'Nella home c\'è un file nascosto (il nome inizia con un punto). Trovalo, leggilo e incolla qui la parola che contiene.', risposta: 'una parola',
      prepara: (d) => `cd ${CASA}; echo ${q(d.parola)} > .${caso(['segreto', 'nota', 'chiave'])}; chown studente:studente .* 2>/dev/null`,
      indizi: () => ['`ls` normale non mostra i nascosti.', '`ls -a` mostra anche i file che iniziano con il punto.', '`cat .nomedelfile` per leggerlo.'],
      controlla: async (m, r, d) => pari(r, d.parola) || 'Non è quella. Usa `ls -a`, poi `cat` sul file col punto davanti.' },
  ] },

  { lez: 'L3', nome: 'Trovare e leggere file', missioni: [
    { id: 'nascosto', titolo: 'Ago nel pagliaio', testo: (d) => `In \`${d.dir}/\` ci sono 12 cartelle piene di file. In uno solo c'è un codice che inizia con \`moka{\`. Trovalo e incollalo qui.`, risposta: 'moka{…}',
      indizi: (d) => ['Aprirli a uno a uno è da pazzi: `grep` cerca del testo dentro i file.', 'Con `-r` grep entra anche nelle sottocartelle.', `\`grep -r "moka{" ${d.dir}\``],
      prepara: (d) => `cd ${CASA}; rm -rf ${d.dir}; for i in 1 2 3 4 5 6 7 8 9 10 11 12; do mkdir -p ${d.dir}/$i; for j in a b c d; do echo "riga $i$j niente qui" > ${d.dir}/$i/$j.txt; done; done; echo ${q(d.nascosto)} > ${d.dir}/${d.quale}/.appunti; chown -R studente:studente ${d.dir}`,
      controlla: async (m, r, d) => pari(r, d.nascosto) || 'Non è questo. Il codice va incollato intero, da moka{ a }.' },
    { id: 'conta', titolo: 'Quanti utenti?', testo: () => 'Quante righe ha il file `/etc/passwd`? (ogni riga è un utente del sistema)', risposta: 'un numero',
      indizi: () => ['`cat /etc/passwd` lo stampa, ma contarle a occhio è lento.', '`wc` conta: righe, parole, caratteri.', '`wc -l /etc/passwd` conta le righe.'],
      controlla: async (m, r, d) => { const n = (await m.esegui('wc -l < /etc/passwd')).trim(); return pari(r, n) || `Non torna. La risposta è il numero che dà \`wc -l /etc/passwd\` (${/^\d+$/.test(r.trim()) ? 'hai scritto ' + r.trim() : 'scrivi solo il numero'}).`; } },
    { id: 'find-size', titolo: 'Il file giusto', testo: (d) => `In \`${d.dir}\` ci sono tanti file quasi uguali. Uno solo è grande esattamente \`${d.byteN}\` byte e contiene un codice. Trovalo e incolla il codice.`, risposta: 'moka{…}',
      prepara: (d) => `cd ${CASA}; rm -rf ${d.dir}; mkdir -p ${d.dir}; for i in $(seq 1 20); do head -c $((80+RANDOM%300)) /dev/zero | tr '\\0' 'x' > ${d.dir}/f$i.dat; done; printf '%s' ${q(d.nascosto)} > ${d.dir}/f_giusto.dat; truncate -s ${d.byteN} ${d.dir}/f_giusto.dat; printf '%s' ${q(d.nascosto)} > ${d.dir}/f_giusto.dat; S=$(wc -c < ${d.dir}/f_giusto.dat); head -c $((${d.byteN}-S)) /dev/zero | tr '\\0' ' ' >> ${d.dir}/f_giusto.dat; chown -R studente:studente ${d.dir}`,
      indizi: (d) => ['`find` cerca per tante condizioni, non solo per nome.', `\`-size ${d.byteN}c\` = esattamente ${d.byteN} byte (la \`c\` sta per "caratteri", cioè byte).`, `\`find ${d.dir} -size ${d.byteN}c\`, poi \`cat\` sul file trovato.`],
      controlla: async (m, r, d) => pari(r, d.nascosto) || 'Non è quello. `find … -size Nc` trova il file; poi leggilo con cat.' },
  ] },

  { lez: 'L4', nome: 'Flussi e pipe', missioni: [
    { id: 'top-utente', titolo: 'Chi ha fatto più accessi?', testo: () => 'Il file `accessi.log` nella home elenca gli accessi, un nome per riga. Quale nome compare più volte?', risposta: 'un nome',
      prepara: (d) => { const nomi = ['marta', 'luca', 'irene', 'davide']; const vinc = caso(nomi); let righe = []; for (const n of nomi) for (let i = 0; i < (n === vinc ? num(6, 9) : num(1, 4)); i++) righe.push(n); righe = mesc(righe);
        return `printf '%s\\n' ${righe.map(q).join(' ')} > ${CASA}/accessi.log; chown studente:studente ${CASA}/accessi.log; echo ${q(vinc)} > /tmp/.vinc`; },
      indizi: () => ['`sort` mette in fila le righe uguali, `uniq -c` le conta.', 'Poi `sort -n` ordina per numero.', '`sort accessi.log | uniq -c | sort -n` — il più grande è in fondo.'],
      controlla: async (m, r, d) => { const v = (await m.esegui('cat /tmp/.vinc')).trim(); return pari(r, v) || 'Non è lui. Prova `sort accessi.log | uniq -c | sort -n` e guarda l\'ultima riga.'; } },
    { id: 'estrai', titolo: 'Solo i nomi', testo: () => 'In `/etc/passwd` ogni riga ha i campi separati da `:`. Quanti utenti hanno la shell `/bin/bash`? (ultimo campo)', risposta: 'un numero',
      indizi: () => ['`grep /bin/bash /etc/passwd` tiene solo le righe giuste.', 'Poi `wc -l` le conta.', '`grep -c` conta direttamente: `grep -c /bin/bash /etc/passwd`.'],
      controlla: async (m, r, d) => { const n = (await m.esegui('grep -c /bin/bash /etc/passwd')).trim(); return pari(r, n) || `Non torna: la risposta è ${n}. Usa \`grep -c /bin/bash /etc/passwd\`.`; } },
  ] },

  { lez: 'L5', nome: 'Codifiche', missioni: [
    { id: 'base64', titolo: 'Decodifica', testo: () => 'Il file `messaggio.b64` nella home è scritto in base64. Decodificalo e incolla il codice che contiene.', risposta: 'moka{…}',
      prepara: (d) => `printf '%s' ${q(d.nascosto)} | base64 > ${CASA}/messaggio.b64; chown studente:studente ${CASA}/messaggio.b64`,
      indizi: () => ['base64 è una **codifica**, non una cifratura: si inverte senza chiave.', '`base64 -d` decodifica.', '`base64 -d messaggio.b64`'],
      controlla: async (m, r, d) => pari(r, d.nascosto) || 'Non è quello. `base64 -d messaggio.b64`.' },
    { id: 'catena', titolo: 'Doppio strato', testo: () => 'Il file `doppio.txt` è stato codificato in base64 **due volte**. Riportalo in chiaro e incolla il codice.', risposta: 'moka{…}',
      prepara: (d) => `printf '%s' ${q(d.nascosto)} | base64 | base64 > ${CASA}/doppio.txt; chown studente:studente ${CASA}/doppio.txt`,
      indizi: () => ['Decodifica una volta: esce ancora base64.', 'Puoi incatenare con la pipe: il risultato del primo entra nel secondo.', '`base64 -d doppio.txt | base64 -d`'],
      controlla: async (m, r, d) => pari(r, d.nascosto) || 'Non ancora. Due passaggi: `base64 -d doppio.txt | base64 -d`.' },
  ] },

  { lez: 'L6', nome: 'Utenti e permessi', missioni: [
    { id: 'permessi', titolo: 'Solo tu', testo: (d) => `Nella home c'è \`${d.script}\`, ma non parte. Rendilo eseguibile per te e fai in modo che nessun altro possa leggerlo, modificarlo o eseguirlo.`,
      prepara: (d) => `printf '#!/bin/sh\\necho "Funziono! Mi ha lanciato $(whoami)"\\n' > ${CASA}/${d.script}; chown studente:studente ${CASA}/${d.script}; chmod 644 ${CASA}/${d.script}`,
      indizi: () => ['`ls -l` mostra i permessi: tre terne, tu / gruppo / altri.', 'In ottale: r=4, w=2, x=1. Gli altri a 0.', '`chmod 700 nomefile`'],
      controlla: async (m, _, d) => { const r = (await m.esegui(`stat -c %a ${CASA}/${d.script} 2>&1`)).trim(); const [t, g, a] = r.slice(-3);
        return !/^\d+$/.test(r) ? `Non trovo più ${d.script}: ripristina la macchina per riaverlo.` : !(t & 1) ? `Permessi ora: ${r}. Tu non puoi ancora eseguirlo (manca la x).` : !(t & 4) ? `Permessi ora: ${r}. Per lanciarlo devi anche poterlo leggere.` : g + a !== '00' ? `Permessi ora: ${r}. Le ultime due cifre (gruppo e altri) devono essere 0.` : true; } },
    { id: 'sudo-leggi', titolo: 'Il file di root', testo: () => 'Il file `/root/nota.txt` è di root e tu non puoi leggerlo normalmente. Ma hai i permessi di sudo: leggilo e incolla il codice.', risposta: 'moka{…}',
      prepara: (d) => `echo ${q(d.flag)} > /root/nota.txt; chmod 600 /root/nota.txt`,
      indizi: () => ['Provando `cat /root/nota.txt` da utente: "Permission denied".', '`sudo` esegue un comando come root.', '`sudo cat /root/nota.txt`'],
      controlla: async (m, r, d) => pari(r, d.flag) || 'Non è quello. `sudo cat /root/nota.txt`.' },
  ] },

  { lez: 'L7', nome: 'Processi', missioni: [
    { id: 'kill', titolo: 'Processo impazzito', testo: (d) => `Un processo di nome \`${d.proc}\` gira in sottofondo e consuma tempo. Trovalo e terminalo.`,
      prepara: (d) => `pkill -f ${d.proc} 2>/dev/null; cp /bin/sleep /tmp/${d.proc} 2>/dev/null; chmod +x /tmp/${d.proc}; setsid /tmp/${d.proc} 99999 >/dev/null 2>&1 &`,
      indizi: (d) => ['`ps aux` elenca tutti i processi; `grep` filtra.', `\`ps aux | grep ${d.proc}\` ti dà il PID (seconda colonna).`, `\`pkill ${d.proc}\` lo chiude per nome, oppure \`kill <PID>\`.`],
      controlla: async (m, _, d) => { const r = (await m.esegui(`pgrep -f /tmp/${d.proc} | wc -l`)).trim(); return r === '0' ? true : `${d.proc} è ancora vivo. \`pkill ${d.proc}\` oppure \`kill\` sul suo PID.`; } },
    { id: 'conta-proc', titolo: 'Quanti ne girano?', testo: () => 'Quanti processi stanno girando adesso in tutto? (contali, non a occhio)', risposta: 'un numero',
      indizi: () => ['`ps aux` li elenca tutti, con una riga di intestazione in cima.', '`wc -l` conta le righe.', '`ps aux | wc -l` — ricorda che una riga è l\'intestazione.'],
      controlla: async (m, r, d) => { const n = parseInt((await m.esegui('ps aux | wc -l')).trim(), 10); const giusto = n - 1;
        return (pari(r, n) || pari(r, giusto)) ? true : `Non torna. \`ps aux | wc -l\` dà ${n}, ma una riga è l'intestazione: quindi ${giusto} processi.`; } },
  ] },

  { lez: 'L8', nome: 'Ambiente e PATH', missioni: [
    { id: 'which', titolo: 'Dove sta il comando?', testo: () => 'Quando scrivi `nmap`, la shell trova il programma da qualche parte nel PATH. In quale percorso completo si trova?', risposta: '/…/nmap',
      indizi: () => ['`which` dice dove sta un comando.', 'La shell cerca nelle cartelle elencate in `$PATH`.', '`which nmap`'],
      controlla: async (m, r, d) => { const p = (await m.esegui('which nmap')).trim(); return pari(r, p) || `Non è quello: è ${p}. Usalo con \`which nmap\`.`; } },
    { id: 'env', titolo: 'Una variabile tua', testo: (d) => `Imposta una variabile d'ambiente chiamata \`${d.vara}\` con valore \`${d.varb}\`, poi crea nella home un file \`prova.txt\` che contiene quel valore **leggendolo dalla variabile**.`,
      prepara: () => `rm -f ${CASA}/prova.txt`,
      indizi: (d) => ['`export NOME=valore` crea la variabile (niente spazi attorno a `=`).', 'La rileggi con `$NOME`, meglio tra virgolette.', `\`export ${d.vara}=${d.varb}\`, poi \`echo "$${d.vara}" > prova.txt\``],
      controlla: async (m, _, d) => { const r = (await m.esegui(`cat ${CASA}/prova.txt 2>/dev/null`)).trim(); return r === d.varb ? true : r ? `prova.txt contiene "${r}", non "${d.varb}". Hai letto la variabile con $?` : `Non trovo ancora prova.txt con il valore giusto.`; } },
  ] },

  { lez: 'N4', nome: 'Rete locale e ping', rete: true, missioni: [
    { id: 'host', rete: true, titolo: 'C\'è qualcuno?', testo: () => 'Sei in rete: tu sei `10.0.0.10`, la rete è `10.0.0.0/24`. Da qualche parte c\'è un\'altra macchina accesa. Qual è il suo IP?', risposta: '10.0.0.…',
      indizi: () => ['`nmap` sa chiedere a tutta una rete chi è acceso.', '`-sn` cerca solo chi c\'è; con `sudo` usa ARP (guardalo nei Raggi X).', '`sudo nmap -sn 10.0.0.0/24` (ci mette qualche secondo)'],
      controlla: async (m, r, d) => pari(r, d.ip) || (pari(r, '10.0.0.10') ? 'Quello sei tu!' : 'Non è lui. Cerca "Host is up" nel risultato di nmap.') },
    { id: 'ttl', rete: true, titolo: 'Quanti salti?', testo: (d) => `Fai un ping alla macchina \`${d.ip}\`. Nel risultato c'è il TTL: quanto vale?`, risposta: 'un numero',
      indizi: (d) => ['`ping -c 3 IP` manda qualche pacchetto e stampa le risposte.', 'In ogni riga di risposta c\'è `ttl=…`.', `\`ping -c 3 ${d.ip}\` — leggi il numero dopo ttl=.`],
      controlla: async (m, r, d) => { const o = await m.esegui(`ping -c 2 ${d.ip} 2>&1`); const mt = o.match(/ttl=(\d+)/i); return mt && pari(r, mt[1]) ? true : `Non torna${mt ? ` (è ${mt[1]})` : ''}. Leggi \`ttl=\` nelle righe di risposta del ping.`; } },
  ] },

  { lez: 'N5', nome: 'Porte, TCP e nc', rete: true, missioni: [
    { id: 'porta', rete: true, titolo: 'Porte aperte', testo: (d) => `Sulla macchina \`${d.ip}\` gira un sito interno, su una porta tra 8000 e 8999. Quale?`, risposta: 'numero di porta',
      indizi: (d) => ['`nmap` sulla singola macchina.', '`-p` sceglie le porte, anche un intervallo: `-p 8000-8999`.', `\`nmap -p 8000-8999 ${d.ip}\``],
      controlla: async (m, r, d) => pari(r, d.porta) || (pari(r, 22) ? 'La 22 è SSH: tienila a mente, ma il sito è altrove.' : 'Non è questa. Cerca la riga con "open".') },
    { id: 'banner', rete: true, titolo: 'Chi risponde?', testo: (d) => `Collegati con \`nc\` (netcat) alla porta 22 di \`${d.ip}\` e guarda la riga che il server manda appena ti connetti (il "banner"). Che programma è? (la prima parola)`, risposta: 'una parola',
      indizi: (d) => ['`nc IP porta` apre una connessione grezza.', 'Appena connesso, il server SSH si presenta con una riga tipo `SSH-2.0-…`.', `\`nc ${d.ip} 22\` — poi premi Ctrl+C.`],
      controlla: async (m, r, d) => pari(r, 'ssh') || pari(r, 'ssh-2.0') || (/dropbear|openssh/i.test(r)) ? true : 'Il banner inizia con "SSH". Prova `nc ' + d.ip + ' 22`.' },
  ] },

  { lez: 'N6', nome: 'HTTP, DNS, curl', rete: true, missioni: [
    { id: 'http', rete: true, titolo: 'Leggi la pagina', testo: (d) => `Sulla macchina \`${d.ip}\`, porta \`${d.porta}\`, c'è una pagina web. Leggila con \`curl\` e dimmi il nome dell'azienda nel titolo (dentro \`<h1>\`).`, risposta: 'il nome',
      indizi: (d) => ['`curl` scarica una pagina e la stampa.', `L'indirizzo è \`${d.ip}:${d.porta}\`.`, `\`curl ${d.ip}:${d.porta}\` — il nome è nell'\`<h1>\`, prima del trattino.`],
      controlla: async (m, r, d) => pari(r, d.banner) || (r.toLowerCase().includes(d.banner.toLowerCase().split(' ')[0]) ? true : `Non è quello. Leggi l'\`<h1>\` con \`curl ${d.ip}:${d.porta}\`.`) },
    { id: 'persone', rete: true, titolo: 'L\'anello debole', testo: (d) => `Leggi bene la bacheca (\`curl ${d.ip}:${d.porta}\`) e prova a entrare nel server con \`ssh\`. Il codice è in \`segreto.txt\`, nella home della persona giusta.`, risposta: 'moka{…}',
      indizi: () => ['Sulla bacheca qualcuno ha scritto troppo su come ha scelto la password.', 'Nome del gatto minuscolo + anno di nascita (2026 meno l\'età).', 'Entra con `ssh nome@IP`. La prima volta rispondi `yes`; mentre scrivi la password non si vede niente, è normale.'],
      controlla: async (m, r, d) => pari(r, d.bandiera) || 'Non è quello. Dentro: `ls`, poi `cat segreto.txt`.',
      fine: 'Nessun trucco tecnico: due messaggi innocui, messi insieme, hanno regalato la password. Questa è la base del social engineering.' },
  ] },

  { lez: 'N8', nome: 'Scansione con nmap', rete: true, missioni: [
    { id: 'versione', rete: true, titolo: 'Che servizio gira?', testo: (d) => `Fai dire a \`nmap\` quale programma (e versione) risponde sulla porta 22 di \`${d.ip}\`. Qual è il nome del programma?`, risposta: 'il nome',
      indizi: (d) => ['`-sV` chiede a nmap di indovinare il servizio e la versione.', `\`nmap -sV -p 22 ${d.ip}\``, 'Nella colonna VERSION leggi il nome (es. dropbear o OpenSSH).'],
      controlla: async (m, r, d) => (/dropbear|ssh|openssh/i.test(r)) ? true : 'Guarda la colonna SERVICE/VERSION di `nmap -sV -p 22 ' + d.ip + '`.' },
  ] },

  { lez: 'B1', nome: 'Il primo script', missioni: [
    { id: 'script', titolo: 'Ciao, script', testo: () => 'Scrivi nella home uno script `ciao.sh` che, quando lo lanci, stampa esattamente `Ciao dal mio script`. Rendilo eseguibile.',
      prepara: () => `rm -f ${CASA}/ciao.sh`,
      indizi: () => ['Prima riga: lo shebang `#!/bin/sh`. Poi `echo "..."`.', '`chmod +x ciao.sh` lo rende eseguibile.', 'Scrivilo con `nano ciao.sh`, poi `chmod +x ciao.sh` e provalo con `./ciao.sh`.'],
      controlla: async (m, _, d) => { const r = (await m.esegui(`cd ${CASA}; [ -x ciao.sh ] && sh ./ciao.sh 2>&1`)).trim();
        return !r ? 'Non trovo ancora ciao.sh eseguibile (`chmod +x`).' : r.includes('Ciao dal mio script') ? true : `Lo script stampa "${r.slice(0, 40)}", non "Ciao dal mio script".`; } },
    { id: 'arg', titolo: 'Con un argomento', testo: () => 'Scrivi `saluta.sh` che riceve un nome come argomento e stampa `Ciao <nome>`. Esempio: `./saluta.sh Andrea` → `Ciao Andrea`.',
      prepara: () => `rm -f ${CASA}/saluta.sh`,
      indizi: () => ['Il primo argomento è `$1`.', '`echo "Ciao $1"`.', '`#!/bin/sh` + `echo "Ciao $1"`, poi `chmod +x`.'],
      controlla: async (m, _, d) => { const r = (await m.esegui(`cd ${CASA}; [ -x saluta.sh ] && sh ./saluta.sh Pippo 2>&1`)).trim();
        return !r ? 'Non trovo ancora saluta.sh eseguibile.' : r === 'Ciao Pippo' ? true : `Con argomento "Pippo" stampa "${r.slice(0, 40)}", dovrebbe stampare "Ciao Pippo". Usa $1.`; } },
  ] },

  { lez: 'B2', nome: 'Decisioni', missioni: [
    { id: 'if-file', titolo: 'C\'è o non c\'è?', testo: () => 'Scrivi `controlla.sh` che stampa `trovato` se esiste un file `dati.txt` nella cartella da cui lo lanci, altrimenti `manca`.',
      prepara: () => `rm -f ${CASA}/controlla.sh ${CASA}/dati.txt`,
      indizi: () => ['`if [ -f dati.txt ]; then … else … fi`. Gli spazi dentro `[ ]` sono obbligatori.', '`-f` è vero se il file esiste ed è un file normale.', '`if [ -f dati.txt ]; then echo trovato; else echo manca; fi`'],
      controlla: async (m, _, d) => { const senza = (await m.esegui(`cd ${CASA}; rm -f dati.txt; [ -x controlla.sh ] && sh ./controlla.sh 2>&1`)).trim();
        const con = (await m.esegui(`cd ${CASA}; echo x > dati.txt; sh ./controlla.sh 2>&1; rm -f dati.txt`)).trim();
        if (!senza && !con) return 'Non trovo ancora controlla.sh eseguibile.';
        return (/trovato/.test(con) && /manca/.test(senza)) ? true : `Senza il file stampa "${senza}", con il file "${con}". Devono essere "manca" e "trovato".`; } },
  ] },

  { lez: 'P', nome: 'Python: primi script', missioni: [
    { id: 'py-ciao', titolo: 'Ciao dal Python', testo: () => 'Scrivi nella home `ciao.py` che, lanciato con `python3 ciao.py`, stampa esattamente `ciao dal python`.',
      prepara: () => `rm -f ${CASA}/ciao.py`,
      indizi: () => ['In Python si stampa con `print("...")`.', 'Scrivilo con `nano ciao.py`.', '`print("ciao dal python")`, poi `python3 ciao.py`.'],
      controlla: async (m) => { const r = (await m.esegui(`cd ${CASA}; [ -f ciao.py ] && python3 ciao.py 2>&1`)).trim();
        return !r ? 'Non trovo ancora ciao.py.' : r.includes('ciao dal python') ? true : `Stampa "${r.slice(0, 40)}", deve stampare esattamente "ciao dal python".`; } },
    { id: 'py-righe', titolo: 'Conta con Python', testo: () => 'Scrivi `righe.py` che apre `/etc/passwd`, lo legge e stampa **quante righe** ha (solo il numero).',
      prepara: () => `rm -f ${CASA}/righe.py`,
      indizi: () => ['`open("/etc/passwd")` apre il file; `.readlines()` ti dà la lista delle righe.', '`len(...)` conta gli elementi di una lista.', '`print(len(open("/etc/passwd").readlines()))`'],
      controlla: async (m) => { const n = (await m.esegui('wc -l < /etc/passwd')).trim(); const r = (await m.esegui(`cd ${CASA}; [ -f righe.py ] && python3 righe.py 2>&1`)).trim();
        return !r ? 'Non trovo ancora righe.py.' : r === n ? true : `Stampa "${r.slice(0, 30)}", ma le righe sono ${n}.`; } },
    { id: 'py-nome', titolo: 'Argomenti', testo: () => 'Scrivi `saluta.py` che prende un nome come argomento e stampa `Ciao <nome>`. Esempio: `python3 saluta.py Andrea` → `Ciao Andrea`.',
      prepara: () => `rm -f ${CASA}/saluta.py`,
      indizi: () => ['Gli argomenti stanno in `sys.argv`: `import sys` e poi `sys.argv[1]` è il primo.', 'Unisci con una f-string: `f"Ciao {sys.argv[1]}"`.', '`import sys` + `print(f"Ciao {sys.argv[1]}")`'],
      controlla: async (m) => { const r = (await m.esegui(`cd ${CASA}; [ -f saluta.py ] && python3 saluta.py Pippo 2>&1`)).trim();
        return !r ? 'Non trovo ancora saluta.py.' : r === 'Ciao Pippo' ? true : `Con argomento "Pippo" stampa "${r.slice(0, 40)}", dovrebbe stampare "Ciao Pippo".`; } },
  ] },

  { lez: 'off', nome: 'Strumenti offensivi', missioni: [
    { id: 'off-john', titolo: 'Craccare un hash', testo: () => 'Nella home c\'è `hash.txt` (un hash md5 di una password) e `dizionario.txt` (una lista di parole). Usa **john** per trovare la password e incollala.', risposta: 'la password',
      prepara: (d) => `cd ${CASA}; echo "vittima:$(openssl passwd -1 -salt ab12cd ${d.pwcrack})" > hash.txt; printf 'estate\\n${d.pwcrack}\\ninverno\\ncane\\ncasa123\\n' > dizionario.txt; chown studente:studente hash.txt dizionario.txt`,
      indizi: () => ['john prova le parole del dizionario e le confronta con l\'hash.', '`john --format=md5crypt --wordlist=dizionario.txt hash.txt`', 'Poi `john --show --format=md5crypt hash.txt` per rivederla.'],
      controlla: async (m, r, d) => pari(r, d.pwcrack) || 'Non è quella. `john --format=md5crypt --wordlist=parole.txt hash.txt`, poi `--show`.' },
    { id: 'off-hydra', titolo: 'Forzare un login', testo: (d) => `Sulla macchina gira ssh. L'utente \`${d.hyuser}\` ha una password debole che sta in \`parole.txt\`. Usa **hydra** per trovarla.`, risposta: 'la password',
      prepara: (d) => `adduser -D ${d.hyuser} 2>/dev/null; echo "${d.hyuser}:${d.hypw}" | chpasswd 2>/dev/null; dropbear -R 2>/dev/null; printf 'pippo\\n${d.hypw}\\npluto\\nadmin\\n1234\\n' > ${CASA}/parole.txt; chown studente:studente ${CASA}/parole.txt; true`,
      indizi: (d) => ['hydra prova ogni password del file contro il login ssh.', `\`hydra -l ${d.hyuser} -P parole.txt ssh://127.0.0.1\``, 'Quando la trova la scrive accanto a "password:".'],
      controlla: async (m, r, d) => pari(r, d.hypw) || 'Non è quella. `hydra -l ' + d.hyuser + ' -P parole.txt ssh://127.0.0.1`.' },
    { id: 'off-ffuf', titolo: 'Pagine nascoste', testo: (d) => `C'è un sito interno su \`127.0.0.1:${d.nweb}\`. Una cartella non è linkata da nessuna parte. Usa **ffuf** con \`dirs.txt\` per scoprirla, poi leggi \`flag.txt\` dentro.`, risposta: 'moka{…}',
      prepara: (d) => `mkdir -p /srv/f/${d.webdir}; echo '<h1>Intranet Moka</h1>' > /srv/f/index.html; echo ${q(d.webflag)} > /srv/f/${d.webdir}/flag.txt; (pkill -f "httpd -p ${d.nweb}" 2>/dev/null; busybox-extras httpd -p ${d.nweb} -h /srv/f); printf 'home\\nlogin\\n${d.webdir}\\nimmagini\\ncss\\nassets\\n' > ${CASA}/dirs.txt; chown studente:studente ${CASA}/dirs.txt; true`,
      indizi: (d) => ['ffuf prova ogni parola come se fosse una cartella del sito.', `\`ffuf -w dirs.txt -u http://127.0.0.1:${d.nweb}/FUZZ\` — guarda quella che risponde (status 200/301).`, `Trovata la cartella, leggi il codice: \`curl http://127.0.0.1:${d.nweb}/<cartella>/flag.txt\``],
      controlla: async (m, r, d) => pari(r, d.webflag) || 'Non è quello. Trova la cartella con ffuf, poi `curl .../flag.txt`.' },
    { id: 'off-nc', titolo: 'Chi risponde?', testo: (d) => `Sulla porta \`${d.ncport}\` di \`127.0.0.1\` c'è un servizio che, appena ti colleghi, ti manda un messaggio. Leggilo con \`nc\` e incolla il codice.`, risposta: 'moka{…}',
      prepara: (d) => `pkill -f "TCP-LISTEN:${d.ncport}" 2>/dev/null; setsid socat TCP-LISTEN:${d.ncport},fork,reuseaddr SYSTEM:"echo ${d.ncflag}" >/dev/null 2>&1 & true`,
      indizi: (d) => ['`nc` (netcat) apre una connessione grezza a un indirizzo e porta.', `\`nc 127.0.0.1 ${d.ncport}\``, 'Il codice arriva da solo appena ti colleghi.'],
      controlla: async (m, r, d) => pari(r, d.ncflag) || 'Non è quello. `nc 127.0.0.1 ' + d.ncport + '`.' },
    { id: 'off-dig', titolo: 'Interroga il DNS', testo: (d) => `In rete locale c'è un piccolo server DNS su \`127.0.0.1\` (porta \`5353\`). Il nome \`${d.digname}\` nasconde un codice in un record **TXT**. Tiralo fuori con \`dig\`.`, risposta: 'moka{…}',
      prepara: (d) => `printf '%s' ${q(d.digsecret)} > /root/dns_secret; echo ${DNS_PY_B64} | base64 -d > /root/dns.py; pkill -f dns.py 2>/dev/null; setsid python3 /root/dns.py >/dev/null 2>&1 & true`,
      indizi: (d) => ['`dig` chiede a un server DNS le informazioni su un nome. Con `@` scegli quale server, con `-p` la porta.', `\`dig @127.0.0.1 -p 5353 ${d.digname} TXT\` — il tipo \`TXT\` è quello giusto.`, `Per avere solo la risposta pulita aggiungi \`+short\`: \`dig @127.0.0.1 -p 5353 ${d.digname} TXT +short\``],
      controlla: async (m, r, d) => pari(String(r).replace(/"/g, ''), d.digsecret) || 'Non è quello. `dig @127.0.0.1 -p 5353 ' + d.digname + ' TXT +short`.' },
  ] },

  { lez: 'ana', nome: 'Analisi e ispezione', missioni: [
    { id: 'ana-sqlite', titolo: 'Dentro un database', testo: (d) => `Nella home c'è \`dati.db\`, un database SQLite con una tabella \`clienti\`. Il cliente \`${d.dbuser}\` ha un codice: trovalo con \`sqlite3\`.`, risposta: 'moka{…}',
      prepara: (d) => `cd ${CASA}; rm -f dati.db; sqlite3 dati.db "create table clienti(nome text, codice text); insert into clienti values('${d.dbuser}', '${d.dbflag}'); insert into clienti values('altro', 'xyz');"; chown studente:studente dati.db; true`,
      indizi: (d) => ['`sqlite3 dati.db` apre il database; dentro si usano comandi SQL.', '`.tables` elenca le tabelle, `SELECT * FROM clienti;` mostra tutto.', `\`sqlite3 dati.db "select codice from clienti where nome='${d.dbuser}'"\``],
      controlla: async (m, r, d) => pari(r, d.dbflag) || 'Non è quello. `sqlite3 dati.db "select * from clienti"`.' },
    { id: 'ana-lsof', titolo: 'Chi ascolta?', testo: (d) => `Un programma è in ascolto sulla porta \`${d.lsofport}\` di questa macchina. Usa \`lsof\` per scoprire **come si chiama** il programma.`, risposta: 'il nome',
      prepara: (d) => `cp $(command -v socat) /usr/local/bin/${d.lsofname} 2>/dev/null; pkill -f "TCP-LISTEN:${d.lsofport}" 2>/dev/null; setsid /usr/local/bin/${d.lsofname} TCP-LISTEN:${d.lsofport},fork,reuseaddr - >/dev/null 2>&1 & true`,
      indizi: (d) => ['`lsof -i` elenca cosa usa la rete; puoi filtrare per porta. Serve `sudo` per vedere i programmi di altri utenti.', `\`sudo lsof -i :${d.lsofport}\``, 'La prima colonna (COMMAND) è il nome del programma.'],
      controlla: async (m, r, d) => pari(r, d.lsofname) || 'Non è quello. `sudo lsof -i :' + d.lsofport + '` e guarda la colonna COMMAND.' },
    { id: 'ana-strace', titolo: 'Spiare un programma', testo: () => 'In `/usr/local/bin/verifica` c\'è un programma che legge di nascosto un file. Usa `strace` per scoprire **quale file** apre, poi leggilo e incolla il codice.', risposta: 'moka{…}',
      prepara: (d) => `mkdir -p /opt/${d.strdir}; echo ${q(d.strkey)} > /opt/${d.strdir}/.chiave; chmod 644 /opt/${d.strdir}/.chiave; printf '#!/bin/sh\\ncat /opt/${d.strdir}/.chiave >/dev/null\\necho "verifica completata"\\n' > /usr/local/bin/verifica; chmod 755 /usr/local/bin/verifica; true`,
      indizi: () => ['`strace` mostra ogni chiamata che un programma fa al sistema, aperture di file comprese.', '`strace -f /usr/local/bin/verifica 2>&1 | grep chiave` ti fa vedere il percorso nascosto.', 'Trovato il file, leggilo con `cat`.'],
      controlla: async (m, r, d) => pari(r, d.strkey) || 'Non è quello. `strace -f /usr/local/bin/verifica 2>&1 | grep chiave`, poi `cat` sul file.' },
    { id: 'ana-tcpdump', titolo: 'Traffico in chiaro', testo: (d) => `Un programma, in sottofondo, continua a mandare dati a \`127.0.0.1:${d.sniffport}\` — e dentro c'è un codice. Non sei tu a mandarlo: **catturalo** con \`tcpdump\` mentre passa.`, risposta: 'moka{…}',
      prepara: (d) => `echo ok > /srv/s_index.html; (pkill -f "httpd -p ${d.sniffport}" 2>/dev/null; busybox-extras httpd -p ${d.sniffport} -h /srv); pkill -f "sniff-loop" 2>/dev/null; setsid sh -c 'while true; do curl -g -s "http://127.0.0.1:${d.sniffport}/?k=${d.sniffsecret}" >/dev/null 2>&1; sleep 2; done # sniff-loop' >/dev/null 2>&1 & true`,
      indizi: (d) => ['`tcpdump` legge i pacchetti che passano su un\'interfaccia; `lo` è quella locale. Serve `sudo`.', `\`sudo tcpdump -A -i lo port ${d.sniffport}\` — l'opzione \`-A\` mostra il contenuto come testo.`, 'Aspetta qualche secondo: vedrai passare una richiesta con `k=...`, quello è il codice.'],
      controlla: async (m, r, d) => pari(r, d.sniffsecret) || 'Non è quello. `sudo tcpdump -A -i lo port ' + d.sniffport + '`, aspetta e leggi `k=`.' },
    { id: 'ana-jq', titolo: 'Leggere il JSON', testo: (d) => `Nella home c'è \`dati.json\`, la risposta di un'API. Dentro la lista \`utenti\` c'è \`${d.jquser}\`, che ha un codice: tiralo fuori con \`jq\`.`, risposta: 'moka{…}',
      prepara: (d) => `cd ${CASA}; printf '{"utenti":[{"nome":"${d.jquser}","codice":"${d.jqflag}"},{"nome":"altro","codice":"xxx"}]}' > dati.json; chown studente:studente dati.json`,
      indizi: (d) => ['`jq` impagina il JSON e permette di pescarne i pezzi. Da solo lo mostra tutto: `jq . dati.json`.', '`jq \'.utenti[].nome\' dati.json` ti dà i nomi; aggiungi un filtro per trovare quello giusto.', `\`jq '.utenti[] | select(.nome=="${d.jquser}") | .codice' dati.json\``],
      controlla: async (m, r, d) => pari(String(r).replace(/"/g, ''), d.jqflag) || 'Non è quello. `jq \'.utenti[] | select(.nome=="' + d.jquser + '") | .codice\' dati.json`.' },
    { id: 'ana-openssl', titolo: 'Messaggio cifrato', testo: (d) => `Nella home c'è \`messaggio.enc\`, cifrato con AES usando la password \`${d.osslpass}\`. Decifralo con \`openssl\` e incolla il codice che contiene.`, risposta: 'moka{…}',
      prepara: (d) => `cd ${CASA}; printf 'il codice e: ${d.osslflag}\\n' | openssl enc -aes-256-cbc -pbkdf2 -salt -k '${d.osslpass}' -out messaggio.enc 2>/dev/null; chown studente:studente messaggio.enc`,
      indizi: (d) => ['`openssl enc` cifra e decifra. Per decifrare si aggiunge `-d`.', 'Deve combaciare col modo in cui è stato cifrato: AES-256-CBC con derivazione pbkdf2.', `\`openssl enc -aes-256-cbc -pbkdf2 -d -k '${d.osslpass}' -in messaggio.enc\``],
      controlla: async (m, r, d) => pari(r, d.osslflag) || 'Non è quello. `openssl enc -aes-256-cbc -pbkdf2 -d -k \'' + d.osslpass + '\' -in messaggio.enc`.' },
  ] },

  { lez: 'difesa', nome: 'Difesa: chiudi le falle', missioni: [
    { id: 'dif-permessi', titolo: 'Permessi troppo aperti', testo: (d) => `Il file \`/etc/${d.permfile}\` contiene credenziali, ma **chiunque può leggerlo e scriverlo** (permessi 666). Mettilo in sicurezza: deve poterlo leggere e scrivere solo \`root\`.`, risposta: null,
      prepara: (d) => `echo 'password_admin=${d.permsecret}' > /etc/${d.permfile}; chmod 666 /etc/${d.permfile}; chown root:root /etc/${d.permfile}`,
      indizi: (d) => ['I permessi si leggono con `ls -l` e si cambiano con `chmod`. Serve `sudo` perché il file è di root.', 'Il formato numerico: `6` = leggi+scrivi, `0` = niente. "Solo root" vuol dire `600`.', `\`sudo chmod 600 /etc/${d.permfile}\`, poi controlla con \`ls -l /etc/${d.permfile}\``],
      fine: 'Chiuso. Ora solo root può leggerlo.',
      controlla: async (m, r, d) => { const p = (await m.esegui(`stat -c %a /etc/${d.permfile} 2>/dev/null`)).trim();
        return !p ? 'Non trovo il file.' : p === '600' ? true : `Ora i permessi sono ${p}: devono essere 600 (solo root). Usa \`sudo chmod 600 /etc/${d.permfile}\`.`; } },
    { id: 'dif-sudoers', titolo: 'Un potere di troppo', testo: (d) => `Qualcuno ha lasciato all'utente \`${d.rogueuser}\` il diritto di fare **qualsiasi cosa come root senza password** (un file in \`/etc/sudoers.d/\`). È una porta spalancata: chiudila.`, risposta: null,
      prepara: (d) => `adduser -D ${d.rogueuser} 2>/dev/null; echo '${d.rogueuser} ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/${d.rogueuser}; chmod 440 /etc/sudoers.d/${d.rogueuser}`,
      indizi: (d) => ['I permessi di sudo stanno in file dentro `/etc/sudoers.d/`. Guarda chi c\'è: `sudo ls -l /etc/sudoers.d/`.', `Puoi vedere cosa può fare ${d.rogueuser} con \`sudo -l -U ${d.rogueuser}\`.`, `Elimina la regola pericolosa: \`sudo rm /etc/sudoers.d/${d.rogueuser}\``],
      fine: 'Porta chiusa. Quell\'utente non è più onnipotente.',
      controlla: async (m, r, d) => { const c = (await m.esegui(`sudo cat /etc/sudoers.d/${d.rogueuser} 2>/dev/null; echo "---$?"`));
        const resta = c.includes('NOPASSWD') && c.includes(d.rogueuser) && !c.includes('No such');
        return resta ? `La regola c'è ancora. Eliminala con \`sudo rm /etc/sudoers.d/${d.rogueuser}\`.` : true; } },
  ] },

  { lez: 'tracce', nome: 'Tracce e indagini', missioni: [
    { id: 'tr-git', titolo: 'Segreti nella cronologia', testo: () => 'Nella home c\'è un progetto git (`progetto/`). Qualcuno ha tolto una chiave API dal file di configurazione, ma **git ricorda tutto**. Trovala nella cronologia.', risposta: 'la chiave',
      prepara: (d) => `cd ${CASA}; rm -rf progetto; mkdir progetto; cd progetto; git init -q 2>/dev/null; git config user.email a@a; git config user.name a; printf 'nome=sito\\napi_key=${d.gitflag}\\n' > config.txt; git add . 2>/dev/null; git commit -qm 'primo commit' 2>/dev/null; printf 'nome=sito\\napi_key=RIMOSSA\\n' > config.txt; git commit -qam 'tolgo la chiave' 2>/dev/null; chown -R studente:studente ${CASA}/progetto; true`,
      indizi: () => ['`cd progetto`, poi `git log` ti mostra la storia dei commit.', 'Prima della rimozione il file era diverso: `git show HEAD~1:config.txt`.', 'Oppure `git log -p` ti fa vedere tutte le modifiche riga per riga.'],
      controlla: async (m, r, d) => pari(r, d.gitflag) || (r && r.includes(d.gitflag) ? true : 'Non è quella. `cd progetto`, poi `git show HEAD~1:config.txt`.') },
    { id: 'tr-log', titolo: 'Chi ha bussato troppo?', testo: () => 'Il file `/var/log/auth.log` registra i tentativi di accesso ssh. Un indirizzo IP ha provato a entrare come root un sacco di volte: qual è?', risposta: 'un indirizzo IP',
      prepara: (d) => `mkdir -p /var/log; : > /var/log/auth.log; i=1; while [ $i -le ${d.logn} ]; do echo "Dec 23 0$((i%6)):$((i%6))0:00 srv sshd[$i]: Failed password for root from ${d.logip} port 22 ssh2" >> /var/log/auth.log; i=$((i+1)); done; echo "Dec 23 01:10:00 srv sshd[2]: Failed password for admin from 198.51.100.7 port 22 ssh2" >> /var/log/auth.log; echo "Dec 23 02:00:00 srv sshd[3]: Accepted password for studente from 10.0.0.9 port 22 ssh2" >> /var/log/auth.log; chmod 644 /var/log/auth.log; true`,
      indizi: () => ['`grep "Failed password" /var/log/auth.log` tiene solo i tentativi falliti.', 'Isola gli IP e contali: `grep Failed /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -n`.', 'L\'IP in cima al conteggio è quello che ha insistito.'],
      controlla: async (m, r, d) => pari(r, d.logip) || 'Non è quello. Conta gli IP falliti: `grep Failed /var/log/auth.log | grep -oE "from [0-9.]+" | sort | uniq -c | sort -n`.' },
  ] },
];

const CORSI_STRUMENTO = ['P', 'off', 'ana', 'difesa', 'tracce'];
export const LEZIONI_LAB = CORSI.map((c) => ({ lez: c.lez, nome: c.nome, strumento: CORSI_STRUMENTO.includes(c.lez) }));

// Costruisce una partita per una lezione (o la campagna mista di default).
export function partita(lez) {
  const d = { ...datiComuni(), ...datiServer() };
  let corso = CORSI.find((c) => c.lez === lez);
  let missioni, nome;
  if (corso) { missioni = corso.missioni; nome = corso.nome; }
  else { // default: una selezione "assaggio" che attraversa le fasi
    const scelte = ['cartella', 'nascosto', 'permessi', 'host', 'porta', 'persone'];
    missioni = CORSI.flatMap((c) => c.missioni).filter((m) => scelte.includes(m.id)).sort((a, b) => scelte.indexOf(a.id) - scelte.indexOf(b.id));
    nome = 'Assaggio';
  }
  const costruite = missioni.map((mb) => ({
    id: mb.id, titolo: mb.titolo, rete: !!mb.rete, risposta: mb.risposta,
    testo: mb.testo(d), indizi: mb.indizi ? mb.indizi(d) : [], fine: mb.fine,
    prepara: mb.prepara ? mb.prepara(d) : null,
    controlla: (m, r) => mb.controlla(m, r, d),
  }));
  return { lez: corso ? lez : null, nome, server: d, missioni: costruite };
}

// compatibilità: la vecchia firma
export const nuovaPartita = () => partita(null);

// ───────── campagna "Moka Nera": 3 atti (entra, scala, difendi) sul server ─────────
// Riusa il server delle missioni di rete e ci aggiunge: codice di root e una via di escalation.
function datiCampagna() {
  const d = datiServer();
  d.rootflag = codice();
  d.lootflag = codice();
  d.internoflag = codice();
  d.internoport = num(9300, 9499);
  d.cassapw = caso(['salmone', 'cantiere', 'ombrello', 'pennello', 'girasole', 'quaderno']);
  d.cliente = caso(['Bar Giulia', 'Forno Rosa', 'Osteria Ponte', 'Cartoleria Pini']);
  // Oltre a user.txt/root.txt/escalation: bottino (db clienti + hash di un collega), una stanza sul
  // retro (pannello raggiungibile solo da localhost) e la persistenza che l'attaccante lascia (chiave ssh).
  d.prepara = [
    ...d.prepara,
    `echo ${q(d.bandiera)} > /home/${d.chi}/user.txt; chown ${d.chi}:${d.chi} /home/${d.chi}/user.txt; chmod 640 /home/${d.chi}/user.txt`,
    `echo ${q(d.rootflag)} > /root/root.txt; chmod 600 /root/root.txt`,
    `echo '${d.chi} ALL=(root) NOPASSWD: /usr/bin/python3' > /etc/sudoers.d/50-campagna; chmod 440 /etc/sudoers.d/50-campagna`,
    `mkdir -p /opt/moka; rm -f /opt/moka/gestionale.db; sqlite3 /opt/moka/gestionale.db "create table clienti(nome text, citta text, codice text); insert into clienti values(${q(d.cliente)},'Tradate',${q(d.lootflag)}); insert into clienti values('Forno Centrale','Gorla','-');"; chown -R root:root /opt/moka; chmod 700 /opt/moka; chmod 600 /opt/moka/gestionale.db`,
    `printf 'contabile:%s\\n' "$(openssl passwd -1 -salt ab12cd ${q(d.cassapw)})" > /root/backup_credenziali.txt; chmod 600 /root/backup_credenziali.txt; printf 'estate\\ninverno\\n%s\\nautunno\\n123456\\n' ${q(d.cassapw)} > /root/parole.txt; chmod 644 /root/parole.txt`,
    `mkdir -p /srv/int; printf '<h1>Pannello interno Moka</h1><p>codice manutenzione: %s</p>\\n' ${q(d.internoflag)} > /srv/int/index.html; pkill -f "httpd -p 127.0.0.1:${d.internoport}" 2>/dev/null; busybox-extras httpd -p 127.0.0.1:${d.internoport} -h /srv/int`,
    `mkdir -p /root/.ssh; grep -q 'backdoor@attacker' /root/.ssh/authorized_keys 2>/dev/null || printf 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIK%s backdoor@attacker\\n' 'xZq8Lp3f4keKEY00000000000000000000000000' >> /root/.ssh/authorized_keys; chmod 700 /root/.ssh; chmod 600 /root/.ssh/authorized_keys`,
  ];
  return d;
}

export function campagna() {
  const d = datiCampagna();
  const M = (o) => ({ rete: true, ...o });
  const missioni = [
    M({ id: 'c-recon', atto: 1, titolo: 'Atto 1 · Ricognizione', risposta: '10.0.0.…',
      testo: 'Ti hanno ingaggiato per testare la rete della torrefazione **Moka Nera**. Sei sulla macchina `10.0.0.10`. Da qualche parte in `10.0.0.0/24` c\'è il loro server: trovalo.',
      indizi: ['`sudo nmap -sn 10.0.0.0/24` chiede a tutti chi è acceso.', 'Cerca "Host is up" per un IP diverso dal tuo.', 'È l\'unico altro acceso sulla rete.'],
      controlla: async (m, r) => pari(r, d.ip) || (pari(r, '10.0.0.10') ? 'Quello sei tu.' : 'Non è lui. Rilancia `sudo nmap -sn 10.0.0.0/24`.') }),
    M({ id: 'c-porte', atto: 1, titolo: 'Atto 1 · Le porte', risposta: 'numero di porta',
      testo: `Il server è \`${d.ip}\`. Trova su quale porta (tra 8000 e 8999) gira la loro bacheca web.`,
      indizi: [`\`nmap -p 8000-8999 ${d.ip}\``, 'Cerca la riga "open".', 'C\'è anche la 22 (ssh): ti servirà dopo.'],
      controlla: async (m, r) => pari(r, d.porta) || (pari(r, 22) ? 'La 22 è SSH, tienila a mente. Il sito è su un\'altra porta.' : 'Non è questa. Guarda la riga "open".') }),
    M({ id: 'c-dentro', atto: 1, titolo: 'Atto 1 · L\'ingresso', risposta: 'moka{…}',
      testo: `Leggi la bacheca (\`curl ${d.ip}:${d.porta}\`): qualcuno ha scritto troppo su come ha scelto la password. Ricavala, entra con \`ssh ${d.chi}@${d.ip}\` e leggi il primo codice in \`user.txt\`.`,
      indizi: ['La password è: nome del gatto (minuscolo) + anno di nascita (2026 meno l\'età).', `Entra con \`ssh ${d.chi}@${d.ip}\`. Alla prima volta rispondi \`yes\`; la password mentre la scrivi non si vede.`, 'Una volta dentro: `cat user.txt`.'],
      controlla: async (m, r) => pari(r, d.bandiera) || 'Non è questo. Dentro: `ls`, poi `cat user.txt`.' }),
    M({ id: 'c-root', atto: 2, titolo: 'Atto 2 · Scalata a root', risposta: 'moka{…}',
      testo: `Sei dentro come \`${d.chi}\`, un utente normale. Guarda cosa puoi fare come root (\`sudo -l\`): c'è un programma che ti apre la strada. Diventa root e leggi \`/root/root.txt\`.`,
      indizi: ['`sudo -l` mostra che puoi lanciare `python3` come root senza password.', 'Python può eseguire altri comandi: `sudo python3 -c \'import os; os.system("/bin/sh")\'` ti dà una shell di root.', 'Da root: `cat /root/root.txt` (cerca anche "python3 GTFOBins").'],
      controlla: async (m, r) => pari(r, d.rootflag) || 'Non è quello. Con la shell di root: `cat /root/root.txt`.' }),
    M({ id: 'c-bottino', atto: 3, titolo: 'Atto 3 · Bottino: i clienti', risposta: 'moka{…}',
      testo: `Sei root sul server: ora si fa bottino. In \`/opt\` c'è il gestionale della torrefazione, un database SQLite coi dati dei clienti. Tira fuori il codice del cliente \`${d.cliente}\`.`,
      indizi: ['Da root leggi tutto: `find /opt -name "*.db"` trova il database.', '`sqlite3 <file> ".tables"` elenca le tabelle, poi `SELECT * FROM clienti;`.', `\`sqlite3 /opt/moka/gestionale.db "select codice from clienti where nome=${q(d.cliente)}"\``],
      controlla: async (m, r) => pari(r, d.lootflag) || 'Non è quello. Apri il db con `sqlite3` e guarda la tabella `clienti`.' }),
    M({ id: 'c-cassa', atto: 3, titolo: 'Atto 3 · Bottino: la cassaforte', risposta: 'la password',
      testo: 'Nella home di root, l\'IT aveva lasciato un backup con l\'hash della password di un altro dipendente (`/root/backup_credenziali.txt`). Quanto era debole? Craccala con **john** (c\'è una lista pronta in `/root/parole.txt`).',
      indizi: ['È un hash md5crypt (inizia con `$1$`): john prova le parole della lista contro l\'hash.', '`john --format=md5crypt --wordlist=/root/parole.txt /root/backup_credenziali.txt`', '`john --show --format=md5crypt /root/backup_credenziali.txt` per rivederla.'],
      controlla: async (m, r) => pari(r, d.cassapw) || 'Non è quella. `john --format=md5crypt --wordlist=/root/parole.txt /root/backup_credenziali.txt`, poi `--show`.' }),
    M({ id: 'c-interno', atto: 4, titolo: 'Atto 4 · La stanza sul retro', risposta: 'moka{…}',
      testo: `Girava voce di un "pannello interno" che da fuori non si vedeva — e infatti: è legato a \`127.0.0.1\` (lo raggiunge solo chi è **sulla** macchina), porta \`${d.internoport}\`. Dalla tua macchina non ci arrivavi: era proprio questo il senso di entrare. Ora leggilo.`,
      indizi: [`Sei dentro il server: \`curl 127.0.0.1:${d.internoport}\` apre il pannello.`, 'Il codice è nella pagina, accanto a "codice manutenzione".', `\`curl -s 127.0.0.1:${d.internoport}\``],
      controlla: async (m, r) => pari(r, d.internoflag) || `Non è quello. Dal server: \`curl 127.0.0.1:${d.internoport}\`.` }),
    M({ id: 'c-caccia', atto: 5, titolo: 'Atto 5 · Bonifica: la porta sul retro', risposta: null,
      testo: 'Si passa alla difesa. Un vero attaccante, una volta root, lascia un modo per rientrare: la mossa più classica è aggiungere una **chiave SSH** a root. Trovala in `/root/.ssh/authorized_keys` e toglila.',
      indizi: ['`cat /root/.ssh/authorized_keys`: cerca la chiave che non dovrebbe starci (commento `backdoor@attacker`).', 'Cancella solo quella riga: `sed -i \'/backdoor@attacker/d\' /root/.ssh/authorized_keys`. Se è l\'unica, puoi svuotare il file: `> /root/.ssh/authorized_keys`.', 'Ricontrolla con `cat /root/.ssh/authorized_keys`: non deve più comparire.'],
      controlla: async (m, r, sua) => {
        const n = (await sua.esegui(`grep -c 'backdoor@attacker' /root/.ssh/authorized_keys 2>/dev/null; true`, 20000)).trim();
        return (n === '0' || n === '') ? true : 'La chiave della backdoor è ancora lì. Toglila da `/root/.ssh/authorized_keys`.';
      } }),
    M({ id: 'c-pw', atto: 5, titolo: 'Atto 5 · Bonifica: la password', risposta: null,
      testo: `Ora tocca a te mettere in sicurezza. Prima la password debole di \`${d.chi}\`: cambiala con una che la bacheca non possa svelare (da root sul server: \`passwd ${d.chi}\`, o \`echo "${d.chi}:nuovapass" | chpasswd\`).`,
      indizi: [`Sei root sul server: puoi cambiare la password di chiunque.`, `\`passwd ${d.chi}\` te la fa digitare due volte.`, `In un colpo solo: \`echo "${d.chi}:QualcosaDiLungo92" | chpasswd\``],
      controlla: async (m, r, sua) => {
        // la vecchia password non deve più funzionare (provata dalla tua macchina)
        const o = await m.esegui(`sshpass -p ${q(d.bandiera ? d.gatto + d.nato : 'x')} ssh -o StrictHostKeyChecking=no -o ConnectTimeout=5 ${d.chi}@${d.ip} true 2>/dev/null; echo FINE=$?`, 30000);
        const mt = o.match(/FINE=(\d+)/);
        return mt && mt[1] !== '0' ? true : `La vecchia password (${d.gatto}${d.nato}) funziona ancora: cambiala sul server.`;
      } }),
    M({ id: 'c-esca', atto: 5, titolo: 'Atto 5 · Bonifica: la scalata', risposta: null,
      testo: `Togli la via che hai usato per diventare root: il permesso \`sudo\` di \`${d.chi}\` su python. (da root sul server: il file sta in \`/etc/sudoers.d/\`).`,
      indizi: ['La regola pericolosa è in `/etc/sudoers.d/50-campagna`.', '`rm /etc/sudoers.d/50-campagna` la elimina.', `Verifica: \`sudo -l -U ${d.chi}\` non deve più mostrare python3.`],
      controlla: async (m, r, sua) => {
        const o = await sua.esegui(`su ${d.chi} -c 'sudo -n -l 2>/dev/null' | grep -c python3`, 20000);
        return o.trim() === '0' ? true : `${d.chi} può ancora usare \`sudo python3\`. Elimina la regola in /etc/sudoers.d/.`;
      } }),
    M({ id: 'c-soffiata', atto: 5, titolo: 'Atto 5 · Bonifica: la soffiata', risposta: null, fine: 'Rete bonificata. Hai fatto tutto il giro di un vero ingaggio: ricognizione, ingresso, scalata a root, bottino, la stanza sul retro, e poi hai chiuso ogni porta che l\'attacco aveva aperto — persistenza compresa. Questo è il mestiere di chi fa sicurezza: rompere **e** riparare.',
      testo: 'Ultimo passo: sistema la bacheca. Togli la frase che regalava la password (il nome del gatto e l\'anno di nascita). Il file è `/srv/w/index.html` sul server.',
      indizi: ['Sei root: puoi modificare `/srv/w/index.html`.', 'Apri con `nano /srv/w/index.html` e cancella le due righe che parlano di gatto, anno di nascita ed età.', `In un colpo: \`sed -i '/anno di nascita/d; /fa .* anni/d' /srv/w/index.html\``],
      controlla: async (m, r, sua) => {
        const o = await sua.esegui(`grep -cE 'anno di nascita|fa [0-9]+ anni' /srv/w/index.html 2>/dev/null`, 20000);
        return o.trim() === '0' ? true : 'La bacheca svela ancora la password (le righe su gatto, anno di nascita, età). Toglile.';
      } }),
  ];
  return { lez: null, campagna: true, nome: 'Campagna Moka Nera', server: d, missioni };
}
