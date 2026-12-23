import { S, W, C, P } from './aiuti.js';

// Fase 4 — Python, P1–P5

export const P1 = {
  id: 'P1', titolo: 'Fondamenta', sfida: '—',
  sommario: 'Tipi, variabili, input e output, condizioni, cicli.',
  termux: '`pkg install python` (una volta). Poi `python` apre la console interattiva (`exit()` o Ctrl+D per uscire) e `python file.py` esegue un file. Su Termux `python` e `python3` sono lo stesso programma.',
  promemoria: [
    P('Tipi e variabili',
      'Python non vuole il tipo: lo capisce dal valore. L\'**indentazione** (4 spazi) è sintassi, non estetica.',
      [['int', '42 · numeri interi'], ['float', '3.14 · con la virgola (si scrive col punto)'], ['str', '"ciao" · testo'], ['bool', 'True / False'], ['type(x)', 'che tipo è'], ['int("5")', 'da testo a numero'], ['str(5)', 'da numero a testo'], ['7 / 2 → 3.5', 'divisione vera'], ['7 // 2 → 3', 'divisione intera'], ['7 % 2 → 1', 'resto'], ['2 ** 10 → 1024', 'potenza'], ['print(f"Ho {anni} anni")', 'f-string: valori dentro il testo'], ['input("Nome: ")', 'chiede un testo (sempre str!)']]),
    P('Condizioni e cicli',
      '```\nif x > 10:\n    print("grande")\nelif x > 5:\n    print("medio")\nelse:\n    print("piccolo")\n\nfor i in range(5):     # 0 1 2 3 4\n    print(i)\n\nwhile n > 0:\n    n -= 1\n```',
      [['== != < > <= >=', 'confronti'], ['and or not', 'logica'], ['range(5)', '0..4'], ['range(2, 10, 2)', '2 4 6 8'], ['break / continue', 'esci / salta il giro']]),
  ],
  previsioni: [
    S('`eta = input("Età: ")` e scrivi 17. Poi `eta + 1`. Cosa succede?', ['*TypeError: non puoi sommare str e int', '18', '171', '17'], '`input` restituisce sempre testo. Serve `int(input(...))`.'),
    S('`print(7 / 2, 7 // 2, 7 % 2)` stampa...', ['*3.5 3 1', '3 3 1', '3.5 3.5 1', '3 3.5 1'], '`/` divisione vera (float), `//` intera, `%` resto.'),
    S('`for i in range(3): print(i)` stampa...', ['*0 1 2', '1 2 3', '0 1 2 3', '3'], 'range(n) parte da 0 e si ferma PRIMA di n.'),
    S('`print("3" * 3)` stampa...', ['*333', '9', 'Errore', '3 3 3'], 'Stringa × intero = ripetizione. "3" + 3 invece sarebbe un errore.'),
    S('Cosa c\'è di sbagliato?\n```\nif x > 5:\nprint("grande")\n```', ['*Manca l\'indentazione: IndentationError', 'Mancano le parentesi nell\'if', 'Manca il punto e virgola', 'Niente'], 'Il blocco dentro l\'if deve essere rientrato (4 spazi).'),
    S('`print(0.1 + 0.2 == 0.3)` stampa...', ['*False', 'True', 'Errore', '0.3'], 'I float sono approssimati in binario: 0.1 + 0.2 = 0.30000000000000004. Collegamento diretto con N2: non tutto si scrive esatto in base 2.'),
    W('Scrivi la f-string che stampa `Ciao Andrea, hai 18 anni` usando le variabili `nome` e `eta` (solo il print).', ['print(f"Ciao {nome}, hai {eta} anni")', "print(f'Ciao {nome}, hai {eta} anni')"], 'La `f` davanti e i valori tra graffe.', { confronto: 'esatto' }),
  ],
  compiti: [
    C('Console interattiva', 'Apri `python` in Termux e usalo come calcolatrice: 2 alla 32, quanti host in una /26 (2**6 - 2), 0xC8 e `bin(200)`, `hex(200)`, `int("11001000", 2)`.', 'Python fa le conversioni di N2 al volo.', 'python\n>>> 2 ** 32\n>>> 2 ** 6 - 2\n>>> 0xC8\n>>> bin(200), hex(200)\n>>> int("11001000", 2)\n>>> exit()', 'Usalo per verificare gli esercizi di carta della Palestra.', { dove: 'termux' }),
    C('Tabelline', 'Script che chiede un numero e stampa la sua tabellina da 1 a 10 nel formato `7 x 3 = 21`.', 'Dieci righe.', 'n = int(input("Numero: "))\nfor i in range(1, 11):\n    print(f"{n} x {i} = {n * i}")', 'range(1, 11) va da 1 a 10.'),
    C('FizzBuzz', 'Classico dei colloqui: stampa i numeri da 1 a 30, ma al posto dei multipli di 3 scrivi "Fizz", dei multipli di 5 "Buzz", dei multipli di entrambi "FizzBuzz".', '1, 2, Fizz, 4, Buzz, Fizz, ..., 14, FizzBuzz, ...', 'for i in range(1, 31):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)', 'L\'ordine dei controlli conta: il caso 15 va prima, altrimenti vince il 3.'),
    C('Da decimale a binario, a mano', 'Senza usare `bin()`: script che converte un numero in binario con il metodo delle divisioni per 2 (si tengono i resti, letti al contrario).', '200 → 11001000', 'n = int(input("Numero: "))\nrisultato = ""\nwhile n > 0:\n    risultato = str(n % 2) + risultato\n    n = n // 2\nprint(risultato or "0")', 'Stesso metodo dei generatori della Palestra. Prova a cambiare 2 in 16 (servono le lettere A–F).'),
  ],
};

export const P2 = {
  id: 'P2', titolo: 'Strutture dati', sfida: '—',
  sommario: 'Liste, dizionari, insiemi, tuple, stringhe a fondo.',
  termux: 'Tutto uguale.',
  promemoria: [
    P('Liste e dizionari',
      '**Lista**: sequenza ordinata e modificabile `[1, 2, 3]`. **Dizionario**: coppie chiave → valore `{"ssh": 22}`. **Set**: senza doppioni né ordine `{1, 2}`. **Tupla**: come una lista ma immutabile `(1, 2)`.',
      [['l.append(x)', 'aggiunge in fondo'], ['l[0], l[-1]', 'primo, ultimo'], ['l[1:3]', 'dal secondo al terzo (slice)'], ['len(l)', 'lunghezza'], ['sorted(l)', 'copia ordinata'], ['x in l', 'c\'è?'], ['[x*2 for x in l]', 'list comprehension'], ['d["ssh"]', 'valore della chiave (KeyError se non c\'è)'], ['d.get("ftp", 0)', 'con valore di riserva'], ['d.items()', 'coppie (chiave, valore)'], ['set(l)', 'toglie i doppioni']]),
    P('Stringhe',
      '',
      [['s.split(",")', 'divide in una lista'], ['",".join(l)', 'unisce una lista'], ['s.strip()', 'toglie spazi e a capo ai lati'], ['s.lower() / s.upper()', 'minuscolo / maiuscolo'], ['s.replace("a", "b")', 'sostituisce'], ['s.startswith("#")', 'inizia con?'], ['s[::-1]', 'al contrario'], ['ord("A") → 65', 'codice ASCII'], ['chr(65) → "A"', 'carattere dal codice']]),
  ],
  previsioni: [
    S('`l = [10, 20, 30, 40]`. Cosa vale `l[1:3]`?', ['*[20, 30]', '[10, 20, 30]', '[20, 30, 40]', '[10, 20]'], 'Lo slice prende dall\'indice 1 (incluso) al 3 (escluso). Gli indici partono da 0.'),
    S('`"192.168.1.10".split(".")` restituisce...', ['*["192", "168", "1", "10"]', '[192, 168, 1, 10]', '"192 168 1 10"', '4'], 'split dà una lista di **stringhe**. Per i numeri: `[int(x) for x in ip.split(".")]`.'),
    S('`d = {"ssh": 22}`. Cosa fa `d["http"]`?', ['*KeyError', 'None', '0', '80'], 'La chiave non c\'è. `d.get("http")` restituirebbe None senza errore.'),
    S('`len(set([1, 2, 2, 3, 3, 3]))` vale...', ['*3', '6', '2', '1'], 'Il set tiene un solo esemplare di ogni valore: {1, 2, 3}. È l\'equivalente di `sort | uniq`.'),
    S('`print("".join(chr(ord(c) + 1) for c in "HAL"))` stampa...', ['*IBM', 'HAL', 'GBK', 'Errore'], 'Ogni lettera avanza di 1 nel codice ASCII. È un cifrario di Cesare con spostamento 1 (e un riferimento a 2001: Odissea nello spazio).'),
    W('Scrivi l\'espressione che inverte la stringa `s`.', ['s[::-1]'], 'Slice con passo -1.', { confronto: 'esatto' }),
  ],
  compiti: [
    C('Contatore di parole', 'Script che chiede una frase e stampa ogni parola con quante volte compare, dalla più frequente.', '"la la casa la rossa" → la 3, casa 1, rossa 1.', 'frase = input("Frase: ").lower().split()\nconta = {}\nfor p in frase:\n    conta[p] = conta.get(p, 0) + 1\nfor parola, n in sorted(conta.items(), key=lambda x: x[1], reverse=True):\n    print(parola, n)', 'È `sort | uniq -c | sort -nr` di L4, in Python. Esiste anche `collections.Counter`.'),
    C('Cesare e ROT13', 'Funzione `cesare(testo, k)` che sposta ogni lettera di k posizioni (solo lettere, mantenendo maiuscole e minuscole). Con k = 13 è ROT13: verifica che applicata due volte torni il testo.', '`cesare("Ciao", 13)` → "Pvnb".', 'def cesare(testo, k):\n    out = ""\n    for c in testo:\n        if c.isupper():\n            out += chr((ord(c) - 65 + k) % 26 + 65)\n        elif c.islower():\n            out += chr((ord(c) - 97 + k) % 26 + 97)\n        else:\n            out += c\n    return out\n\nprint(cesare("Ciao", 13))\nprint(cesare(cesare("Ciao", 13), 13))', '`% 26` fa ricominciare dalla A dopo la Z. Con k negativo decifri.'),
    C('Porte famose', 'Crea un dizionario porta → servizio (almeno 10). Lo script chiede una porta e dice il servizio, oppure "sconosciuta". Bonus: se scrivi un nome di servizio, dice la porta.', '22 → ssh; "https" → 443.', 'porte = {21: "ftp", 22: "ssh", 23: "telnet", 25: "smtp", 53: "dns",\n         80: "http", 110: "pop3", 443: "https", 3306: "mysql", 3389: "rdp"}\nx = input("Porta o servizio: ").strip().lower()\nif x.isdigit():\n    print(porte.get(int(x), "sconosciuta"))\nelse:\n    inverso = {v: k for k, v in porte.items()}\n    print(inverso.get(x, "sconosciuto"))', '`{v: k for ...}` è una dict comprehension: inverte il dizionario.'),
  ],
};

export const P3 = {
  id: 'P3', titolo: 'Funzioni, moduli, file, errori', sfida: '—',
  sommario: 'def, return, import, try/except, leggere e scrivere file.',
  termux: 'I file che crei con Python stanno dove lo lanci (di solito la home). Per leggerli da altre app: `termux-setup-storage` e lavora in `~/storage/shared`.',
  promemoria: [
    P('Funzioni e moduli',
      '```\ndef area(base, altezza=1):\n    return base * altezza\n```\n`return` restituisce il valore (diverso da bash!). `import modulo` usa codice già scritto.',
      [['import os', 'sistema operativo'], ['import sys', 'sys.argv = argomenti dello script'], ['import random', 'random.randint(1, 10)'], ['import math', 'math.sqrt, math.log2'], ['import hashlib', 'hash (P4)'], ['import json', 'leggere e scrivere JSON'], ['from pathlib import Path', 'percorsi comodi'], ['if __name__ == "__main__":', 'codice che parte solo se lanci il file direttamente']]),
    P('File ed errori',
      '```\nwith open("note.txt") as f:        # lettura\n    for riga in f:\n        print(riga.strip())\n\nwith open("out.txt", "w") as f:    # "w" sovrascrive, "a" aggiunge\n    f.write("ciao\\n")\n\ntry:\n    n = int(input("Numero: "))\nexcept ValueError:\n    print("Non è un numero")\n```\n`with` chiude il file da solo anche in caso di errore.'),
  ],
  previsioni: [
    S('Una funzione senza `return` restituisce...', ['*None', '0', 'L\'ultimo valore calcolato', 'Errore'], 'Se non c\'è return, Python restituisce None.'),
    S('`open("note.txt", "w")` su un file che contiene 100 righe. Cosa succede alle righe?', ['*Spariscono: "w" svuota il file', 'Restano, si scrive in fondo', 'Errore: il file esiste', 'Si crea note2.txt'], 'Come `>` in bash. Per aggiungere: modo "a", come `>>`.'),
    S('`int("ciao")` solleva...', ['*ValueError', 'TypeError', 'KeyError', 'Niente, restituisce 0'], 'Il tipo è giusto (stringa), il valore no. Lo catturi con `except ValueError`.'),
    S('`python script.py uno due`: cosa contiene `sys.argv`?', ['*["script.py", "uno", "due"]', '["uno", "due"]', '2', '"uno due"'], 'Come in bash: `sys.argv[0]` è il nome dello script, poi gli argomenti.'),
    S('Perché si legge un file con `for riga in f` invece di `f.read()`?', ['*Riga per riga non carica tutto il file in memoria', 'È l\'unico modo', 'read() non esiste', 'Per avere i numeri di riga'], 'Su un log da 2 GB fa una bella differenza. Ogni riga finisce con "\\n": per questo `.strip()`.'),
  ],
  compiti: [
    C('grep fatto in casa', 'Script `cerca.py PAROLA FILE` che stampa le righe del file che contengono la parola, con il numero di riga davanti. Se il file non esiste, messaggio chiaro e niente traceback.', 'Come `grep -n parola file`.', 'import sys\n\nif len(sys.argv) != 3:\n    print("Uso: python cerca.py PAROLA FILE")\n    sys.exit(1)\nparola, nome = sys.argv[1], sys.argv[2]\ntry:\n    with open(nome) as f:\n        for n, riga in enumerate(f, start=1):\n            if parola in riga:\n                print(f"{n}: {riga.rstrip()}")\nexcept FileNotFoundError:\n    print(f"{nome}: file non trovato")\n    sys.exit(1)', '`enumerate` dà indice e valore insieme. Prova con `-i`: `parola.lower() in riga.lower()`.'),
    C('Diario', 'Script che chiede una frase e la aggiunge a `diario.txt` con data e ora davanti. Con l\'argomento `leggi` stampa invece tutto il diario.', 'Ogni esecuzione aggiunge una riga tipo `2026-12-11 10:42 | frase`.', 'import sys\nfrom datetime import datetime\n\nif len(sys.argv) > 1 and sys.argv[1] == "leggi":\n    with open("diario.txt") as f:\n        print(f.read())\nelse:\n    frase = input("Oggi: ")\n    ora = datetime.now().strftime("%Y-%m-%d %H:%M")\n    with open("diario.txt", "a") as f:\n        f.write(f"{ora} | {frase}\\n")', 'Il modo "a" aggiunge senza cancellare. Bonus: gestisci il caso in cui il diario ancora non esiste.'),
    C('Modulo tuo', 'Crea `reti.py` con le funzioni `ip_a_int(ip)`, `int_a_ip(n)` e `rete(ip, prefisso)` (usa la maschera). In un secondo file fai `from reti import rete` e calcola la rete di 192.168.3.133/26.', '`192.168.3.128`', 'def ip_a_int(ip):\n    a, b, c, d = (int(x) for x in ip.split("."))\n    return (a << 24) | (b << 16) | (c << 8) | d\n\ndef int_a_ip(n):\n    return ".".join(str((n >> s) & 255) for s in (24, 16, 8, 0))\n\ndef rete(ip, p):\n    maschera = (0xFFFFFFFF << (32 - p)) & 0xFFFFFFFF\n    return int_a_ip(ip_a_int(ip) & maschera)\n\n# main.py\n# from reti import rete\n# print(rete("192.168.3.133", 26))', '`<<` sposta i bit a sinistra, `&` è l\'AND bit a bit: è il calcolo che fai su carta in N3, fatto con le operazioni sui bit.'),
  ],
};

export const P4 = {
  id: 'P4', titolo: 'Python per la sicurezza', sfida: 'Progetti',
  sommario: 'socket, requests, hashlib, argparse, subprocess.',
  termux: 'socket e hashlib ci sono già. requests: `pip install requests` (con internet). Sul loopback puoi provare tutto offline.',
  promemoria: [
    P('Moduli utili',
      '',
      [['socket.create_connection((host, porta), timeout=1)', 'apre una connessione TCP'], ['s.sendall(b"...") / s.recv(1024)', 'manda e ricevi byte'], ['hashlib.sha256(b"testo").hexdigest()', 'hash SHA-256'], ['hashlib.md5(...)', 'MD5'], ['"testo".encode()', 'da str a bytes'], ['b"..".decode()', 'da bytes a str'], ['base64.b64encode(b"..")', 'base64'], ['requests.get(url)', 'HTTP GET (r.status_code, r.text, r.headers)'], ['argparse.ArgumentParser()', 'opzioni da riga di comando con --help gratis'], ['subprocess.run(["ls", "-l"], capture_output=True, text=True)', 'lancia un comando']]),
    P('str e bytes',
      'In rete e negli hash si usano i **bytes** (`b"ciao"`), non le stringhe. `.encode()` va da str a bytes, `.decode()` torna indietro. Un errore classico è mandare una str a `sendall`.'),
  ],
  previsioni: [
    S('`hashlib.sha256("ciao")` dà errore. Perché?', ['*Vuole bytes: `"ciao".encode()` o `b"ciao"`', 'sha256 non esiste', 'Manca hexdigest', 'La stringa è troppo corta'], 'Gli hash lavorano sui byte. Poi `.hexdigest()` per averlo in esadecimale.'),
    S('Uno SHA-256 in esadecimale quanti caratteri ha?', ['*64', '256', '32', '128'], '256 bit / 4 bit per cifra hex = 64. Un MD5 (128 bit) ne ha 32: ecco come si riconosce a occhio.'),
    S('`socket.create_connection(("127.0.0.1", 9999), timeout=1)` su una porta chiusa solleva...', ['*ConnectionRefusedError', 'TimeoutError sempre', 'Niente, restituisce None', 'KeyError'], 'Porta chiusa = il sistema risponde RST → connessione rifiutata. Un timeout invece fa pensare a "filtered" (N8).'),
    S('Perché non si salvano le password in chiaro ma come hash (con sale)?', ['*Se rubano il database, non hanno direttamente le password', 'Occupano meno spazio', 'Sono più veloci da leggere', 'Per legge si usa base64'], 'Per controllare la password si rifà l\'hash di quella inserita e si confrontano. Il sale rende inutili le tabelle precalcolate.'),
    S('`argparse` ti dà gratis...', ['*L\'opzione `-h/--help` e i controlli sugli argomenti', 'La connessione a internet', 'L\'interfaccia grafica', 'La colorazione'], 'Uno script con argparse si comporta come un comando Linux vero.'),
  ],
  compiti: [
    C('Hash di un file', 'Script `hash.py FILE` che stampa MD5, SHA-1 e SHA-256 del file. Confronta con `sha256sum FILE`.', 'L\'SHA-256 coincide con quello di sha256sum.', 'import hashlib, sys\n\nwith open(sys.argv[1], "rb") as f:\n    dati = f.read()\nfor nome in ("md5", "sha1", "sha256"):\n    print(nome, hashlib.new(nome, dati).hexdigest())', '`"rb"` = lettura binaria: vuoi i byte esatti. Per file enormi si legge a blocchi con `h.update()`.'),
    C('Client e server TCP', 'Scrivi un server che ascolta sulla 5000 del loopback e risponde in maiuscolo a quello che riceve. Provalo con `nc 127.0.0.1 5000`.', 'Scrivi "ciao" in nc, ricevi "CIAO".', 'import socket\n\nserver = socket.socket()\nserver.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)\nserver.bind(("127.0.0.1", 5000))\nserver.listen()\nprint("in ascolto sulla 5000")\nconn, ind = server.accept()\nprint("connesso:", ind)\nwhile True:\n    dati = conn.recv(1024)\n    if not dati:\n        break\n    conn.sendall(dati.upper())\nconn.close()', '`ind` contiene IP e porta sorgente del client: la porta casuale alta di N5.', { dove: 'termux' }),
    C('Banner grabbing', 'Avvia `python -m http.server 8000`. Scrivi uno script che si collega alla porta, manda `HEAD / HTTP/1.0\\r\\n\\r\\n` e stampa la risposta: che software usa il server?', 'Una riga `Server: SimpleHTTP/0.6 Python/3.x`.', 'import socket\n\ns = socket.create_connection(("127.0.0.1", 8000), timeout=2)\ns.sendall(b"HEAD / HTTP/1.0\\r\\n\\r\\n")\nprint(s.recv(4096).decode(errors="replace"))\ns.close()', 'È quello che fa `nmap -sV` (in modo molto più sofisticato). In HTTP le righe finiscono con `\\r\\n`.', { dove: 'termux' }),
  ],
};

export const P5 = {
  id: 'P5', titolo: 'Problem solving', sfida: 'training.olinfo.it',
  sommario: 'Esercizi di algoritmi stile prova di programmazione: ragionare prima di scrivere.',
  termux: 'Tutto offline. Leggi l\'input con `input()` come nei problemi delle Olimpiadi.',
  promemoria: [
    P('Metodo',
      '1. Rileggi il testo e scrivi **un esempio a mano**.\n2. Pensa al caso più piccolo e a quello limite (lista vuota, un solo elemento, numeri enormi).\n3. Scrivi prima la soluzione semplice, anche lenta. Poi migliorala se serve.\n4. **Complessità**: un ciclo dentro un ciclo su n = 100.000 elementi sono 10 miliardi di passi, troppi. Un ciclo solo, 100.000: va bene.',
      [['sum(l), max(l), min(l)', 'già pronti'], ['sorted(l)', 'ordina (n log n)'], ['set', 'ricerca veloce: x in s'], ['dict', 'conteggi e mappe'], ['collections.Counter', 'conta gli elementi'], ['bisect', 'ricerca binaria su lista ordinata']]),
  ],
  previsioni: [
    S('Devi controllare 100.000 volte se un numero è in una collezione di 100.000 numeri. Meglio...', ['*Un set: ogni controllo è quasi istantaneo', 'Una lista: è più semplice', 'Ordinare ogni volta', 'È uguale'], '`x in lista` scorre tutta la lista; `x in set` usa un hash. 100.000 × 100.000 contro 100.000 passi.'),
    S('Con la ricerca binaria, quanti passi servono al massimo per trovare un numero in una lista ordinata di 1.000.000?', ['*Circa 20', 'Circa 1000', '500.000', '1.000.000'], 'Ogni passo dimezza: 2^20 ≈ 1 milione. È il "più alto / più basso" del gioco di B3.'),
    S('`sorted([3, 1, 2])` e `[3, 1, 2].sort()`: differenza?', ['*sorted restituisce una nuova lista; .sort() ordina sul posto e restituisce None', 'Nessuna', '.sort() è al contrario', 'sorted funziona solo sui numeri'], 'Errore classico: `l = l.sort()` → l diventa None.'),
  ],
  compiti: [
    C('Palindromi', 'Leggi una parola e dì se è palindroma, ignorando maiuscole e spazi ("Anna", "I topi non avevano nipoti").', 'True per entrambi gli esempi.', 's = input().lower().replace(" ", "")\nprint(s == s[::-1])', 'Una riga di confronto. Versione senza slice: due indici che si muovono dagli estremi verso il centro.'),
    C('Due numeri che sommano a K', 'Data una lista di numeri e un valore K, trova se esistono due numeri (in posizioni diverse) che sommano a K. Prima soluzione semplice, poi una che fa un solo passaggio.', '[2, 7, 11, 15], K = 9 → sì (2 + 7).', '# semplice: due cicli\ndef somma_k_lenta(l, k):\n    for i in range(len(l)):\n        for j in range(i + 1, len(l)):\n            if l[i] + l[j] == k:\n                return True\n    return False\n\n# un solo passaggio con un set\ndef somma_k(l, k):\n    visti = set()\n    for x in l:\n        if k - x in visti:\n            return True\n        visti.add(x)\n    return False', 'Per ogni x ti chiedi: "ho già visto il suo complemento k − x?". Il set rende la domanda istantanea.'),
    C('Parentesi bilanciate', 'Data una stringa con `()[]{}`, dì se le parentesi sono bilanciate. "([]{})" sì, "([)]" no.', 'True / False.', 'def bilanciate(s):\n    coppie = {")": "(", "]": "[", "}": "{"}\n    pila = []\n    for c in s:\n        if c in "([{":\n            pila.append(c)\n        elif c in coppie:\n            if not pila or pila.pop() != coppie[c]:\n                return False\n    return not pila\n\nprint(bilanciate(input()))', 'La **pila** (stack): l\'ultima aperta è la prima che deve chiudersi. È una delle strutture più usate in informatica.'),
    C('Fai pratica su olinfo', 'Quando hai internet: crea un account su training.olinfo.it e risolvi i primi 3 problemi più facili (ordina per difficoltà). Copia i testi per lavorarci offline a scuola.', 'Tre problemi con il punteggio pieno.', '(Nessuna soluzione: questa è la palestra vera.)', 'È in italiano ed è proprio lo stile della prova di programmazione di CyberChallenge.', { dove: 'termux' }),
  ],
};
