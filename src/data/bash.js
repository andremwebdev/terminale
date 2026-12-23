import { S, W, C, P } from './aiuti.js';

// Fase 3 — Bash, B1–B4

export const B1 = {
  id: 'B1', titolo: 'Il primo script', sfida: '—',
  sommario: 'Shebang, chmod +x, variabili, argomenti, read, virgolette.',
  termux: 'Su Termux lo shebang `#!/bin/bash` non funziona perché bash sta in `$PREFIX/bin`. Usa `#!/usr/bin/env bash` (va bene ovunque), oppure lancia lo script con `bash script.sh`. Se hai già degli script: `termux-fix-shebang script.sh`.',
  promemoria: [
    P('Script',
      'Uno script è un file di testo con dei comandi, eseguiti in ordine. Prima riga: lo **shebang** `#!/usr/bin/env bash` (dice con cosa eseguirlo). Poi `chmod +x` e `./script.sh`. `#` = commento.',
      [['nano saluto.sh', 'scrivi lo script'], ['chmod +x saluto.sh', 'rendilo eseguibile'], ['./saluto.sh', 'eseguilo'], ['bash saluto.sh', 'eseguilo senza chmod'], ['bash -x saluto.sh', 'mostra ogni comando prima di eseguirlo (debug)']]),
    P('Variabili e input',
      '`nome=Andrea` **senza spazi** attorno all\'uguale. Si legge con `$nome` o `${nome}`.\n- Virgolette doppie `"..."`: le variabili vengono espanse. Singole `\'...\'`: tutto letterale.\n- `$(comando)` mette l\'output di un comando in una variabile.\n- **Metti sempre le variabili tra virgolette**: `"$file"`, altrimenti gli spazi le spezzano.',
      [['$1 $2 ...', 'argomenti dello script'], ['$0', 'nome dello script'], ['$#', 'quanti argomenti'], ['$@', 'tutti gli argomenti'], ['$?', 'exit code dell\'ultimo comando'], ['read -p "Nome: " nome', 'chiede un valore'], ['read -s pw', 'senza mostrare (password)'], ['oggi=$(date +%F)', 'output di un comando in una variabile'], ['$((3 + 4))', 'aritmetica intera']]),
  ],
  previsioni: [
    S('`nome = Andrea` (con gli spazi) in uno script. Cosa succede?', ['*Errore: bash cerca un comando chiamato `nome`', 'Funziona uguale', 'nome vale " Andrea"', 'Chiede conferma'], 'Con gli spazi diventa "comando nome con argomenti = e Andrea". Si scrive `nome=Andrea`.'),
    S('`x=mondo; echo \'ciao $x\'` stampa...', ['*`ciao $x`', '`ciao mondo`', '`ciao`', 'Errore'], 'Virgolette singole: niente viene interpretato. Con le doppie stamperebbe `ciao mondo`.'),
    S('`./saluta.sh Anna Marco`: dentro lo script, quanto vale `$2`? E `$#`?', ['*Marco, 2', 'Anna, 2', 'Marco, 3', 'saluta.sh, 2'], '`$0` è il nome dello script, `$1` Anna, `$2` Marco, `$#` = 2 argomenti.'),
    S('`echo $((7 / 2))` stampa...', ['*3', '3.5', '4', 'Errore'], 'L\'aritmetica di bash è solo intera: la divisione tronca. Per i decimali si usa `bc` o Python.'),
    S('`file="mio file.txt"; cat $file` cosa fa?', ['*Cerca due file: `mio` e `file.txt`', 'Legge "mio file.txt"', 'Errore di sintassi', 'Stampa il nome'], 'Senza virgolette la variabile viene spezzata sugli spazi. Corretto: `cat "$file"`.'),
    S('Hai scritto `ciao.sh` e `./ciao.sh` dà "Permission denied". Perché?', ['*Manca il permesso di esecuzione: `chmod +x ciao.sh`', 'Manca lo shebang', 'Serve sudo', 'Il nome deve finire con .bash'], 'Senza `x` il file non si può eseguire. In alternativa `bash ciao.sh`, che lo fa leggere a bash.'),
    W('Come salvi in una variabile `utente` l\'output del comando `whoami`?', ['utente=$(whoami)', 'utente=`whoami`', 'utente="$(whoami)"'], '`$(...)` è la sostituzione di comando. I backtick sono la forma vecchia.'),
  ],
  compiti: [
    C('Ciao, script', 'Scrivi `saluto.sh` che stampa "Ciao, NOME!" dove NOME è il primo argomento. Rendilo eseguibile e lancialo con `./saluto.sh Andrea`.', '`Ciao, Andrea!`', '#!/usr/bin/env bash\n# saluto.sh\necho "Ciao, $1!"', 'Se lo lanci senza argomenti stampa "Ciao, !": in B2 aggiungi il controllo.'),
    C('Biglietto da visita', 'Script `info.sh` che stampa: il tuo utente, la cartella in cui sei, la data di oggi (formato 2026-12-11) e quanti file ci sono nella cartella.', 'Quattro righe di informazioni.', '#!/usr/bin/env bash\necho "Utente:   $(whoami)"\necho "Cartella: $(pwd)"\necho "Oggi:     $(date +%F)"\necho "File qui: $(ls | wc -l)"', '`date +%F` = anno-mese-giorno. `man date` per gli altri formati (%H ora, %M minuti).'),
    C('Calcolatrice in input', 'Script `somma.sh` che chiede due numeri con `read` e ne stampa somma, prodotto e quoziente intero con resto.', 'Esempio con 17 e 5: somma 22, prodotto 85, 17 / 5 = 3 resto 2.', '#!/usr/bin/env bash\nread -p "Primo numero: " a\nread -p "Secondo numero: " b\necho "Somma: $((a + b))"\necho "Prodotto: $((a * b))"\necho "$a / $b = $((a / b)) resto $((a % b))"', 'Dentro `$(( ))` le variabili si possono scrivere senza `$`. `%` è il resto della divisione.'),
    C('Debug con -x', 'Lancia uno dei tuoi script con `bash -x`. Cosa vedi in più?', 'Righe che iniziano con `+` mostrano ogni comando già "espanso".', 'bash -x saluto.sh Andrea', 'Quando uno script fa una cosa strana, `-x` ti fa vedere cosa bash ha capito davvero.'),
  ],
};

export const B2 = {
  id: 'B2', titolo: 'Decisioni', sfida: '—',
  sommario: 'if, test e [ ], exit code, && e ||.',
  termux: 'Tutto funziona uguale.',
  promemoria: [
    P('Exit code',
      'Ogni comando finisce con un numero: **0 = successo**, altro = errore. `$?` lo legge. `if` guarda proprio l\'exit code.',
      [['cmd1 && cmd2', 'cmd2 solo se cmd1 riesce'], ['cmd1 || cmd2', 'cmd2 solo se cmd1 fallisce'], ['exit 1', 'termina lo script con errore'], ['true / false', 'comandi che riescono / falliscono sempre']]),
    P('if e test',
      '```\nif [ condizione ]; then\n  ...\nelif [ altra ]; then\n  ...\nelse\n  ...\nfi\n```\nGli **spazi dentro le parentesi** sono obbligatori: `[ "$a" = "$b" ]`. `[[ ]]` è la versione di bash, più comoda (niente problemi con le variabili vuote, supporta `&&`).',
      [['[ -f file ]', 'esiste ed è un file'], ['[ -d dir ]', 'esiste ed è una cartella'], ['[ -e x ]', 'esiste'], ['[ -r / -w / -x file ]', 'leggibile / scrivibile / eseguibile'], ['[ -z "$v" ]', 'stringa vuota'], ['[ -n "$v" ]', 'stringa non vuota'], ['[ "$a" = "$b" ]', 'testi uguali (!= diversi)'], ['[ "$n" -eq 5 ]', 'numeri uguali'], ['-ne -lt -le -gt -ge', 'diverso, <, ≤, >, ≥'], ['[ ! -f file ]', 'NON'], ['[[ $a == c* ]]', 'confronto con jolly (solo [[ ]])']]),
  ],
  previsioni: [
    S('`ls /nonesiste; echo $?` stampa l\'errore e poi...', ['*un numero diverso da 0 (es. 2)', '0', 'niente', '-1'], 'Il comando è fallito. Ogni programma sceglie i suoi codici di errore; `ls` usa 2 per i problemi gravi.'),
    S('`mkdir prova && cd prova`: se `prova` esiste già?', ['*mkdir fallisce e il cd NON viene eseguito', 'Entra comunque in prova', 'Crea prova2', 'Errore di sintassi'], '`&&` = "e poi, se è andata bene". Per entrare comunque: `mkdir -p prova && cd prova`.'),
    S('`if [$a = 5]; then` cosa c\'è di sbagliato?', ['*Mancano gli spazi dentro le parentesi', 'Niente', 'Manca il $ prima del 5', 'Si scrive `==`'], '`[` è un comando vero (si chiama anche `test`): ha bisogno degli spazi come ogni comando. Giusto: `[ "$a" = 5 ]` (o `-eq` per i numeri).'),
    S('`[ 10 -gt 9 ]` è vero. E `[ "10" \\> "9" ]` (confronto di testi)?', ['*Falso: come testi, "1" viene prima di "9"', 'Vero', 'Errore', 'Dipende dalla shell'], 'Per i numeri usa sempre `-gt`, `-lt` ecc. Con `>` e `<` bash confronta in ordine alfabetico.'),
    S('Cosa stampa `grep -q root /etc/passwd && echo trovato || echo assente`, se root c\'è?', ['*trovato', 'assente', 'trovato e assente', 'la riga di root'], '`-q` = quiet: grep non stampa niente, dà solo l\'exit code (0 se trova).'),
    W('Scrivi la condizione (con le parentesi quadre) che è vera se la variabile `file` indica una **cartella**.', ['[ -d "$file" ]', '[[ -d "$file" ]]', '[ -d $file ]', '[[ -d $file ]]'], '`-d` = directory. Con le virgolette sei al sicuro dagli spazi.'),
  ],
  compiti: [
    C('Saluto con controllo', 'Migliora `saluto.sh`: se non ci sono argomenti, stampa "Uso: ./saluto.sh NOME" ed esce con codice 1.', 'Senza argomenti: messaggio di uso e `echo $?` → 1.', '#!/usr/bin/env bash\nif [ $# -eq 0 ]; then\n  echo "Uso: $0 NOME"\n  exit 1\nfi\necho "Ciao, $1!"', 'Quasi tutti i comandi veri fanno così: controllano gli argomenti e stampano un "usage".'),
    C('Che cos\'è?', 'Script `cosa.sh PERCORSO` che dice se il percorso è un file (e quante righe ha), una cartella (e quanti elementi contiene) o se non esiste.', '`./cosa.sh ~/lab` → "cartella con N elementi".', '#!/usr/bin/env bash\np="$1"\nif [ -f "$p" ]; then\n  echo "file con $(wc -l < "$p") righe"\nelif [ -d "$p" ]; then\n  echo "cartella con $(ls -A "$p" | wc -l) elementi"\nelse\n  echo "non esiste"\n  exit 1\nfi', '`wc -l < file` stampa solo il numero, senza il nome del file.'),
    C('Indovina il numero', 'Script che sceglie un numero a caso da 1 a 10 (`$((RANDOM % 10 + 1))`), ti chiede di indovinarlo una volta e dice "giusto", "troppo alto" o "troppo basso".', 'Una delle tre risposte.', '#!/usr/bin/env bash\nn=$((RANDOM % 10 + 1))\nread -p "Indovina (1-10): " t\nif [ "$t" -eq "$n" ]; then\n  echo "Giusto!"\nelif [ "$t" -gt "$n" ]; then\n  echo "Troppo alto, era $n"\nelse\n  echo "Troppo basso, era $n"\nfi', 'In B3 aggiungi il ciclo per avere più tentativi.'),
    C('Controllo password', 'Script che chiede una password con `read -s` e controlla che sia lunga almeno 8 caratteri e contenga un numero.', 'Messaggi diversi a seconda del problema.', '#!/usr/bin/env bash\nread -s -p "Password: " pw; echo\nif [ ${#pw} -lt 8 ]; then\n  echo "Troppo corta (${#pw} caratteri)"\nelif [[ ! $pw =~ [0-9] ]]; then\n  echo "Manca un numero"\nelse\n  echo "Ok"\nfi', '`${#var}` = lunghezza. `=~` confronta con un\'espressione regolare (solo dentro `[[ ]]`).'),
  ],
};

export const B3 = {
  id: 'B3', titolo: 'Cicli', sfida: 'Bandit 21→24',
  sommario: 'for, while, cicli su file, intervalli e output di comandi.',
  termux: 'Tutto uguale. `seq` c\'è.',
  promemoria: [
    P('for',
      '```\nfor x in uno due tre; do\n  echo "$x"\ndone\n```',
      [['for f in *.txt; do ... done', 'su file'], ['for i in {1..10}; do', 'su un intervallo'], ['for i in $(seq 1 2 20); do', 'da 1 a 20 di 2 in 2'], ['for ((i=0; i<5; i++)); do', 'stile C'], ['for u in $(cat lista); do', 'su parole di un file (attenzione agli spazi)']]),
    P('while',
      '```\nwhile [ condizione ]; do\n  ...\ndone\n```\nPer leggere un file **riga per riga**, sempre così:\n```\nwhile IFS= read -r riga; do\n  echo "$riga"\ndone < file.txt\n```',
      [['break', 'esce dal ciclo'], ['continue', 'salta al giro dopo'], ['while true; do ... done', 'ciclo infinito (Ctrl+C)'], ['sleep 1', 'pausa di un secondo']]),
  ],
  previsioni: [
    S('`for i in {1..3}; do echo $i; done` stampa...', ['*1, 2, 3 su tre righe', '1..3', '123', '3'], 'Le graffe le espande bash: `{1..3}` diventa `1 2 3`.'),
    S('`for f in *.log; do ... done` in una cartella senza file .log. Quante volte gira (in bash)?', ['*Una volta, con f = "*.log"', 'Zero', 'Errore', 'Infinite'], 'Il jolly senza corrispondenze resta letterale (L3). Per evitarlo: `[ -e "$f" ] || continue` dentro il ciclo, oppure `shopt -s nullglob`.'),
    S('`n=0; while [ $n -lt 3 ]; do n=$((n+1)); done; echo $n` stampa...', ['*3', '2', '0', '4'], 'Gira con n = 0, 1, 2; all\'ultimo giro n diventa 3 e la condizione è falsa.'),
    S('Perché `for riga in $(cat file)` è un modo sbagliato di leggere un file riga per riga?', ['*Spezza sugli spazi: ogni parola diventa un giro', 'È troppo lento', 'Legge solo la prima riga', 'Va benissimo'], 'Per le righe: `while IFS= read -r riga; do ... done < file`.'),
    S('`for i in 1 2 3 4 5; do [ $i -eq 3 ] && continue; echo $i; done` stampa...', ['*1 2 4 5', '1 2', '3', '1 2 3 4 5'], '`continue` salta il resto del giro quando i = 3. `break` invece uscirebbe del tutto (stamperebbe solo 1 2).'),
    W('Scrivi l\'intestazione di un for che va da 1 a 100 (solo la parte prima di `; do`).', ['for i in {1..100}', 'for i in $(seq 1 100)', 'for ((i=1; i<=100; i++))', 'for ((i=1;i<=100;i++))'], 'Tre modi equivalenti. `{1..100}` è il più semplice.'),
  ],
  compiti: [
    C('Rinomina di massa', 'In `~/lab/foto` crea 5 file `IMG_1.jpg` ... `IMG_5.jpg`. Con un for rinominali in `vacanza_1.jpg` ... `vacanza_5.jpg`.', '`ls` mostra solo file `vacanza_N.jpg`.', 'mkdir -p ~/lab/foto && cd ~/lab/foto\ntouch IMG_{1..5}.jpg\nfor f in IMG_*.jpg; do\n  mv "$f" "vacanza_${f#IMG_}"\ndone\nls', '`${f#IMG_}` toglie "IMG_" dall\'inizio del nome. `${f%.jpg}` toglierebbe ".jpg" dalla fine. Sono le "espansioni di parametro".'),
    C('Indovina con i tentativi', 'Riprendi "Indovina il numero" di B2: ora il numero è da 1 a 100 e il gioco continua finché non indovini, poi dice in quanti tentativi.', '"Indovinato in N tentativi".', '#!/usr/bin/env bash\nn=$((RANDOM % 100 + 1))\ntentativi=0\nwhile true; do\n  read -p "Numero: " t\n  tentativi=$((tentativi + 1))\n  if [ "$t" -eq "$n" ]; then\n    echo "Indovinato in $tentativi tentativi"\n    break\n  elif [ "$t" -lt "$n" ]; then\n    echo "Più alto"\n  else\n    echo "Più basso"\n  fi\ndone', 'Con la ricerca binaria (parti da 50, poi 25 o 75...) ci metti al massimo 7 tentativi: 2^7 = 128 > 100.'),
    C('Leggere un file di utenti', 'Crea `utenti.csv` con righe tipo `anna,3A,17`. Con un while leggi riga per riga e stampa "anna (3A) ha 17 anni".', 'Una frase per riga del file.', 'printf "anna,3A,17\\nluca,4B,18\\nsara,5C,19\\n" > utenti.csv\nwhile IFS=, read -r nome classe eta; do\n  echo "$nome ($classe) ha $eta anni"\ndone < utenti.csv', 'Mettendo `IFS=,` read divide sulla virgola e riempie più variabili in una volta.'),
    C('Ping sweep (simulato)', 'Senza rete non puoi scansionare davvero, ma puoi scrivere lo script: un for da 1 a 254 che fa `ping -c 1 -W 1 192.168.1.$i` e stampa solo gli IP che rispondono. A casa lo provi sulla TUA rete.', 'Elenco degli IP accesi nella tua rete.', '#!/usr/bin/env bash\nrete="192.168.1"\nfor i in $(seq 1 254); do\n  if ping -c 1 -W 1 "$rete.$i" > /dev/null 2>&1; then\n    echo "$rete.$i è acceso"\n  fi\ndone', 'Uno alla volta è lento (fino a 254 secondi). Nei Progetti trovi la versione in parallelo con `&` e `wait`.'),
  ],
};

export const B4 = {
  id: 'B4', titolo: 'Funzioni e progetti', sfida: 'Bandit 21→24 · Progetti',
  sommario: 'Funzioni, local, return, script utili, trap, getopts.',
  termux: 'Tutto uguale.',
  promemoria: [
    P('Funzioni',
      '```\nsaluta() {\n  local nome="$1"\n  echo "Ciao $nome"\n}\nsaluta Andrea\n```\nDentro la funzione gli argomenti sono di nuovo `$1`, `$2`... `local` tiene la variabile dentro la funzione. `return N` dà un exit code (0–255), non un valore: i risultati si **stampano** e si catturano con `$(funzione)`.',
      [['set -e', 'esci al primo errore'], ['set -u', 'errore se usi una variabile mai definita'], ['set -o pipefail', 'una pipe fallisce se fallisce un pezzo qualsiasi'], ['trap "rm -f $tmp" EXIT', 'esegui qualcosa all\'uscita (pulizia)'], ['getopts "hv" opt', 'leggi opzioni tipo -h -v'], ['shellcheck script.sh', 'trova gli errori comuni (pkg install shellcheck)']]),
  ],
  previsioni: [
    S('Una funzione fa `return 42`. Come leggi quel 42 subito dopo averla chiamata?', ['*`$?`', '`$(funzione)`', '`$42`', '`$return`'], '`return` imposta l\'exit code. Per ottenere un testo o un numero grande, la funzione fa `echo` e tu scrivi `x=$(funzione)`.'),
    S('Senza `local`, una variabile creata dentro una funzione...', ['*È visibile anche fuori, dopo la chiamata', 'Sparisce alla fine', 'Dà errore', 'È visibile solo dentro'], 'In bash le variabili sono globali di default. `local` evita di pestare variabili con lo stesso nome nel resto dello script.'),
    S('Cosa fa `set -e` in cima a uno script?', ['*Lo ferma appena un comando fallisce', 'Mostra ogni comando', 'Esporta tutte le variabili', 'Disattiva gli errori'], 'Evita che lo script continui "alla cieca" dopo un errore (es. `cd` fallito e poi `rm -r *` nella cartella sbagliata).'),
    S('`somma() { echo $(($1 + $2)); }; r=$(somma 3 4); echo $r` stampa...', ['*7', '34', '3 + 4', 'niente'], 'La funzione stampa 7, `$( )` lo cattura in r.'),
    S('A cosa serve `trap ... EXIT`?', ['*Esegue un comando quando lo script finisce, anche per errore o Ctrl+C', 'Blocca Ctrl+C', 'Cattura gli errori di sintassi', 'Esce subito'], 'Tipico: cancellare file temporanei. È buona educazione negli script.'),
  ],
  compiti: [
    C('Libreria di funzioni', 'Scrivi `utili.sh` con tre funzioni: `maiuscolo` (stampa l\'argomento in maiuscolo), `conta_righe FILE`, `esiste CMD` (exit code 0 se il comando è installato). Poi in un secondo script fai `source utili.sh` e usale.', 'Le funzioni funzionano nel secondo script.', '#!/usr/bin/env bash\n# utili.sh\nmaiuscolo() { echo "$1" | tr \'a-z\' \'A-Z\'; }\nconta_righe() { wc -l < "$1"; }\nesiste() { command -v "$1" > /dev/null 2>&1; }\n\n# prova.sh\nsource ./utili.sh\nmaiuscolo "ciao"\nconta_righe /etc/hosts\nesiste nmap && echo "nmap c\'è" || echo "manca nmap"', '`command -v` è il modo portabile per sapere se un comando esiste.'),
    C('Script con opzioni', 'Fai uno script `conta.sh` che accetta `-l` (conta righe), `-w` (conta parole) e un file. Senza opzioni conta entrambe. Usa getopts.', '`./conta.sh -l file` stampa solo le righe.', '#!/usr/bin/env bash\nrighe=0; parole=0\nwhile getopts "lw" opt; do\n  case $opt in\n    l) righe=1 ;;\n    w) parole=1 ;;\n    *) echo "Uso: $0 [-l] [-w] FILE"; exit 1 ;;\n  esac\ndone\nshift $((OPTIND - 1))\n[ $righe -eq 0 ] && [ $parole -eq 0 ] && righe=1 && parole=1\n[ $righe -eq 1 ] && echo "righe: $(wc -l < "$1")"\n[ $parole -eq 1 ] && echo "parole: $(wc -w < "$1")"', '`shift` toglie le opzioni già lette, così il file torna a essere `$1`. `case` è un if a più rami.'),
    C('Pulizia automatica', 'Script che crea un file temporaneo con `mktemp`, ci scrive qualcosa, aspetta 30 secondi, e con `trap` lo cancella **anche se premi Ctrl+C** prima della fine. Verifica.', 'Dopo Ctrl+C il file temporaneo non c\'è più.', '#!/usr/bin/env bash\ntmp=$(mktemp)\ntrap \'rm -f "$tmp"; echo "pulito"\' EXIT\necho "dati" > "$tmp"\necho "file: $tmp (Ctrl+C per provare)"\nsleep 30', 'Le virgolette singole nel trap rimandano l\'espansione di `$tmp` al momento dell\'uscita.'),
  ],
};
