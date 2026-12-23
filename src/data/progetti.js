// Progetti di scripting: li scrivi tu in Termux. Indizi a scalini, poi la soluzione commentata.
// livello: 1 = poche righe · 2 = un pomeriggio · 3 = impegnativo · 4 = boss
const G = (id, lingua, livello, titolo, prerequisiti, consegna, esempio, indizi, soluzione, prova = '') =>
  ({ id, lingua, livello, titolo, prerequisiti, consegna, esempio, indizi, soluzione, prova });

export const PROGETTI = [
  // ───────────── BASH ─────────────
  G('b01', 'bash', 1, 'Organizza i download', ['L2', 'B3'],
    'Script `ordina.sh CARTELLA` che sposta ogni file in una sottocartella con il nome della sua estensione (`foto.jpg` → `jpg/foto.jpg`). I file senza estensione vanno in `altro/`.',
    '```\n$ ls prova\na.jpg  b.jpg  c.pdf  note\n$ ./ordina.sh prova\n$ ls -R prova\nprova/altro: note\nprova/jpg: a.jpg b.jpg\nprova/pdf: c.pdf\n```',
    ['Ti serve un `for f in "$1"/*` e devi saltare le cartelle (`[ -f "$f" ] || continue`).',
      'L\'estensione si ricava con le espansioni: `${f##*.}` toglie tutto fino all\'ultimo punto. Se il nome non ha punti, il risultato è uguale al nome intero.',
      'Lavora sul nome senza percorso: `nome=$(basename "$f")`. Poi `mkdir -p "$1/$ext"` e `mv`.'],
    `#!/usr/bin/env bash
# ordina.sh — sposta i file in sottocartelle per estensione
dir="\${1:-.}"                      # se non passi niente, la cartella attuale
for f in "$dir"/*; do
  [ -f "$f" ] || continue           # salta le cartelle
  nome=$(basename "$f")
  if [[ "$nome" == *.* ]]; then
    ext="\${nome##*.}"               # tutto dopo l'ultimo punto
  else
    ext="altro"
  fi
  mkdir -p "$dir/$ext"
  mv "$f" "$dir/$ext/"
done`,
    'mkdir prova && touch prova/{a.jpg,b.jpg,c.pdf,note} && ./ordina.sh prova && ls -R prova'),

  G('b02', 'bash', 1, 'Backup con data', ['L5', 'B1'],
    'Script `backup.sh CARTELLA` che crea in `~/backup/` un archivio `NOME-AAAA-MM-GG_HHMM.tar.gz` della cartella, e poi tiene solo i 5 backup più recenti di quella cartella.',
    '```\n$ ./backup.sh ~/lab\nCreato /data/.../home/backup/lab-2026-12-11_1042.tar.gz\n```',
    ['Il nome: `$(basename "$1")-$(date +%Y-%m-%d_%H%M).tar.gz`.',
      'Per i più vecchi: `ls -t ~/backup/lab-*.tar.gz` li elenca dal più nuovo. Ti servono quelli dal sesto in poi: `tail -n +6`.',
      'Unisci con una pipe verso `xargs rm -f` (oppure un while read). Prova prima con `echo` al posto di `rm`!'],
    `#!/usr/bin/env bash
# backup.sh — archivio datato, tiene gli ultimi 5
set -e
src="$1"
[ -d "$src" ] || { echo "Uso: $0 CARTELLA"; exit 1; }
nome=$(basename "$src")
mkdir -p ~/backup
file=~/backup/"$nome-$(date +%Y-%m-%d_%H%M).tar.gz"
tar -czf "$file" -C "$(dirname "$src")" "$nome"
echo "Creato $file"
# tutti i backup di questa cartella, dal più nuovo; dal sesto in poi si cancellano
ls -t ~/backup/"$nome"-*.tar.gz | tail -n +6 | while read -r vecchio; do
  rm -f "$vecchio"
  echo "Tolto $vecchio"
done`,
    './backup.sh ~/lab; ls ~/backup'),

  G('b03', 'bash', 2, 'Ping sweep veloce', ['N3', 'N4', 'B3'],
    'Script `sweep.sh 192.168.1` che fa ping a tutti gli host da .1 a .254 **in parallelo** e stampa solo quelli accesi, in ordine. Usalo solo sulla tua rete di casa.',
    '```\n$ ./sweep.sh 192.168.1\n192.168.1.1\n192.168.1.23\n192.168.1.40\n```',
    ['Un ping per host con un timeout breve: `ping -c 1 -W 1 IP > /dev/null 2>&1 && echo IP`.',
      'Per il parallelo metti la riga dentro `( ... ) &` nel for, e dopo il ciclo `wait` aspetta che finiscano tutti.',
      'L\'output arriva in ordine sparso: passa tutto in `sort -t . -k 4 -n` (ordina numerico sul 4° campo separato da punti).'],
    `#!/usr/bin/env bash
# sweep.sh — ping sweep in parallelo di una /24 (solo reti tue!)
rete="$1"
[ -n "$rete" ] || { echo "Uso: $0 192.168.1"; exit 1; }
for i in $(seq 1 254); do
  (
    ping -c 1 -W 1 "$rete.$i" > /dev/null 2>&1 && echo "$rete.$i"
  ) &
done | sort -t . -k 4 -n
wait`,
    'A casa: ./sweep.sh 192.168.1 (con il prefisso della TUA rete)'),

  G('b05', 'bash', 2, 'Generatore di password', ['L5', 'B2'],
    'Script `pw.sh [LUNGHEZZA]` che genera una password casuale (default 16) con lettere, numeri e simboli, presa da `/dev/urandom`. Con `-n N` ne genera N.',
    '```\n$ ./pw.sh 20\nq7#Lm2!xT9pZ@4vR1k&e\n```',
    ['`/dev/urandom` dà byte casuali infiniti. `tr -dc \'A-Za-z0-9!@#%&\'` **tiene** solo i caratteri che vuoi (-d cancella, -c il complemento).',
      'Taglia alla lunghezza giusta con `head -c 16`. Aggiungi `echo` alla fine per andare a capo.',
      'Per le opzioni usa `getopts "n:"` (B4): i due punti dopo la n vogliono dire "questa opzione vuole un valore", che trovi in `$OPTARG`.'],
    `#!/usr/bin/env bash
# pw.sh — password casuali da /dev/urandom
quante=1
while getopts "n:" opt; do
  case $opt in
    n) quante="$OPTARG" ;;
    *) echo "Uso: $0 [-n QUANTE] [LUNGHEZZA]"; exit 1 ;;
  esac
done
shift $((OPTIND - 1))
lung="\${1:-16}"
for ((i = 0; i < quante; i++)); do
  # LC_ALL=C: tr lavora sui byte, senza problemi di caratteri strani
  LC_ALL=C tr -dc 'A-Za-z0-9!@#%&*' < /dev/urandom | head -c "$lung"
  echo
done`,
    './pw.sh; ./pw.sh -n 3 24'),

  G('b06', 'bash', 3, 'Analizzatore di log', ['L4', 'B3'],
    'Ti do un log di accessi finto (genera con il blocco sotto). Lo script deve stampare: le 5 IP con più richieste, quante risposte 404 ci sono, e le IP che hanno fatto più di 10 tentativi su `/login`.\n```\nfor i in $(seq 1 500); do\n  ip="192.168.1.$((RANDOM % 20 + 1))"\n  path=$(shuf -n1 -e / /index.html /login /admin /img/logo.png)\n  code=$(shuf -n1 -e 200 200 200 404 302)\n  echo "$ip - - [11/Dec/2026] \\"GET $path HTTP/1.1\\" $code 512"\ndone > access.log\n```',
    '```\nTop 5 IP:\n     34 192.168.1.7\n     ...\n404: 98\nSospetti su /login:\n192.168.1.3 (14)\n```',
    ['Il campo 1 (separato da spazi) è l\'IP: `cut -d" " -f1`. Poi lo schema di L4: `sort | uniq -c | sort -nr | head -5`.',
      'I 404: il codice sta nel campo 8 (`awk \'{print $8}\'`), oppure `grep -c \'" 404 \'`.',
      'Per /login: prima `grep "GET /login "`, poi conta per IP come prima, poi tieni solo i conteggi > 10 con `awk \'$1 > 10\'`.'],
    `#!/usr/bin/env bash
# logscan.sh — statistiche veloci su un access.log
log="\${1:-access.log}"
echo "Top 5 IP:"
cut -d" " -f1 "$log" | sort | uniq -c | sort -nr | head -5
echo "404: $(awk '$8 == 404' "$log" | wc -l)"
echo "Sospetti su /login:"
grep 'GET /login ' "$log" | cut -d" " -f1 | sort | uniq -c \\
  | awk '$1 > 10 { print $2 " (" $1 ")" }'`,
    './logscan.sh access.log'),

  G('b07', 'bash', 3, 'Controllo integrità dei file', ['L5', 'B3', 'B4'],
    'Script `integrita.sh crea CARTELLA` che salva lo SHA-256 di ogni file in `hash.txt`, e `integrita.sh verifica CARTELLA` che segnala file **modificati**, **nuovi** e **spariti**. È l\'idea dei sistemi anti-intrusione come AIDE.',
    '```\n$ ./integrita.sh crea ~/lab\n$ echo x >> ~/lab/note.txt\n$ ./integrita.sh verifica ~/lab\nMODIFICATO: /.../lab/note.txt\n```',
    ['Creazione: `find "$dir" -type f -exec sha256sum {} + > hash.txt` (salva hash.txt fuori dalla cartella controllata!).',
      'Modificati e spariti: `sha256sum -c --quiet hash.txt` stampa le righe che non tornano (FAILED, o "No such file").',
      'Nuovi: confronta l\'elenco attuale dei file con quello salvato (`cut -c 67-` toglie l\'hash). `comm -13 vecchi nuovi` mostra le righe solo nel secondo (entrambi ordinati).'],
    `#!/usr/bin/env bash
# integrita.sh — crea/verifica un archivio di hash
azione="$1"; dir="$2"
db=~/.integrita-$(basename "$dir").txt
case "$azione" in
  crea)
    find "$dir" -type f -exec sha256sum {} + | sort -k 2 > "$db"
    echo "Salvati $(wc -l < "$db") hash in $db" ;;
  verifica)
    # modificati e spariti
    sha256sum -c --quiet "$db" 2>/dev/null | sed 's/: FAILED.*/ → MODIFICATO o SPARITO/'
    # nuovi
    comm -13 <(cut -c 67- "$db" | sort) <(find "$dir" -type f | sort) | sed 's/^/NUOVO: /' ;;
  *) echo "Uso: $0 crea|verifica CARTELLA"; exit 1 ;;
esac`,
    './integrita.sh crea ~/lab; echo x >> ~/lab/diario.log; touch ~/lab/nuovo; ./integrita.sh verifica ~/lab'),

  // ───────────── PYTHON ─────────────
  G('p01', 'python', 1, 'Convertitore di basi', ['N2', 'P1'],
    'Script che chiede un numero scritto in qualunque formato (`200`, `0xC8`, `0b11001000`) e lo stampa in decimale, binario a 8 bit (o più) ed esadecimale. **Senza** usare `int(x, 0)`.',
    '```\nNumero: 0xC8\ndec 200 · bin 11001000 · hex C8\n```',
    ['Riconosci il prefisso con `startswith("0x")` / `"0b"`, poi `int(resto, 16)` o `int(resto, 2)`.',
      'Per stampare: `format(n, "08b")` (binario, almeno 8 cifre con gli zeri) e `format(n, "X")` (esadecimale maiuscolo).',
      'Gestisci l\'input sbagliato con try/except ValueError.'],
    `# basi.py — da qualunque base a tutte le altre
x = input("Numero: ").strip().lower()
try:
    if x.startswith("0x"):
        n = int(x[2:], 16)
    elif x.startswith("0b"):
        n = int(x[2:], 2)
    else:
        n = int(x)
except ValueError:
    print("Non è un numero valido")
else:
    print(f"dec {n} · bin {format(n, '08b')} · hex {format(n, 'X')}")`,
    'python basi.py'),

  G('p02', 'python', 1, 'Quiz di subnetting in Python', ['N3', 'P3'],
    'Un quiz da terminale: genera un IP casuale con un /n casuale, chiede indirizzo di rete e broadcast, corregge e tiene il punteggio su 5 domande. Usa il modulo `ipaddress` per avere le risposte giuste.',
    '```\n1) 10.4.77.130/27 — rete? 10.4.77.128\n   giusto! broadcast? 10.4.77.159\n   giusto!\n...\nPunteggio: 9/10\n```',
    ['IP casuale: `".".join(str(random.randint(0, 255)) for _ in range(4))`; prefisso `random.randint(16, 30)`.',
      '`net = ipaddress.ip_network(f"{ip}/{p}", strict=False)` → `net.network_address` e `net.broadcast_address`.',
      'Confronta `input().strip() == str(net.network_address)`.'],
    `# quizsubnet.py
import ipaddress, random

punti = 0
for i in range(1, 6):
    ip = ".".join(str(random.randint(1, 254)) for _ in range(4))
    p = random.randint(16, 30)
    net = ipaddress.ip_network(f"{ip}/{p}", strict=False)
    for cosa, giusta in (("rete", net.network_address), ("broadcast", net.broadcast_address)):
        r = input(f"{i}) {ip}/{p} — {cosa}? ").strip()
        if r == str(giusta):
            print("   giusto!")
            punti += 1
        else:
            print(f"   no, era {giusta}")
print(f"Punteggio: {punti}/10")`,
    'python quizsubnet.py'),


  G('p03', 'python', 2, 'Decodificatore a cipolla', ['L5', 'P2', 'P3'],
    'Script che riceve una stringa codificata più volte (base64, esadecimale, ROT13 in qualsiasi ordine) e la "sbuccia" uno strato alla volta, stampando ogni passaggio, finché ottiene testo leggibile.',
    '```\n$ python cipolla.py "NzI2NTc0NjU="\nbase64 → 72657465\nhex    → rete\n```',
    ['Scrivi una funzione per ogni decodifica che restituisce il risultato oppure None se fallisce (try/except intorno a `base64.b64decode(s, validate=True)` e `bytes.fromhex(s)`).',
      'Riconosci il "testo leggibile": tutti i caratteri sono stampabili (`str.isprintable()`) e magari c\'è almeno una vocale.',
      'Ciclo: prova hex prima di base64 (una stringa hex è spesso anche base64 valido!), poi base64, e ROT13 solo alla fine se il risultato "sembra" una parola.'],
    `# cipolla.py — toglie strati di codifica uno alla volta
import base64, codecs, sys

def da_hex(s):
    try:
        return bytes.fromhex(s).decode()
    except (ValueError, UnicodeDecodeError):
        return None

def da_b64(s):
    try:
        return base64.b64decode(s, validate=True).decode()
    except (ValueError, UnicodeDecodeError):
        return None

s = sys.argv[1]
for _ in range(20):                     # limite di sicurezza
    for nome, f in (("hex", da_hex), ("base64", da_b64)):
        r = f(s)
        if r and r.isprintable():
            print(f"{nome:6} → {r}")
            s = r
            break
    else:
        break                           # nessuna decodifica ha funzionato
print("risultato:", s, "| in ROT13:", codecs.decode(s, "rot13"))`,
    'python cipolla.py "$(echo -n rete | xxd -p | base64)"'),

  G('p04', 'python', 2, 'Calcolatrice di subnet da riga di comando', ['N3', 'P3', 'P4'],
    'Script `subnet.py 192.168.3.133/26` che stampa maschera, rete, broadcast, primo e ultimo host, numero di host, e la maschera in binario. Con `--dividi N` divide la rete in N sottoreti uguali. Usa argparse e fai i calcoli **a mano** con i bit (poi confronta con ipaddress).',
    '```\n$ python subnet.py 192.168.3.133/26\nmaschera  255.255.255.192  (11111111.11111111.11111111.11000000)\nrete      192.168.3.128\nbroadcast 192.168.3.191\nhost      192.168.3.129 – 192.168.3.190 (62)\n```',
    ['Riusa le funzioni di P3 (`ip_a_int`, `int_a_ip`): maschera = `(0xFFFFFFFF << (32 - p)) & 0xFFFFFFFF`.',
      'Broadcast = rete | (~maschera & 0xFFFFFFFF). Binario puntato: `format(m, "032b")` e poi tagli ogni 8 caratteri.',
      'Per `--dividi N`: il nuovo prefisso è p + log2(N) (N potenza di 2); ogni sottorete è grande 2^(32 − nuovo_p).'],
    `# subnet.py — calcolatrice di subnet fatta con i bit
import argparse, math

def ip_a_int(ip):
    a, b, c, d = (int(x) for x in ip.split("."))
    return (a << 24) | (b << 16) | (c << 8) | d

def int_a_ip(n):
    return ".".join(str((n >> s) & 255) for s in (24, 16, 8, 0))

ap = argparse.ArgumentParser(description="Calcolatrice di subnet")
ap.add_argument("cidr", help="es. 192.168.3.133/26")
ap.add_argument("--dividi", type=int, help="dividi in N sottoreti (potenza di 2)")
a = ap.parse_args()

ip, p = a.cidr.split("/"); p = int(p)
m = (0xFFFFFFFF << (32 - p)) & 0xFFFFFFFF
rete = ip_a_int(ip) & m
bc = rete | (~m & 0xFFFFFFFF)
b = format(m, "032b")
print(f"maschera  {int_a_ip(m)}  ({'.'.join(b[i:i+8] for i in range(0, 32, 8))})")
print(f"rete      {int_a_ip(rete)}")
print(f"broadcast {int_a_ip(bc)}")
if p <= 30:
    print(f"host      {int_a_ip(rete + 1)} – {int_a_ip(bc - 1)} ({bc - rete - 1})")
if a.dividi:
    q = p + int(math.log2(a.dividi))
    dim = 2 ** (32 - q)
    for i in range(a.dividi):
        r = rete + i * dim
        print(f"/{q}: {int_a_ip(r)} – {int_a_ip(r + dim - 1)}")`,
    'python subnet.py 192.168.3.133/26 --dividi 4'),

  G('p05', 'python', 2, 'Analizzatore di log in Python', ['L4', 'P2', 'P3'],
    'Stesso log di "Analizzatore di log" (Bash): in Python, stampa le 5 IP più attive, quante risposte per ogni codice (200, 302, 404) e le pagine più richieste. Poi salva un riassunto in `report.json`.',
    '```\nTop IP: 192.168.1.7 (34), ...\nCodici: {"200": 301, "404": 98, "302": 101}\n```',
    ['Leggi riga per riga e dividi con `split()`: l\'IP è l\'elemento 0, il percorso il 5, il codice il 7.',
      '`collections.Counter` fa i conteggi: `c[ip] += 1`, poi `c.most_common(5)`.',
      '`json.dump(dizionario, f, indent=2)` per il report.'],
    `# logscan.py
import json, sys
from collections import Counter

ip, codici, pagine = Counter(), Counter(), Counter()
with open(sys.argv[1] if len(sys.argv) > 1 else "access.log") as f:
    for riga in f:
        parti = riga.split()
        if len(parti) < 8:
            continue                     # riga malformata
        ip[parti[0]] += 1
        pagine[parti[5]] += 1
        codici[parti[7]] += 1

print("Top IP:", ", ".join(f"{k} ({v})" for k, v in ip.most_common(5)))
print("Codici:", dict(codici))
print("Pagine:", pagine.most_common(3))
with open("report.json", "w") as f:
    json.dump({"ip": ip.most_common(5), "codici": codici, "pagine": pagine.most_common(5)}, f, indent=2)`,
    'python logscan.py access.log && cat report.json'),

  G('p06', 'python', 2, 'Controllo robustezza password', ['P2', 'P4'],
    'Script che valuta una password (letta con `getpass`, così non si vede): lunghezza, tipi di caratteri, ripetizioni, parole comuni da una piccola lista. Calcola anche l\'**entropia** stimata in bit e quanto tempo servirebbe a provare tutte le combinazioni a un miliardo di tentativi al secondo.',
    '```\nPassword: \nlunghezza 12 · minuscole, numeri · entropia ≈ 62 bit\ntutte le combinazioni: circa 146 anni\n```',
    ['Dimensione dell\'alfabeto: 26 se ci sono minuscole, +26 maiuscole, +10 cifre, +32 simboli.',
      'Entropia = lunghezza × log2(alfabeto). Combinazioni = 2^entropia.',
      'Tempo in secondi = combinazioni / 1e9; convertilo in anni dividendo per 31.536.000.'],
    `# robustezza.py
import getpass, math, string

COMUNI = {"password", "123456", "qwerty", "admin", "juventus", "ciao", "andrea"}
pw = getpass.getpass("Password: ")

alfabeto = 0
tipi = []
for nome, insieme, n in (("minuscole", string.ascii_lowercase, 26),
                         ("maiuscole", string.ascii_uppercase, 26),
                         ("numeri", string.digits, 10),
                         ("simboli", string.punctuation, 32)):
    if any(c in insieme for c in pw):
        alfabeto += n
        tipi.append(nome)

bit = len(pw) * math.log2(alfabeto) if alfabeto else 0
anni = 2 ** bit / 1e9 / 31_536_000
print(f"lunghezza {len(pw)} · {', '.join(tipi)} · entropia ≈ {bit:.0f} bit")
print(f"tutte le combinazioni: circa {anni:,.0f} anni" if anni >= 1 else "meno di un anno: troppo debole")
if pw.lower() in COMUNI or any(p in pw.lower() for p in COMUNI):
    print("attenzione: contiene una parola comune (i dizionari la trovano subito)")`,
    'python robustezza.py'),

  G('p07', 'python', 3, 'Flashcard da terminale', ['P2', 'P3'],
    'Programma che legge un file di flashcard nel formato di Quizlet (domanda, tab, risposta, una per riga), te le fa in ordine casuale, ti fa autovalutare (s/n) e salva in un JSON quali sbagli, così la volta dopo ripropone prima quelle.',
    '```\n$ python flash.py flashcard-L1.txt\nCosa fa touch?\n(Invio per la risposta)\n→ Crea un file vuoto o ne aggiorna la data\nGiusta? [s/n] s\n```',
    ['`domanda, risposta = riga.rstrip("\\n").split("\\t", 1)`; salta le righe senza tab.',
      'Stato in un JSON accanto al file: `{domanda: numero_errori}`. Ordina le carte per errori decrescenti, poi `random.shuffle` dentro ogni gruppo (o semplicemente: shuffle e poi `sort` stabile per errori).',
      'Alla fine: se giusta, errori − 1 (minimo 0); se sbagliata, + 1. Salva con json.dump.'],
    `# flash.py — flashcard Quizlet nel terminale
import json, random, sys
from pathlib import Path

file = Path(sys.argv[1])
stato_file = file.with_suffix(".stato.json")
stato = json.loads(stato_file.read_text()) if stato_file.exists() else {}

carte = []
for riga in file.read_text(encoding="utf-8").splitlines():
    if "\\t" in riga:
        carte.append(riga.split("\\t", 1))

random.shuffle(carte)
carte.sort(key=lambda c: stato.get(c[0], 0), reverse=True)   # le più sbagliate prima

giuste = 0
for domanda, risposta in carte:
    input(f"\\n{domanda}\\n(Invio per la risposta)")
    print("→", risposta)
    ok = input("Giusta? [s/n] ").strip().lower() == "s"
    giuste += ok
    stato[domanda] = max(0, stato.get(domanda, 0) + (-1 if ok else 1))

stato_file.write_text(json.dumps(stato, ensure_ascii=False, indent=1))
print(f"\\n{giuste}/{len(carte)} giuste")`,
    'python flash.py flashcard-L1.txt'),

  G('p08', 'python', 4, 'Mini shell', ['L7', 'P3', 'P4'],
    'Scrivi una piccola shell in Python: mostra un prompt con la cartella attuale, esegue i comandi con `subprocess`, gestisce da sola `cd`, `exit` e `history`, e supporta una pipe singola (`ls | grep txt`). Capirai cosa fa bash ogni volta che premi Invio.',
    '```\n~/lab $ ls | grep txt\nnote.txt\n~/lab $ cd ..\n~ $ history\n1 ls | grep txt\n2 cd ..\n```',
    ['`cd` non può essere un comando esterno (cambierebbe la cartella di un processo figlio, non la tua): gestiscilo con `os.chdir`. Stessa cosa per `exit`.',
      '`shlex.split(riga)` divide la riga come farebbe la shell, rispettando le virgolette.',
      'Pipe: dividi su `|`, lancia il primo con `stdout=subprocess.PIPE` e passa `p1.stdout` come `stdin` del secondo.'],
    `# minishell.py — una shell giocattolo
import os, shlex, subprocess

storia = []
while True:
    cartella = os.getcwd().replace(os.path.expanduser("~"), "~")
    try:
        riga = input(f"{cartella} $ ").strip()
    except EOFError:                      # Ctrl+D
        break
    if not riga:
        continue
    storia.append(riga)
    pezzi = [shlex.split(p) for p in riga.split("|")]
    cmd = pezzi[0]
    if cmd[0] == "exit":
        break
    if cmd[0] == "cd":
        try:
            os.chdir(os.path.expanduser(cmd[1] if len(cmd) > 1 else "~"))
        except OSError as e:
            print("cd:", e.strerror)
        continue
    if cmd[0] == "history":
        for i, r in enumerate(storia, 1):
            print(i, r)
        continue
    try:
        if len(pezzi) == 1:
            subprocess.run(cmd)
        else:                             # una sola pipe
            p1 = subprocess.Popen(pezzi[0], stdout=subprocess.PIPE)
            subprocess.run(pezzi[1], stdin=p1.stdout)
            p1.wait()
    except FileNotFoundError:
        print(f"{cmd[0]}: command not found")`,
    'python minishell.py'),
];
