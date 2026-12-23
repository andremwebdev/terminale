import { S, W, C, P } from './aiuti.js';

// Fase 2 — Networking, N1–N8

export const N1 = {
  id: 'N1', titolo: 'Modelli di rete', sfida: '—',
  sommario: 'OSI e TCP/IP, incapsulamento, segmento, pacchetto e frame.',
  termux: 'Lezione quasi tutta su carta. `curl -v` funziona solo con internet.',
  promemoria: [
    P('Due modelli',
      '**OSI** (7 livelli) serve per ragionare e per il lessico ("è un problema di livello 2"). **TCP/IP** (4 livelli) è quello che gira davvero.',
      [['7 Applicazione', 'HTTP, DNS, SSH: quello che usano i programmi'], ['6 Presentazione', 'formato e cifratura (in pratica dentro l\'applicazione)'], ['5 Sessione', 'gestione del dialogo (idem)'], ['4 Trasporto', 'TCP, UDP: porte → segmento'], ['3 Rete', 'IP: indirizzi e instradamento → pacchetto'], ['2 Collegamento', 'MAC, switch, Ethernet, Wi-Fi → frame'], ['1 Fisico', 'segnali: cavo, onde radio, luce']]),
    P('Incapsulamento',
      'Scendendo, ogni livello aggiunge la sua **intestazione** (header) davanti ai dati di quello sopra: dati → segmento (+ porte) → pacchetto (+ IP) → frame (+ MAC). Chi riceve fa il contrario (decapsulamento).\nGli **IP** restano gli stessi da un capo all\'altro; i **MAC** cambiano a ogni salto, perché ogni router riscrive il frame.\nTLS (HTTPS) sta tra il 4 e il 7: cifra i dati dell\'applicazione, ma gli header IP e TCP restano in chiaro. Chi osserva vede **con chi** parli, non **cosa** chiedi.'),
  ],
  previsioni: [
    S('A che livello OSI lavora l\'indirizzo IP?', ['*3, Rete', '2, Collegamento', '4, Trasporto', '7, Applicazione'], 'IP = livello 3. Le porte = livello 4. Il MAC = livello 2.'),
    S('E le porte (es. 443)?', ['*4, Trasporto', '3, Rete', '7, Applicazione', '2, Collegamento'], 'Le porte stanno negli header di TCP e UDP. L\'IP trova il dispositivo, la porta trova il programma.'),
    S('Come si chiama l\'unità di dati al livello 2?', ['*Frame', 'Pacchetto', 'Segmento', 'Bit'], 'Livello 4: segmento (TCP) o datagramma (UDP). Livello 3: pacchetto. Livello 2: frame. Livello 1: bit.'),
    S('Un pacchetto va da casa tua a un server, attraverso 10 router. Cosa cambia a ogni salto?', ['*Gli indirizzi MAC', 'Gli indirizzi IP', 'Le porte', 'Il contenuto HTTP'], 'Ogni router toglie il frame, guarda l\'IP di destinazione e ricostruisce un frame nuovo con i MAC del tratto successivo. (Il NAT del router di casa cambia anche IP e porta sorgente, ma è un caso speciale: N2.)'),
    S('Con HTTPS, chi sta sul Wi-Fi della scuola cosa può vedere?', ['*A quale server ti colleghi, non le pagine né i dati', 'Tutto quello che scrivi', 'Niente di niente', 'Solo le password'], 'TLS cifra il livello applicazione. IP di destinazione, porta e spesso il nome del sito (SNI, DNS) restano visibili.'),
    S('Il "modello che gira davvero" su internet è...', ['*TCP/IP', 'OSI', 'Tutti e due allo stesso modo', 'Nessuno dei due'], 'OSI è un modello di riferimento per parlarne e capire; lo stack reale è TCP/IP. I numeri di livello però si usano quelli OSI.'),
    S('Incapsulamento: in che ordine si aggiungono gli header quando invii?', ['*TCP, poi IP, poi Ethernet/Wi-Fi', 'Ethernet, IP, TCP', 'IP, TCP, Ethernet', 'Tutti insieme'], 'Si parte dall\'alto: l\'applicazione dà i dati, il trasporto aggiunge le porte, la rete gli IP, il collegamento i MAC.'),
  ],
  compiti: [
    C('Su carta: incapsula una richiesta', 'Disegna una richiesta del tuo browser a `https://example.com` come una matrioska: per ogni strato scrivi che header c\'è e cosa contiene (indirizzi, porte).', 'Quattro scatole una dentro l\'altra.', 'Frame Wi-Fi/Ethernet: MAC tuo → MAC del router\n  Pacchetto IP: IP tuo (privato) → IP di example.com\n    Segmento TCP: porta casuale alta (es. 51234) → porta 443\n      TLS (cifrato): dentro la richiesta HTTP GET /', 'Il NAT del router poi sostituisce il tuo IP privato con quello pubblico (N2).', { dove: 'carta' }),
    C('Leggere curl -v', 'A casa, con internet: `curl -v https://example.com -o /dev/null`. Per ogni riga che inizia con `*`, `>` o `<`, scrivi a quale livello appartiene.', 'Righe `*` (DNS, connessione TCP, handshake TLS), `>` richiesta HTTP, `<` risposta HTTP.', 'curl -v https://example.com -o /dev/null\n# * Trying 93.184.x.x:443  → livello 3/4 (IP e porta)\n# * SSL connection using TLSv1.3 → TLS\n# > GET / HTTP/2 → livello 7, richiesta\n# < HTTP/2 200 → livello 7, risposta', '`-o /dev/null` butta via la pagina, così vedi solo i dettagli. Ripassa N6 per HTTP.', { dove: 'termux' }),
  ],
};

export const N2 = {
  id: 'N2', titolo: 'Binario, esadecimale, IPv4', sfida: 'Palestra → Conversioni',
  sommario: 'Conversioni, IPv4 a 32 bit, privati e pubblici, NAT, CGNAT, loopback.',
  termux: 'Su Android recenti `ip a` può dare "Permission denied": prova `ifconfig` (pkg install net-tools) o guarda l\'IP nelle impostazioni del Wi-Fi. Il loopback 127.0.0.1 funziona sempre, anche offline.',
  promemoria: [
    P('IPv4',
      '32 bit in 4 **ottetti** da 8 bit, ognuno 0–255. Totale 2^32 ≈ 4,3 miliardi: non bastano, da qui NAT e IPv6.\nEsadecimale: una cifra = 4 bit. Prima cifra × 16 + seconda: `0xA5` = 10×16 + 5 = 165.',
      [['10.0.0.0/8', 'privato'], ['172.16.0.0/12', 'privato: SOLO da 172.16 a 172.31'], ['192.168.0.0/16', 'privato'], ['127.0.0.0/8', 'loopback (127.0.0.1 = me stesso)'], ['100.64.0.0/10', 'CGNAT (indirizzi del provider)'], ['169.254.0.0/16', 'link-local: niente DHCP'], ['ip a', 'le tue interfacce e IP'], ['ip route', 'la tabella di routing (default via = gateway)'], ['curl -4 ifconfig.me', 'il tuo IP pubblico']]),
    P('NAT e CGNAT',
      'Il router di casa ha un lato LAN (IP privato) e uno WAN. Il **NAT** sostituisce IP e porta sorgente privati con i suoi e se lo segna in una tabella, così sa a chi girare le risposte. Una connessione che arriva da fuori senza riga in tabella non sa dove andare: per questo un server Flask di casa non si raggiunge (serve il port forwarding).\n**CGNAT**: il provider fa un secondo NAT. L\'IP WAN del router è in 100.64–127.x e diverso da quello di ifconfig.me: il port forwarding non basta più. NAT ≠ firewall, anche se blocca di fatto le connessioni in entrata.'),
  ],
  previsioni: [
    S('Quale di questi IP è **privato**?', ['*`172.20.5.1`', '`172.40.5.1`', '`192.169.1.1`', '`8.8.8.8`'], '172 è privato solo da 172.16 a 172.31. 192.169 non è 192.168. 8.8.8.8 è il DNS di Google.'),
    S('Quanti valori può avere un ottetto?', ['*256 (da 0 a 255)', '255', '8', '128'], '8 bit = 2^8 = 256 combinazioni. Il massimo è 255 perché si parte da 0.'),
    W('Quanto vale `0xC8` in decimale?', ['200'], 'C = 12. 12 × 16 + 8 = 200. Non 12 + 8!', { confronto: 'num' }),
    S('Due PC di casa con IP privati diversi visitano lo stesso sito. Che IP vede il sito?', ['*Lo stesso: l\'IP pubblico del router', 'I due IP privati', 'Due IP pubblici diversi', 'Nessuno'], 'Il NAT li fa uscire tutti con l\'IP pubblico; li distingue per la porta sorgente nella sua tabella.'),
    S('L\'IP WAN del tuo router è `100.78.12.4`, ma ifconfig.me dice `87.x.x.x`. Cosa vuol dire?', ['*Sei dietro CGNAT: c\'è un secondo NAT del provider', 'Il router è guasto', 'ifconfig.me sbaglia', 'Hai una VPN'], '100.64.0.0/10 è riservato al CGNAT. Il tuo IP pubblico vero lo condividi con altri clienti del provider.'),
    S('`ping 127.0.0.1` funziona anche senza rete. Perché?', ['*È il loopback: il pacchetto non esce mai dal dispositivo', 'Perché 127 è un IP di Google', 'Usa il Bluetooth', 'Non funziona'], 'L\'interfaccia `lo` è virtuale. Ci girano i server di prova (Live Server 127.0.0.1:5500, Flask :5000).'),
    S('In `ip route` trovi `default via 192.168.3.1 dev eth0`. Cos\'è 192.168.3.1?', ['*Il gateway: il router a cui mandi tutto ciò che non è nella tua rete', 'Il tuo IP', 'Il DNS', 'Il broadcast'], 'Default = "per tutte le altre destinazioni". Via = passa da quel router.'),
    S('Perché a volte conviene non incollare in giro il proprio IP pubblico?', ['*Rivela la zona e il provider, ed è un bersaglio per scansioni', 'Permette di entrare nel PC direttamente', 'Fa perdere la connessione', 'Non c\'è nessun motivo'], 'Non è una chiave di casa, ma è un\'informazione: geolocalizzazione approssimativa, provider, bersaglio per attacchi DoS. Opsec: maschera almeno gli ultimi due ottetti.'),
  ],
  compiti: [
    C('I tuoi indirizzi', 'Trova l\'IP del tablet sul Wi-Fi in due modi: con il terminale e dalle impostazioni di Android. Coincidono? Quale interfaccia è (wlan0)?', 'Un IP tipo 192.168.x.x o 10.x.x.x sull\'interfaccia wlan0.', 'ip a            # se dà Permission denied:\nifconfig        # pkg install net-tools\nifconfig wlan0', 'Il loopback `lo` (127.0.0.1) c\'è sempre. Su rete cellulare vedrai un IP del provider, spesso CGNAT o IPv6.', { dove: 'termux' }),
    C('Loopback dal vivo', 'Senza internet: avvia un server web Python sul loopback e chiedigli una pagina con curl, da un\'altra sessione.', 'curl stampa l\'elenco dei file in HTML; il server registra la richiesta con l\'IP 127.0.0.1.', '# sessione 1\ncd ~/lab && python -m http.server 8000 --bind 127.0.0.1\n# sessione 2\ncurl -v http://127.0.0.1:8000/', 'Client e server sullo stesso dispositivo, tutto via loopback. Funziona a scuola senza rete. Ctrl+C per fermare il server.', { dove: 'termux' }),
    C('Su carta: IP in binario', 'Scrivi in binario completo (32 bit, puntato) l\'IP `192.168.3.133` e la maschera `255.255.255.0`. Poi cerchia i bit di rete.', 'Due righe di 32 bit; i primi 24 sono la rete.', '11000000.10101000.00000011.10000101\n11111111.11111111.11111111.00000000\n→ i 24 bit a 1 della maschera "coprono" 192.168.3', 'Più esercizi così nella Palestra → Binario ed esadecimale → Indirizzi IP e MAC.', { dove: 'carta' }),
  ],
};

export const N3 = {
  id: 'N3', titolo: 'Subnet mask e CIDR', sfida: 'Palestra → Subnetting',
  sommario: 'Maschera, /n, indirizzo di rete, broadcast, host, il metodo del blocco.',
  termux: 'Lezione da carta. Per verificare i tuoi calcoli: `python -c "import ipaddress; print(ipaddress.ip_network(\'192.168.3.133/26\', strict=False))"`.',
  promemoria: [
    P('Maschera e CIDR',
      'La **subnet mask** dice quali bit dell\'IP sono la rete (1) e quali l\'host (0). `/24` = 24 bit a 1 = `255.255.255.0`.\nOttetti possibili di maschera: 0 128 192 224 240 248 252 254 255.\nHost utilizzabili = 2^(bit di host) − 2 (via rete e broadcast).'),
    P('Metodo del blocco',
      '1. Trova l\'ottetto "interessante" (non 255 né 0).\n2. **Blocco** = 256 − quel valore.\n3. Le reti partono ai multipli del blocco: la rete è il multiplo subito sotto (o uguale).\n4. Broadcast = prossima rete − 1. Primo host = rete + 1, ultimo = broadcast − 1.\nEsempio: `192.168.3.133/26` → maschera .192, blocco 64, multipli 0 64 128 192 → rete .128, broadcast .191, host .129–.190.',
      [['/24', '255.255.255.0 · 254 host'], ['/25', '.128 · 126 host'], ['/26', '.192 · 62 host'], ['/27', '.224 · 30 host'], ['/28', '.240 · 14 host'], ['/29', '.248 · 6 host'], ['/30', '.252 · 2 host (collegamenti punto-punto)'], ['/16', '255.255.0.0 · 65.534 host'], ['/8', '255.0.0.0 · 16.777.214 host']]),
  ],
  previsioni: [
    S('`192.168.3.133/24`: qual è l\'indirizzo di rete?', ['*192.168.3.0', '192.168.3.133', '192.168.0.0', '192.168.3.255'], '/24: i primi tre ottetti sono rete, l\'ultimo va a 0.'),
    S('Quanti host utilizzabili in una /26?', ['*62', '64', '26', '126'], '32 − 26 = 6 bit di host, 2^6 = 64, meno rete e broadcast = 62.'),
    S('`10.0.0.77/27`: broadcast?', ['*10.0.0.95', '10.0.0.255', '10.0.0.63', '10.0.0.127'], '/27 → .224, blocco 32: reti 0, 32, 64, 96. 77 sta in 64–95.'),
    S('`255.255.255.240` è /...', ['*28', '24', '26', '30'], '240 = `11110000`, quattro bit a 1: 24 + 4 = 28.'),
    S('`192.168.1.10/25` e `192.168.1.200/25` sono nella stessa rete?', ['*No: la prima è in .0–.127, la seconda in .128–.255', 'Sì, iniziano entrambe con 192.168.1', 'Sì, /25 è grande', 'Dipende dal router'], 'Blocco 128: due reti, .0 e .128. "Sembrano" uguali per i primi tre ottetti, ma la maschera taglia nel quarto.'),
    S('Perché in una /30 ci sono solo 2 host?', ['*4 indirizzi totali, meno rete e broadcast', 'È un errore, sono 30', 'Perché 30 diviso 15', 'Ce ne sono 4'], 'Si usa per collegare due router tra loro: servono esattamente due IP.'),
    W('Ti servono 50 host. Prefisso più stretto? (solo il numero)', ['26'], '/26 = 62 host ≥ 50; /27 = 30 non basta.', { confronto: 'num' }),
    S('Hai `192.168.3.133/24`. nmap su `192.168.3.0/24` quanti indirizzi controlla al massimo?', ['*256 (254 host veri)', '24', '133', '65.536'], 'Tutta la tua rete di casa. Per questo nmap lo lanci solo sulla tua rete (N8).'),
  ],
  compiti: [
    C('Su carta: tabella completa', 'Per ognuno trova maschera, rete, broadcast, primo e ultimo host, numero di host:\na) `172.16.45.200/20`\nb) `10.10.10.10/29`\nc) `192.168.3.133/26` (la tua VM con un /26)', 'Tre righe complete.', 'a) 255.255.240.0 · rete 172.16.32.0 · bc 172.16.47.255 · 172.16.32.1–172.16.47.254 · 4094\nb) 255.255.255.248 · rete 10.10.10.8 · bc 10.10.10.15 · .9–.14 · 6\nc) 255.255.255.192 · rete 192.168.3.128 · bc 192.168.3.191 · .129–.190 · 62', 'In a) l\'ottetto interessante è il terzo (240 → blocco 16: 32 ≤ 45 < 48). Il quarto va a 0 nella rete e a 255 nel broadcast.', { dove: 'carta' }),
    C('Verifica con Python', 'Controlla i tuoi calcoli di carta con il modulo `ipaddress` di Python, in Termux, offline.', 'Gli stessi risultati della tua tabella.', 'python3\n>>> import ipaddress\n>>> n = ipaddress.ip_network("172.16.45.200/20", strict=False)\n>>> n.network_address, n.broadcast_address, n.netmask, n.num_addresses - 2\n>>> list(n.hosts())[0], list(n.hosts())[-1]', '`strict=False` perché gli dai un IP di host e non l\'indirizzo di rete. Questo diventerà il tuo progetto P "calcolatrice di subnet".', { dove: 'termux' }),
    C('Su carta: dividere una rete', 'Hai `192.168.10.0/24`. Dividila in 4 sottoreti uguali: scrivi prefisso, e per ognuna rete e broadcast.', 'Quattro /26.', '/26 (2 bit presi in prestito → 4 reti, blocco 64)\n192.168.10.0 – .63\n192.168.10.64 – .127\n192.168.10.128 – .191\n192.168.10.192 – .255', 'Ogni bit preso dalla parte host raddoppia il numero di reti e dimezza la loro dimensione.', { dove: 'carta' }),
  ],
};

export const N4 = {
  id: 'N4', titolo: 'Livelli 2 e 3', sfida: '—',
  sommario: 'MAC, switch, ARP, router, gateway, routing, ping/ICMP, traceroute.',
  termux: '`ping` funziona. `traceroute`: `pkg install traceroute` (oppure `tracepath`). La tabella ARP (`ip neigh`, `arp -a`) su Android recenti spesso non è leggibile: falle su Kali.',
  promemoria: [
    P('Dentro la tua rete (livello 2)',
      'Lo **switch** inoltra i frame in base al **MAC** di destinazione. Per scoprire il MAC che corrisponde a un IP della stessa rete si usa **ARP**: "chi ha 192.168.3.1? Lo dica a 192.168.3.133" (in broadcast), e il proprietario risponde. Le risposte finiscono nella cache ARP.\nARP non ha autenticazione: chiunque può rispondere il falso (**ARP spoofing**, base del man-in-the-middle in LAN).',
      [['ip neigh', 'la cache ARP (Kali)'], ['arp -a', 'idem, comando vecchio'], ['ip link', 'interfacce e MAC']]),
    P('Tra reti (livello 3)',
      'Se la destinazione è fuori dalla tua rete (lo calcoli con la maschera), il frame va al MAC del **gateway**; il router guarda l\'IP e sceglie il prossimo salto con la sua tabella di routing. **TTL**: ogni router lo diminuisce di 1, a 0 il pacchetto muore (evita i giri infiniti).\n**ICMP** = messaggi di servizio di IP: echo request/reply (ping), "destination unreachable", "time exceeded".',
      [['ping -c 4 host', '4 echo request'], ['traceroute host', 'i router lungo la strada (sfrutta il TTL)'], ['tracepath host', 'simile, senza root'], ['ip route', 'la tua tabella di routing']]),
  ],
  previsioni: [
    S('Il tuo PC vuole parlare con `192.168.3.20` (stessa /24). Di chi chiede il MAC con ARP?', ['*Di 192.168.3.20 direttamente', 'Del gateway', 'Del DNS', 'Di nessuno, usa l\'IP'], 'Stessa rete → consegna diretta.'),
    S('E per parlare con `8.8.8.8`?', ['*Chiede il MAC del gateway', 'Chiede il MAC di 8.8.8.8', 'Fa un broadcast su internet', 'Usa il DNS'], 'Fuori rete → il frame va al router. L\'IP di destinazione resta 8.8.8.8, il MAC di destinazione è quello del router.'),
    S('`ping` risponde `Request timeout`, ma il sito si apre nel browser. Possibile?', ['*Sì: molti server o firewall bloccano ICMP', 'No, impossibile', 'Sì, perché il browser usa UDP', 'Solo con IPv6'], 'Ping è un indizio, non una prova: "non risponde al ping" ≠ "è spento". Per questo nmap ha opzioni come `-Pn`.'),
    S('Come fa traceroute a scoprire i router intermedi?', ['*Manda pacchetti con TTL 1, 2, 3...: ogni router dove scade il TTL risponde "time exceeded"', 'Chiede la lista al DNS', 'Legge la tabella del router di casa', 'Usa ARP'], 'Uso furbo di un meccanismo di sicurezza: ogni risposta ICMP rivela l\'IP del router a quel salto.'),
    S('A cosa serve il TTL?', ['*Evita che un pacchetto giri per sempre se c\'è un errore di routing', 'Misura la velocità', 'Cifra il pacchetto', 'Indica la porta'], 'Time To Live: ogni router toglie 1. Il TTL iniziale può anche indicare il sistema operativo (64 Linux/Android, 128 Windows).'),
    S('Un attaccante sulla tua stessa Wi-Fi manda risposte ARP false dicendo "il gateway sono io". Cosa ottiene?', ['*Il tuo traffico passa da lui (man-in-the-middle)', 'Il tuo IP pubblico', 'La password del Wi-Fi', 'Niente, ARP è sicuro'], 'ARP spoofing. HTTPS lo limita molto (vede con chi parli ma non cosa). Tutto questo si prova solo in laboratorio, su reti tue.'),
  ],
  compiti: [
    C('ping fino in fondo', 'Fai `ping -c 4` verso: il loopback, il tuo gateway (se lo conosci) e, con internet, `8.8.8.8`. Confronta i tempi (time=) e guarda il TTL nelle risposte.', 'Loopback ~0.05 ms, gateway pochi ms, 8.8.8.8 decine di ms. TTL diversi.', 'ping -c 4 127.0.0.1\nping -c 4 192.168.1.1   # il tuo gateway\nping -c 4 8.8.8.8', 'Più salti = più latenza. Il TTL che ricevi = TTL iniziale del mittente meno i salti.', { dove: 'termux' }),
    C('traceroute', 'Con internet: `traceroute 8.8.8.8` (o `tracepath`). Conta i salti. Riconosci il tuo router? Vedi indirizzi 100.64.x.x (il CGNAT)?', 'Un elenco di salti; i primi sono privati o CGNAT, poi IP del provider.', 'pkg install traceroute\ntraceroute 8.8.8.8\n# oppure\ntracepath 8.8.8.8', 'Le righe `* * *` sono router che non rispondono a ICMP: normale.', { dove: 'termux' }),
    C('ARP su Kali', 'Su Kali guarda la cache ARP, poi fai ping a un dispositivo di casa (telefono, router) e riguarda: è comparsa una riga nuova?', 'Dopo il ping compare l\'IP con il suo MAC e stato REACHABLE.', 'ip neigh\nping -c 1 192.168.3.1\nip neigh', 'La cache si svuota da sola dopo un po\'. Le prime 3 coppie esadecimali del MAC identificano il produttore (OUI).', { dove: 'kali' }),
  ],
};

export const N5 = {
  id: 'N5', titolo: 'Livello 4: porte, TCP e UDP', sfida: 'Bandit 13→15',
  sommario: 'Porte, socket, TCP vs UDP, three-way handshake, ss, nc.',
  termux: '`nc`: `pkg install netcat-openbsd`. Su loopback funziona tutto offline. `ss -tlnp` su Android recenti può non mostrare niente (permessi): usalo su Kali.',
  promemoria: [
    P('Porte e socket',
      'Porta = numero (0–65535) che identifica il programma sul dispositivo. **Socket** = IP + porta. Una connessione si identifica con la **5-tupla**: protocollo, IP e porta sorgente, IP e porta destinazione.\nPorte < 1024 = "ben note" (servono privilegi per aprirle). Il client usa una porta casuale alta.',
      [['22', 'SSH'], ['80 / 443', 'HTTP / HTTPS'], ['53', 'DNS (UDP)'], ['21', 'FTP'], ['25', 'SMTP (email)'], ['3306', 'MySQL'], ['3389', 'RDP (desktop remoto Windows)'], ['8080', 'HTTP alternativo / proxy']]),
    P('TCP e UDP',
      '**TCP**: connessione, ordine garantito, ritrasmissione. Prima il **three-way handshake**: SYN → SYN-ACK → ACK. **UDP**: niente connessione, niente garanzie, veloce (DNS, streaming, giochi).',
      [['ss -tlnp', 'porte TCP in ascolto, con il programma'], ['ss -tunap', 'tutte le connessioni TCP e UDP'], ['nc -l 4444', 'ascolta sulla 4444 (server)'], ['nc 127.0.0.1 4444', 'si collega (client)'], ['nc -zv host 20-25', 'prova se le porte sono aperte'], ['nc -u ...', 'in UDP'], ['openssl s_client -connect host:port', 'come nc ma con TLS (Bandit 15→16)']]),
  ],
  previsioni: [
    S('Ordine del three-way handshake?', ['*SYN, SYN-ACK, ACK', 'ACK, SYN, SYN-ACK', 'SYN, ACK, FIN', 'HELLO, OK, GO'], 'Client: "posso?" (SYN). Server: "sì, e tu mi senti?" (SYN-ACK). Client: "ok" (ACK). Poi i dati.'),
    S('Perché il DNS usa soprattutto UDP?', ['*Domanda e risposta piccole e veloci: una connessione TCP sarebbe uno spreco', 'UDP è più sicuro', 'TCP non arriva alla porta 53', 'Per caso'], 'Se la risposta non arriva, il client riprova. Per risposte grandi il DNS usa anche TCP.'),
    S('In `ss -tlnp` vedi `127.0.0.1:5000` e `0.0.0.0:22`. Che differenza c\'è?', ['*5000 accetta solo connessioni dal dispositivo stesso, 22 da tutte le interfacce', 'Nessuna', '5000 è UDP', '22 è chiusa'], '`0.0.0.0` = tutte le interfacce, quindi raggiungibile dalla rete. Flask di default ascolta su 127.0.0.1 apposta.'),
    S('Due schede del browser aperte sullo stesso sito, stessa porta 443. Come fa il PC a non confondere le risposte?', ['*Ogni connessione ha una porta sorgente diversa', 'Il sito risponde a turno', 'Usa due IP diversi', 'Non le distingue'], 'La 5-tupla cambia per la porta sorgente casuale.'),
    S('`nc -zv 192.168.3.1 20-25` cosa fa?', ['*Prova a collegarsi alle porte da 20 a 25 e dice quali sono aperte', 'Manda 25 pacchetti', 'Apre 6 server', 'Scansiona 20 dispositivi'], '`-z` = solo prova, non mandare dati. `-v` = verbose. È un port scanner minimo (nmap fa di più).'),
    W('Porta di HTTPS? (solo il numero)', ['443'], '80 HTTP in chiaro, 443 HTTPS.', { confronto: 'num' }),
    S('Bandit 14→15 chiede di mandare la password alla porta 30000 di localhost. Cosa usi?', ['*`nc localhost 30000`, poi incolli la password', '`ssh -p 30000 localhost`', '`curl localhost:30000`', '`ping localhost:30000`'], 'nc apre una connessione TCP "nuda": quello che scrivi arriva al server. Il 15→16 è uguale ma con TLS: `openssl s_client -connect localhost:30001`.'),
  ],
  compiti: [
    C('Chat con te stesso', 'Due sessioni di Termux. Nella prima un server nc sulla porta 4444, nella seconda un client. Scrivi da entrambe le parti.', 'Le righe scritte in una compaiono nell\'altra.', '# sessione 1 (server)\nnc -l 4444\n# sessione 2 (client)\nnc 127.0.0.1 4444', 'Questa è una connessione TCP vera, con tanto di handshake, solo che viaggia sul loopback. Ctrl+C per chiudere.', { dove: 'termux' }),
    C('Mandare un file con nc', 'Usa nc per "spedire" un file da una sessione all\'altra.', '`ricevuto.txt` è identico all\'originale (`sha256sum` uguali).', '# sessione 1: ricevi\nnc -l 4444 > ricevuto.txt\n# sessione 2: invia\nnc -N 127.0.0.1 4444 < ~/lab/data.txt\nsha256sum ricevuto.txt ~/lab/data.txt', '`-N` chiude la connessione alla fine del file (netcat-openbsd). Il redirect di L4 incontra la rete.', { dove: 'termux' }),
    C('Parlare HTTP a mano', 'Avvia `python -m http.server 8000` in una sessione. Nell\'altra collegati con nc e scrivi a mano una richiesta HTTP.', 'Il server risponde `HTTP/1.0 200 OK` e l\'HTML dell\'elenco file.', '# sessione 2\nnc 127.0.0.1 8000\nGET / HTTP/1.0\n(riga vuota: premi Invio due volte)', 'HTTP è solo testo dentro una connessione TCP. Il browser fa esattamente questo (più TLS se è https).', { dove: 'termux' }),
    C('Mini port scan', 'Avvia due server su porte diverse (es. 8000 con Python e 4444 con nc). Poi scansiona con nc le porte 3990–4010 e 7990–8010 del loopback.', 'nc dice "succeeded" solo per 4444 e 8000.', 'python -m http.server 8000 &\nnc -l 4444 &\nnc -zv 127.0.0.1 3990-4010 2>&1 | grep succeeded\nnc -zv 127.0.0.1 7990-8010 2>&1 | grep succeeded\nkill %1 %2', 'nc scrive i risultati su stderr, per questo `2>&1`. Questo diventerà un progetto Bash e uno Python.', { dove: 'termux' }),
  ],
};

export const N6 = {
  id: 'N6', titolo: 'Livello 7: DNS, DHCP, HTTP, TLS', sfida: 'Bandit 15→16',
  sommario: 'DNS e dig, DHCP, HTTP con curl, TLS con openssl.',
  termux: '`dig`: `pkg install dnsutils`. DNS, DHCP e i siti veri vogliono internet; HTTP lo provi anche offline con `python -m http.server`.',
  promemoria: [
    P('DNS',
      'Traduce nomi in IP. Il tuo dispositivo chiede a un **resolver** (router, provider, 1.1.1.1), che chiede ai server radice → .com → server autoritativo del dominio.',
      [['dig example.com', 'record A (IPv4)'], ['dig example.com AAAA', 'IPv6'], ['dig example.com MX', 'server di posta'], ['dig example.com TXT', 'testi (SPF, verifiche)'], ['dig +short example.com', 'solo la risposta'], ['dig @1.1.1.1 example.com', 'chiedi a un resolver preciso'], ['dig -x 8.8.8.8', 'da IP a nome (reverse)'], ['/etc/hosts', 'nomi locali, vincono sul DNS']]),
    P('DHCP, HTTP, TLS',
      '**DHCP** ti dà IP, maschera, gateway e DNS quando entri in una rete (Discover, Offer, Request, Ack).\n**HTTP**: richiesta (metodo, percorso, header, corpo) → risposta (codice di stato, header, corpo). Metodi: GET legge, POST invia. Codici: 2xx ok, 3xx redirect, 4xx errore tuo (404, 403), 5xx errore del server.\n**TLS**: cifra e autentica il server con un certificato firmato da un\'autorità.',
      [['curl -v url', 'tutta la conversazione'], ['curl -I url', 'solo gli header della risposta'], ['curl -L url', 'segue i redirect'], ['curl -X POST -d "a=1" url', 'invia dati'], ['openssl s_client -connect host:443', 'parla TLS a mano']]),
  ],
  previsioni: [
    S('Il browser riceve `301 Moved Permanently`. Cosa fa?', ['*Va all\'indirizzo nell\'header Location', 'Mostra un errore', 'Riprova uguale', 'Chiede la password'], '3xx = redirect. Con curl serve `-L` per seguirli.'),
    S('`403 Forbidden` vuol dire...', ['*Il server ha capito, ma non ti lascia', 'La pagina non esiste', 'Il server è rotto', 'Devi usare HTTPS'], '404 = non trovata, 403 = vietata, 401 = serve autenticazione, 500 = errore del server.'),
    S('Aggiungi `127.0.0.1 facebook.com` in /etc/hosts. Cosa succede aprendo facebook.com?', ['*Il dispositivo va su se stesso: il file hosts vince sul DNS', 'Niente, il DNS vince', 'Facebook si apre più veloce', 'Errore di sintassi'], 'Così funzionano molti blocchi pubblicitari. È anche un trucco dei malware per dirottare siti.'),
    S('Quale record DNS dice dove consegnare la posta di un dominio?', ['*MX', 'A', 'TXT', 'CNAME'], 'A = IPv4, AAAA = IPv6, MX = mail exchanger, CNAME = alias, TXT = testi vari.'),
    S('Entri nel Wi-Fi della scuola e ottieni IP e gateway senza configurare niente. Merito di...', ['*DHCP', 'DNS', 'ARP', 'NAT'], 'Il server DHCP (di solito il router) ti presta un IP per un certo tempo (lease).'),
    S('Il certificato TLS di un sito serve a...', ['*Dimostrare che il server è davvero quel dominio, e avviare la cifratura', 'Velocizzare la pagina', 'Nascondere l\'IP', 'Bloccare i virus'], 'Senza autenticazione, chiunque in mezzo potrebbe fingersi il sito (man-in-the-middle).'),
    W('Con curl, quale opzione mostra **solo gli header** della risposta?', ['-I', '--head'], '`-I` fa una richiesta HEAD. `-v` invece mostra tutto lo scambio.', { confronto: 'esatto' }),
  ],
  compiti: [
    C('Interroga il DNS', 'Con internet: trova con dig l\'IP di `example.com`, i server di posta di `gmail.com` e il nome dietro l\'IP `8.8.8.8`.', 'Un IP, alcuni record MX, `dns.google`.', 'dig +short example.com\ndig +short gmail.com MX\ndig +short -x 8.8.8.8', '`+short` toglie tutto il resto. Senza, guarda la sezione ANSWER e il TTL dei record.', { dove: 'termux' }),
    C('HTTP offline', 'Crea in `~/sito` un `index.html` e una cartella `segreta`. Servilo con Python sulla porta 8000 e, con curl, guarda: la home, una pagina che non esiste, solo gli header.', 'Codici 200 e 404; con `-I` solo intestazioni (Server: SimpleHTTP...).', 'mkdir -p ~/sito/segreta && echo "<h1>Ciao</h1>" > ~/sito/index.html\ncd ~/sito && python -m http.server 8000 &\ncurl http://127.0.0.1:8000/\ncurl -i http://127.0.0.1:8000/nonesiste\ncurl -I http://127.0.0.1:8000/\nkill %1', 'L\'header `Server:` rivela il software: è la "ricognizione" di N8 in piccolo.', { dove: 'termux' }),
    C('Un hosts tutto tuo', 'Su Termux il file hosts è in `$PREFIX/etc/hosts`. Aggiungi `127.0.0.1 miosito.lan`, poi con il server di prima attivo prova `curl http://miosito.lan:8000/`.', 'curl ti mostra la tua pagina.', 'echo "127.0.0.1 miosito.lan" >> $PREFIX/etc/hosts\ncurl http://miosito.lan:8000/', 'Su Kali è `/etc/hosts` e serve sudo. Ricordati di togliere la riga quando hai finito.', { dove: 'termux' }),
    C('TLS a mano', 'Con internet: `openssl s_client -connect example.com:443`. Trova chi ha firmato il certificato (issuer) e fino a quando è valido. Poi scrivi a mano una richiesta HTTP dentro la connessione cifrata.', 'Righe `issuer=` e `NotAfter`; dopo `GET /` la pagina HTML.', 'openssl s_client -connect example.com:443 -servername example.com\n# poi scrivi:\nGET / HTTP/1.1\nHost: example.com\n(riga vuota)', 'Bandit 15→16 è esattamente questo, sulla porta 30001 di localhost.', { dove: 'termux' }),
  ],
};

export const N7 = {
  id: 'N7', titolo: 'Vedere i pacchetti', sfida: '—',
  sommario: 'Wireshark e tcpdump: catturare ping, DNS, handshake, HTTP.',
  termux: 'Catturare il traffico richiede root: su Termux senza root non si può. Questa lezione è da fare su Kali (Wireshark o tcpdump). Su Termux puoi ripassare la teoria e leggere output già catturati.',
  promemoria: [
    P('Catturare',
      'Si mette l\'interfaccia in ascolto e si registrano tutti i frame che passano. Si cattura **solo traffico tuo** o di reti tue.',
      [['sudo tcpdump -i eth0', 'cattura su eth0'], ['sudo tcpdump -i any icmp', 'solo ping'], ['sudo tcpdump -n port 53', 'solo DNS, senza tradurre i nomi'], ['sudo tcpdump -w cattura.pcap', 'salva per Wireshark'], ['sudo tcpdump -A port 80', 'mostra il contenuto in ASCII'], ['wireshark', 'interfaccia grafica']]),
    P('Filtri di Wireshark (display filter)', '', [['icmp', 'ping'], ['dns', 'DNS'], ['tcp.flags.syn == 1', 'i SYN (inizio connessioni)'], ['http', 'HTTP in chiaro'], ['ip.addr == 192.168.3.1', 'da o verso un IP'], ['tcp.port == 443', 'una porta'], ['tls.handshake', 'gli handshake TLS']]),
  ],
  previsioni: [
    S('Catturi traffico HTTPS. Cosa leggi in Wireshark?', ['*IP, porte, handshake e nome del sito (SNI); il contenuto è cifrato', 'Tutto, comprese le password', 'Niente', 'Solo i MAC'], 'È la conferma pratica di quello che hai ragionato in N1.'),
    S('In tcpdump vedi `Flags [S]`, poi `[S.]`, poi `[.]`. Cos\'è?', ['*Il three-way handshake: SYN, SYN-ACK, ACK', 'Tre ping', 'Una chiusura', 'Un errore'], 'In tcpdump: S = SYN, `.` = ACK, F = FIN, R = RST, P = PUSH.'),
    S('Perché tcpdump vuole sudo?', ['*Mettere la scheda di rete in ascolto è un\'operazione privilegiata', 'Per salvare il file', 'Per tradurre i nomi', 'Non lo vuole'], 'Vedere il traffico degli altri programmi (e potenzialmente degli altri dispositivi) è potere: riservato a root.'),
    S('Con `tcpdump -n port 53` lanci `dig example.com`. Quanti pacchetti ti aspetti, come minimo?', ['*2: domanda e risposta UDP', '3: handshake', '1', '0: il DNS non si vede'], 'Il DNS classico è in chiaro e in UDP: una domanda, una risposta. (Con DNS over HTTPS invece è cifrato.)'),
  ],
  compiti: [
    C('Il primo ping catturato', 'Su Kali: avvia `sudo tcpdump -i any icmp -n` e in un altro terminale `ping -c 3 8.8.8.8`. Conta le righe e riconosci request e reply.', '6 righe: 3 "echo request" e 3 "echo reply".', 'sudo tcpdump -i any icmp -n\n# altro terminale:\nping -c 3 8.8.8.8', '`-n` evita che tcpdump faccia domande DNS (che sporcherebbero la cattura).', { dove: 'kali' }),
    C('DNS + handshake + HTTP in Wireshark', 'Su Kali apri Wireshark sull\'interfaccia principale. Poi `curl http://example.com`. Ferma e trova: la domanda DNS, l\'handshake TCP, la GET e la risposta. Usa "Follow → TCP Stream".', 'Vedi la richiesta HTTP in chiaro, parola per parola.', 'wireshark &\ncurl http://example.com\n# filtri: dns, tcp.flags.syn==1, http', 'Rifallo con `https://`: al posto della GET trovi "Application Data", cifrato.', { dove: 'kali' }),
    C('Su carta: leggi una cattura', 'Cosa sta succedendo qui?\n```\n10:01:01 IP 192.168.3.133.51514 > 192.168.3.1.53: A? example.com\n10:01:01 IP 192.168.3.1.53 > 192.168.3.133.51514: A 93.184.215.14\n10:01:01 IP 192.168.3.133.40312 > 93.184.215.14.80: Flags [S]\n10:01:01 IP 93.184.215.14.80 > 192.168.3.133.40312: Flags [S.]\n10:01:01 IP 192.168.3.133.40312 > 93.184.215.14.80: Flags [.]\n```', 'Una storia in 5 righe.', 'Riga 1–2: la VM chiede al router (DNS sulla 53) l\'IP di example.com e lo riceve.\nRiga 3–5: three-way handshake verso quell\'IP sulla porta 80 (HTTP), dalla porta sorgente 40312.\nSubito dopo arriverà la GET.', 'In tcpdump il numero dopo l\'ultimo punto dell\'IP è la porta.', { dove: 'carta' }),
  ],
};

export const N8 = {
  id: 'N8', titolo: 'Scansione con nmap', sfida: 'Bandit 16→20',
  sommario: 'nmap solo sui tuoi dispositivi: host discovery, porte, servizi, open/closed/filtered.',
  termux: '`pkg install nmap`. Senza root alcune scansioni (SYN, -O) non sono disponibili e nmap usa il connect scan. Sul loopback puoi allenarti offline. **Mai sulla rete della scuola**: art. 615-ter c.p.',
  promemoria: [
    P('Regole',
      'Scansiona solo il tuo loopback, la tua VM, i tuoi dispositivi di casa, o bersagli fatti apposta (`scanme.nmap.org` lo permette, piano). Una scansione non autorizzata può essere trattata come un tentativo di accesso.'),
    P('nmap',
      '**open** = un programma accetta connessioni. **closed** = raggiungibile, ma nessuno ascolta (risponde RST). **filtered** = un firewall scarta i pacchetti, nessuna risposta.',
      [['nmap 127.0.0.1', 'le 1000 porte più comuni'], ['nmap -p 22,80,443 host', 'porte scelte'], ['nmap -p- host', 'tutte le 65535'], ['nmap -sn 192.168.3.0/24', 'chi è acceso (niente porte)'], ['nmap -sV host', 'versione dei servizi'], ['sudo nmap -sS host', 'SYN scan (mezzo handshake)'], ['nmap -sT host', 'connect scan (handshake completo, senza root)'], ['sudo nmap -O host', 'indovina il sistema operativo'], ['nmap -Pn host', 'non fare il ping prima'], ['nmap -oN file.txt host', 'salva il risultato']]),
  ],
  previsioni: [
    S('Porta `closed` o `filtered`: qual è la differenza?', ['*closed risponde "nessuno qui" (RST), filtered non risponde affatto', 'Sono sinonimi', 'filtered = aperta ma lenta', 'closed = firewall'], 'filtered = c\'è un firewall in mezzo. closed = l\'host c\'è ma su quella porta non c\'è niente.'),
    S('Cosa fa il SYN scan (`-sS`) di diverso dal connect scan (`-sT`)?', ['*Manda SYN, riceve SYN-ACK e chiude subito con RST, senza completare l\'handshake', 'Usa UDP', 'È più lento', 'Scansiona più host'], 'Mezzo handshake: veloce e meno "rumoroso" nei log delle applicazioni. Serve root perché costruisce pacchetti a mano.'),
    S('`nmap -sn 192.168.3.0/24` cosa ti dice?', ['*Quali dispositivi della rete sono accesi', 'Le porte aperte di tutti', 'Il tuo IP pubblico', 'Le password del Wi-Fi'], '`-sn` = niente scansione delle porte, solo scoperta degli host (ping, ARP).'),
    S('nmap dice `22/tcp open ssh OpenSSH 8.9`. Grazie a che opzione vedi la versione?', ['*`-sV`', '`-O`', '`-p-`', '`-sn`'], '`-sV` parla con il servizio per riconoscerlo. Versione = puoi cercare vulnerabilità note (CVE).'),
    S('Puoi lanciare nmap sulla rete della scuola "solo per vedere"?', ['*No: senza autorizzazione è vietato e può essere reato', 'Sì, se non entri da nessuna parte', 'Sì, con -sn', 'Sì, di sera'], 'Anche la ricognizione su sistemi altrui senza permesso può configurare reati (es. art. 615-ter c.p. se diventa accesso) e di sicuro viola il regolamento. Laboratori: la tua VM, TryHackMe, scanme.nmap.org.'),
    S('Scansione di default, senza `-p`: quante porte controlla nmap?', ['*Le 1000 più comuni', 'Tutte le 65535', 'Solo la 80', 'Le prime 1024'], 'Per questo un servizio su una porta strana (es. 31790) può sfuggire: in Bandit 16→17 si scansiona l\'intervallo 31000–32000.'),
  ],
  compiti: [
    C('nmap sul loopback', 'Offline: avvia due server (Python sulla 8000, nc sulla 31337). Poi `nmap 127.0.0.1` e `nmap -p 31000-32000 127.0.0.1`. Quale porta trovi in ciascuna scansione e perché?', 'La prima trova la 8000 (fra le 1000 comuni), non la 31337; la seconda trova la 31337.', 'python -m http.server 8000 &\nnc -lk 31337 &\nnmap 127.0.0.1\nnmap -p 31000-32000 127.0.0.1\nnmap -sV -p 8000 127.0.0.1\nkill %1 %2', '`-sV` sulla 8000 riconosce "SimpleHTTPServer" e la versione di Python. Se nmap dice "Host seems down", aggiungi `-Pn`.', { dove: 'termux' }),
    C('La tua rete di casa', 'Su Kali, a casa: scopri i dispositivi accesi nella tua /24, poi scansiona le porte del router. Annota cosa trovi e ragiona su ogni porta aperta.', 'Un elenco di host (PC, telefoni, TV...) e qualche porta del router (53, 80, 443...).', 'nmap -sn 192.168.3.0/24\nsudo nmap -sV 192.168.3.1', 'Una porta aperta sul router dal lato LAN è normale (pannello web, DNS). Dal lato internet non dovrebbe esserci quasi niente.', { dove: 'kali' }),
    C('Su carta: leggi un nmap', 'Interpreta:\n```\nPORT     STATE    SERVICE VERSION\n22/tcp   open     ssh     OpenSSH 7.2p2 Ubuntu\n80/tcp   open     http    Apache httpd 2.4.18\n139/tcp  filtered netbios-ssn\n3306/tcp closed   mysql\n```\nCosa faresti dopo, su una macchina di laboratorio?', 'Una riga di ragionamento per porta.', '22: SSH, versione vecchia (Ubuntu 16.04): cercare CVE, provare credenziali deboli solo se è il tuo lab.\n80: sito web: aprirlo, curl -I, cercare pagine nascoste (dirb/gobuster).\n139: un firewall la filtra, la ignori per ora.\n3306: MySQL non ascolta lì: niente.', 'È la "scala della ricognizione": porta → servizio → versione → vulnerabilità note → verifica.', { dove: 'carta' }),
  ],
};
