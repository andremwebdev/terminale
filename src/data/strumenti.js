// Schede degli strumenti. Aggiornate al set realmente installato nel laboratorio.
export const STRUMENTI = {
 "id": "tools",
 "nome": "Strumenti",
 "icona": "[]",
 "desc": "Guida pratica a tutto l'arsenale: cosa fa ogni strumento, le opzioni che userai davvero, esempi, e se gira offline, su rete o solo con internet.",
 "moduli": [
  {
   "id": "t-recon",
   "nome": "Ricognizione: porta aperta, e adesso?",
   "lezioni": [
    {
     "id": "t-recon-scala",
     "nome": "La scala della ricognizione",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Trovare una porta aperta è solo il primo passo. Una porta aperta significa una cosa sola: <b>lì c'è un servizio in ascolto</b>. Il lavoro vero è capire <i>cosa</i> c'è e <i>come</i> ci interagisci. È una scala, dal «guardo» al «ci parlo»."
      },
      {
       "t": "h",
       "x": "Gradino 1 — Trova le porte"
      },
      {
       "t": "cmd",
       "x": "nmap 192.168.1.10",
       "d": "scopre quali porte sono aperte su quel dispositivo"
      },
      {
       "t": "h",
       "x": "Gradino 2 — Capisci cosa c'è dietro"
      },
      {
       "t": "p",
       "x": "Una porta è un numero, non ti dice quale programma né quale versione. E la versione è tutto: una versione vecchia = buchi noti."
      },
      {
       "t": "cmd",
       "x": "nmap -sV 192.168.1.10",
       "d": "-sV = service version: prova a dirti «porta 80, Apache 2.4.49» invece di solo «80 aperta»"
      },
      {
       "t": "cmd",
       "x": "nc 192.168.1.10 22",
       "d": "banner grabbing: ti colleghi a mano e spesso il servizio si presenta (es. SSH-2.0-OpenSSH_8.2)"
      },
      {
       "t": "h",
       "x": "Gradino 3 — Interagisci con lo strumento giusto"
      },
      {
       "t": "tab",
       "rows": [
        [
         "80 / 443 (web)",
         "esplori, cerchi pagine nascoste, vulnerabilità → curl, nikto, dirb"
        ],
        [
         "web + database",
         "testi SQL injection → sqlmap"
        ],
        [
         "22 (SSH)",
         "provi accesso, studi la versione → ssh"
        ],
        [
         "21 (FTP)",
         "vedi se c'è accesso anonimo → nc, curl"
        ],
        [
         "porta muta",
         "ci parli a mano per capire il protocollo → nc"
        ]
       ]
      },
      {
       "t": "h",
       "x": "Gradino 4 — Cerca falle note della versione"
      },
      {
       "t": "p",
       "x": "Sai «Apache 2.4.49»? Cerchi se quella versione ha vulnerabilità conosciute (numero versione + «CVE» o «exploit»). Questo gradino lo fai meglio su PC con l'arsenale completo."
      },
      {
       "t": "nota",
       "x": "Il filo: <b>trova (nmap) → identifica (nmap -sV, netcat) → interagisci (curl/nikto/sqlmap/ssh) → cerca falle note</b>. netcat è lo strumento del gradino 2, il più sottovalutato."
      },
      {
       "t": "nota",
       "x": "⚠️ Tutta la scala vale solo su reti/sistemi <b>tuoi</b> o con permesso scritto. Il terreno di gioco ideale è un sito-palestra (DVWA) montato in locale sul tuo PC: tuo al 100%, legale."
      }
     ]
    },
    {
     "id": "t-porte",
     "nome": "Tabella delle porte",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Le porte più comuni che incontrerai, con cosa gira dietro. Quando nmap te ne segnala una aperta, torna qui."
      },
      {
       "t": "h",
       "x": "Web e trasferimento"
      },
      {
       "t": "tab",
       "rows": [
        [
         "80",
         "HTTP — siti web non cifrati"
        ],
        [
         "443",
         "HTTPS — siti web cifrati (TLS)"
        ],
        [
         "8080",
         "HTTP alternativa — server di sviluppo, proxy (Burp usa questa)"
        ],
        [
         "8443",
         "HTTPS alternativa"
        ],
        [
         "21",
         "FTP — trasferimento file (vecchio, in chiaro)"
        ],
        [
         "22",
         "SSH / SFTP — accesso remoto cifrato e trasferimento file sicuro"
        ],
        [
         "69",
         "TFTP — FTP minimale senza autenticazione"
        ]
       ]
      },
      {
       "t": "h",
       "x": "Posta"
      },
      {
       "t": "tab",
       "rows": [
        [
         "25",
         "SMTP — invio email tra server"
        ],
        [
         "110",
         "POP3 — ricezione email (scarica)"
        ],
        [
         "143",
         "IMAP — ricezione email (resta sul server)"
        ],
        [
         "465 / 587",
         "SMTP cifrato — invio email sicuro"
        ],
        [
         "993",
         "IMAP cifrato"
        ],
        [
         "995",
         "POP3 cifrato"
        ]
       ]
      },
      {
       "t": "h",
       "x": "Nomi, rete, gestione"
      },
      {
       "t": "tab",
       "rows": [
        [
         "53",
         "DNS — risoluzione nome→IP"
        ],
        [
         "67 / 68",
         "DHCP — assegnazione automatica degli IP"
        ],
        [
         "123",
         "NTP — sincronizzazione dell'ora"
        ],
        [
         "161 / 162",
         "SNMP — monitoraggio dispositivi di rete"
        ],
        [
         "389",
         "LDAP — directory di utenti (reti aziendali)"
        ],
        [
         "636",
         "LDAP cifrato"
        ]
       ]
      },
      {
       "t": "h",
       "x": "Database"
      },
      {
       "t": "tab",
       "rows": [
        [
         "3306",
         "MySQL / MariaDB"
        ],
        [
         "5432",
         "PostgreSQL"
        ],
        [
         "1433",
         "Microsoft SQL Server"
        ],
        [
         "1521",
         "Oracle DB"
        ],
        [
         "27017",
         "MongoDB"
        ],
        [
         "6379",
         "Redis"
        ]
       ]
      },
      {
       "t": "h",
       "x": "Accesso remoto e condivisione"
      },
      {
       "t": "tab",
       "rows": [
        [
         "3389",
         "RDP — desktop remoto Windows"
        ],
        [
         "5900",
         "VNC — desktop remoto"
        ],
        [
         "139 / 445",
         "SMB — condivisione file Windows (storico bersaglio di attacchi)"
        ],
        [
         "111",
         "RPC — chiamate di procedura remote"
        ],
        [
         "23",
         "Telnet — accesso remoto in chiaro (obsoleto e insicuro)"
        ]
       ]
      },
      {
       "t": "nota",
       "x": "Le porte 0–1023 sono dette «well-known» (assegnate a servizi standard). Da 1024 in su sono libere: lì spesso girano server di sviluppo, app custom, servizi non standard — ed è lì che si trovano le cose interessanti."
      },
      {
       "t": "nota",
       "x": "Porta aperta ≠ vulnerabile. Significa solo «servizio in ascolto». Il rischio dipende da <i>cosa</i> gira e in che <i>versione</i>: per questo il gradino 2 (identificare) è il cuore."
      }
     ]
    }
   ]
  },
  {
   "id": "t-rete-tools",
   "nome": "Strumenti di rete",
   "lezioni": [
    {
     "id": "t-ifconfig",
     "nome": "ifconfig / ip — dove sei",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Il punto di partenza di tutto: capire la tua posizione nella rete. Che IP hai, qual è il router, com'è fatta la rete. Da qui ricavi cosa dare in pasto a nmap."
      },
      {
       "t": "cmd",
       "x": "ifconfig",
       "d": "mostra le interfacce con IP e MAC (net-tools). USO: niente"
      },
      {
       "t": "cmd",
       "x": "ip addr",
       "d": "stessa cosa, versione moderna (iproute2)"
      },
      {
       "t": "cmd",
       "x": "ip route",
       "d": "mostra il gateway: la porta d'uscita della rete"
      },
      {
       "t": "cmd",
       "x": "ping 192.168.1.1",
       "d": "verifica se un dispositivo risponde. USO: rete"
      },
      {
       "t": "cmd",
       "x": "ping -c 4 192.168.1.1",
       "d": "-c 4 = manda solo 4 ping e si ferma (senza, va all'infinito, Ctrl+C per fermarlo)"
      },
      {
       "t": "h",
       "x": "Come leggere il tuo IP per nmap"
      },
      {
       "t": "p",
       "x": "Se ifconfig ti dà <code>inet 172.20.10.2</code>, la tua sottorete è <code>172.20.10.0/24</code>: è quella che darai a nmap per scansionare tutti i vicini."
      },
      {
       "t": "prova",
       "x": "Lancia ifconfig, trova il tuo IP, e ricava la sottorete /24.",
       "target": "Devi saper dire il tuo IP e la rete da scansionare (es. 172.20.10.0/24)."
      }
     ]
    },
    {
     "id": "t-nmap",
     "nome": "nmap — lo scanner",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "nmap esplora una rete: quali dispositivi ci sono, quali porte aperte, quali servizi. È lo strumento di ricognizione per eccellenza. USO: rete (lavora dentro la rete, non serve internet)."
      },
      {
       "t": "h",
       "x": "Scoperta host — chi c'è"
      },
      {
       "t": "cmd",
       "x": "nmap -sn 172.20.10.0/24",
       "d": "-sn = solo scoperta host: chi è vivo, senza scansionare porte. Veloce"
      },
      {
       "t": "h",
       "x": "Scansione porte"
      },
      {
       "t": "cmd",
       "x": "nmap 172.20.10.5",
       "d": "scansiona le 1000 porte più comuni del dispositivo"
      },
      {
       "t": "cmd",
       "x": "nmap -p 22,80,443 172.20.10.5",
       "d": "-p = solo porte specifiche"
      },
      {
       "t": "cmd",
       "x": "nmap -p- 172.20.10.5",
       "d": "-p- = TUTTE le 65535 porte (lento ma completo)"
      },
      {
       "t": "cmd",
       "x": "nmap -F 172.20.10.5",
       "d": "-F = fast: solo le 100 più comuni (veloce)"
      },
      {
       "t": "h",
       "x": "Identificare servizi e sistema"
      },
      {
       "t": "cmd",
       "x": "nmap -sV 172.20.10.5",
       "d": "-sV = versione dei servizi su ogni porta. Fondamentale"
      },
      {
       "t": "cmd",
       "x": "nmap -O 172.20.10.5",
       "d": "-O = prova a indovinare il sistema operativo (spesso serve root)"
      },
      {
       "t": "cmd",
       "x": "nmap -A 172.20.10.5",
       "d": "-A = tutto insieme: versioni, OS, script. Completo ma rumoroso e lento"
      },
      {
       "t": "h",
       "x": "Velocità e output"
      },
      {
       "t": "cmd",
       "x": "nmap -T4 172.20.10.5",
       "d": "-T4 = più veloce (-T0 lentissimo/furtivo ... -T5 aggressivo)"
      },
      {
       "t": "cmd",
       "x": "nmap -oN risultato.txt 172.20.10.5",
       "d": "-oN = salva il risultato in un file di testo"
      },
      {
       "t": "nota",
       "x": "Gli script NSE (<code>--script</code>) estendono nmap con controlli specifici, es. <code>nmap --script vuln IP</code> cerca vulnerabilità note. Avanzato, ma potente."
      },
      {
       "t": "prova",
       "x": "Fai una scoperta host sulla tua rete, poi scansiona con -sV il dispositivo che fa da gateway.",
       "target": "Devi ottenere un elenco di porte aperte con, dove possibile, il nome del servizio."
      }
     ]
    },
    {
     "id": "t-netcat",
     "nome": "netcat (nc) — il coltellino svizzero",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "netcat apre connessioni di rete grezze: ti colleghi a una porta «a mano», mandi e ricevi dati puri. È lo strumento che trasforma «c'è una porta aperta» in «ci sto parlando e so cosa c'è». USO: rete."
      },
      {
       "t": "h",
       "x": "Banner grabbing — farsi presentare"
      },
      {
       "t": "cmd",
       "x": "nc 172.20.10.5 22",
       "d": "ti colleghi alla porta: molti servizi si presentano con nome e versione"
      },
      {
       "t": "cmd",
       "x": "nc -v 172.20.10.5 80",
       "d": "-v = verbose: ti dice cosa sta succedendo nella connessione"
      },
      {
       "t": "h",
       "x": "Testare se una porta è aperta"
      },
      {
       "t": "cmd",
       "x": "nc -zv 172.20.10.5 20-25",
       "d": "-z = solo test (non manda dati), -v = mostra; qui prova le porte 20-25"
      },
      {
       "t": "h",
       "x": "Mettersi in ascolto (fare da server)"
      },
      {
       "t": "cmd",
       "x": "nc -lvp 4444",
       "d": "-l = listen, -p = porta: si mette in ascolto sulla 4444. Utile per capire client/server"
      },
      {
       "t": "p",
       "x": "Esperimento classico: su un terminale <code>nc -lvp 4444</code> (server), su un altro <code>nc IP 4444</code> (client). Quello che scrivi da una parte appare dall'altra: hai creato una chat grezza. Ti fa <i>vedere</i> cos'è una connessione."
      },
      {
       "t": "h",
       "x": "Parlare HTTP a mano"
      },
      {
       "t": "out",
       "x": "nc esempio.com 80\nGET / HTTP/1.1\nHost: esempio.com\n\n"
      },
      {
       "t": "p",
       "x": "Ti colleghi alla porta 80 e scrivi tu la richiesta HTTP a mano (ricordi i metodi GET?). Il server risponde con la pagina grezza. È il modo più puro per capire come funziona il web sotto il cofano."
      }
     ]
    },
    {
     "id": "t-socat",
     "nome": "socat — netcat con i superpoteri",
     "fascia": "buono",
     "corpo": [
      {
       "t": "p",
       "x": "<b>socat</b> collega due «cose» qualsiasi e ci fa passare i dati: due porte, una porta e un file, una porta e un programma. Dove nc fa un tubo semplice, socat fa tubi complicati. USO: rete."
      },
      {
       "t": "cmd",
       "x": "socat TCP-LISTEN:9000,fork SYSTEM:'echo ciao'",
       "d": "mette in ascolto la porta 9000: a chi si collega risponde eseguendo un comando"
      },
      {
       "t": "cmd",
       "x": "socat - TCP:host:9000",
       "d": "ti colleghi a un servizio e gli parli dalla tastiera (come nc)"
      },
      {
       "t": "nota",
       "x": "È lo strumento con cui, nel laboratorio, vengono accesi i piccoli servizi-bersaglio delle missioni di rete."
      }
     ]
    },
    {
     "id": "t-dns-tools",
     "nome": "dig, whois, traceroute",
     "fascia": "utile",
     "corpo": [
      {
       "t": "h",
       "x": "dig — interrogare il DNS"
      },
      {
       "t": "cmd",
       "x": "dig esempio.com",
       "d": "chiede al DNS l'IP di quel nome. USO: internet"
      },
      {
       "t": "cmd",
       "x": "dig esempio.com +short",
       "d": "+short = solo la risposta essenziale (l'IP), senza contorno"
      },
      {
       "t": "cmd",
       "x": "dig esempio.com MX",
       "d": "MX = chiede i server di posta del dominio (A=indirizzi, NS=name server, TXT=testo)"
      },
      {
       "t": "cmd",
       "x": "dig @8.8.8.8 esempio.com",
       "d": "@ = usa un DNS specifico (qui quello di Google)"
      },
      {
       "t": "h",
       "x": "whois — chi possiede un dominio"
      },
      {
       "t": "cmd",
       "x": "whois esempio.com",
       "d": "proprietario, date, registrar del dominio. USO: internet"
      },
      {
       "t": "cmd",
       "x": "whois 8.8.8.8",
       "d": "funziona anche sugli IP: a chi appartiene quel blocco"
      },
      {
       "t": "h",
       "x": "traceroute — il percorso dei pacchetti"
      },
      {
       "t": "cmd",
       "x": "traceroute esempio.com",
       "d": "mostra ogni «salto» (router) che i pacchetti attraversano per arrivare. USO: rete/internet"
      },
      {
       "t": "nota",
       "x": "traceroute è didattico: vedi concretamente che per raggiungere un sito i tuoi pacchetti passano da tanti router in fila. Il modello a strati di cui parla la sezione Reti, reso visibile."
      }
     ]
    },
    {
     "id": "t-tcpdump",
     "nome": "tcpdump — guardare i pacchetti",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "tcpdump cattura il traffico che passa dalla tua interfaccia e te lo mostra pacchetto per pacchetto. Il cugino da terminale di Wireshark. USO: rete."
      },
      {
       "t": "cmd",
       "x": "tcpdump -i any",
       "d": "-i = interfaccia; «any» = tutte. Ctrl+C per fermare"
      },
      {
       "t": "cmd",
       "x": "tcpdump -n port 80",
       "d": "-n = non tradurre IP in nomi (più chiaro); solo traffico sulla porta 80"
      },
      {
       "t": "cmd",
       "x": "tcpdump host 172.20.10.5",
       "d": "solo il traffico da/verso quel dispositivo"
      },
      {
       "t": "cmd",
       "x": "tcpdump -w cattura.pcap",
       "d": "-w = salva su file (poi apribile in Wireshark sul PC)"
      },
      {
       "t": "nota",
       "x": "⚠️ Su Termux SENZA ROOT tcpdump cattura poco o niente: l'accesso di basso livello alla rete è negato da Android. Non è un bug: è il limite del no-root. Lo userai davvero sul PC Linux (con sudo) o sul fisso. Sul telefono: conoscilo, non contarci."
      }
     ]
    }
   ]
  },
  {
   "id": "t-web-tools",
   "nome": "Strumenti web",
   "lezioni": [
    {
     "id": "t-curl",
     "nome": "curl — parlare con i server",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "curl fa richieste HTTP da terminale: interroga un server e ti mostra la risposta grezza. Strumento di rete E di web dev (provi le tue API). USO: rete/internet."
      },
      {
       "t": "cmd",
       "x": "curl http://172.20.10.5",
       "d": "scarica e stampa la pagina di quel dispositivo"
      },
      {
       "t": "cmd",
       "x": "curl -I esempio.com",
       "d": "-I = solo le intestazioni (header) e il codice di stato, non il contenuto"
      },
      {
       "t": "cmd",
       "x": "curl -v esempio.com",
       "d": "-v = verbose: mostra TUTTA la conversazione, richiesta e risposta"
      },
      {
       "t": "cmd",
       "x": "curl -L esempio.com",
       "d": "-L = segui i redirect (301/302) fino alla pagina finale"
      },
      {
       "t": "cmd",
       "x": "curl -o pagina.html esempio.com",
       "d": "-o = salva la risposta in un file"
      },
      {
       "t": "h",
       "x": "Inviare dati (provare un POST)"
      },
      {
       "t": "cmd",
       "x": "curl -X POST -d \"nome=andrea\" esempio.com",
       "d": "-X sceglie il metodo, -d invia dati nel corpo"
      },
      {
       "t": "cmd",
       "x": "curl -H \"Content-Type: application/json\" -d '{\"k\":1}' url",
       "d": "-H = aggiungi un header (qui dici che mandi JSON)"
      },
      {
       "t": "nota",
       "x": "Combinalo con jq per leggere risposte JSON: <code>curl url | jq</code>. curl prende i dati, jq li formatta leggibili."
      }
     ]
    },
    {
     "id": "t-ffuf",
     "nome": "ffuf — trovare pagine nascoste",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Un sito mostra solo i link che vuole. Ma spesso ci sono cartelle e pagine <b>non linkate</b> da nessuna parte: <code>/admin</code>, <code>/backup</code>, file di configurazione. <b>ffuf</b> le trova provando una lista di nomi e guardando come risponde il server. USO: rete/web (serve un server da interrogare)."
      },
      {
       "t": "h",
       "x": "L'idea: FUZZ al posto da indovinare"
      },
      {
       "t": "cmd",
       "x": "ffuf -w lista.txt -u http://sito/FUZZ",
       "d": "per ogni parola di lista.txt prova http://sito/<parola> e stampa quelle che esistono"
      },
      {
       "t": "cmd",
       "x": "ffuf -w lista.txt -u http://sito/FUZZ -mc 200,301",
       "d": "-mc = mostra solo certi codici (200 = c'è, 301 = redirige). Taglia il rumore"
      },
      {
       "t": "cmd",
       "x": "ffuf -w lista.txt -u http://sito/FUZZ -e .php,.txt,.bak",
       "d": "-e = prova anche queste estensioni per ogni parola"
      },
      {
       "t": "cmd",
       "x": "ffuf -w utenti.txt -u http://sito/login -X POST -d 'user=FUZZ&pass=x'",
       "d": "FUZZ può stare anche nei dati inviati: qui prova tanti nomi utente"
      },
      {
       "t": "nota",
       "x": "Il risultato è una <b>lista di porte d'ingresso</b>, non la vittoria: una volta trovata la pagina, ci vai con <code>curl</code> o dal browser e vedi cosa fa."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Strumenti offensivi</b> → missione «Pagine nascoste»: c'è un sito con una cartella non linkata, trovala con ffuf e leggi il codice dentro.",
       "d": "Un sito in ascolto su 127.0.0.1 e una lista di nomi."
      }
     ]
    },
    {
     "id": "t-nikto",
     "nome": "nikto — scanner web",
     "fascia": "utile",
     "corpo": [
      {
       "t": "nota",
       "x": "<b>nikto</b> non è installato in questo laboratorio (è pesante e rumoroso). Ti basta sapere cosa fa: è uno scanner che spara centinaia di controlli noti contro un sito web (file dimenticati, versioni vecchie, configurazioni sbagliate) e ti dice dove guardare."
      },
      {
       "t": "p",
       "x": "nikto controlla un sito contro una lista di problemi noti: file pericolosi, configurazioni sbagliate, versioni software vecchie. È un check di sicurezza automatico. USO: rete/internet."
      },
      {
       "t": "p",
       "x": "<code>nikto -h http://172.20.10.5</code> — -h = host: scansiona quel sito"
      },
      {
       "t": "p",
       "x": "<code>nikto -h sito.local -p 8080</code> — -p = porta specifica (se il server non è sulla 80)"
      },
      {
       "t": "p",
       "x": "<code>nikto -h sito.local -o report.txt</code> — -o = salva il report su file"
      },
      {
       "t": "nota",
       "x": "nikto è «rumoroso»: fa tante richieste e lascia tracce evidenti nei log del server. Va benissimo sui tuoi bersagli; mai su siti altrui."
      }
     ]
    },
    {
     "id": "t-sqlmap",
     "nome": "sqlmap — SQL injection",
     "fascia": "utile",
     "corpo": [
      {
       "t": "nota",
       "x": "<b>sqlmap</b> non è installato in questo laboratorio. Concetto: automatizza l'SQL injection — trova i punti dove un sito passa i tuoi dati al database senza controllarli, e li sfrutta per leggere (o alterare) il database. Prima però vale la pena capirla a mano con <code>curl</code>."
      },
      {
       "t": "p",
       "x": "sqlmap testa in automatico la SQL injection: la falla in cui un sito prende il tuo input e lo infila in un comando al database senza controllarlo. È Python, quindi gira su Termux. USO: rete/internet (serve un bersaglio)."
      },
      {
       "t": "p",
       "x": "<code>sqlmap -u \"http://sito.local/pagina?id=1\"</code> — -u = URL con un parametro da testare (qui id)"
      },
      {
       "t": "p",
       "x": "<code>sqlmap -u \"url?id=1\" --dbs</code> — --dbs = se è vulnerabile, elenca i database presenti"
      },
      {
       "t": "p",
       "x": "<code>sqlmap -u \"url?id=1\" --tables -D nomedb</code> — --tables = elenca le tabelle del database scelto con -D"
      },
      {
       "t": "p",
       "x": "<code>sqlmap -u \"url?id=1\" --dump -T utenti</code> — --dump = estrae il contenuto della tabella (-T) scelta"
      },
      {
       "t": "p",
       "x": "<code>sqlmap -u \"url\" --batch</code> — --batch = non chiede conferme, usa le risposte di default"
      },
      {
       "t": "nota",
       "x": "sqlmap è potente e aggressivo: è lo strumento perfetto per imparare la SQL injection su un sito-palestra (DVWA), e per capire — da web dev — PERCHÉ devi sempre validare l'input lato server. Mai su siti non tuoi."
      }
     ]
    },
    {
     "id": "t-wget",
     "nome": "wget — scaricare",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "wget scarica file e pagine dal web. Simile a curl ma orientato al download e al «prendi tutto». USO: internet."
      },
      {
       "t": "cmd",
       "x": "wget https://sito.it/file.zip",
       "d": "scarica il file nella cartella corrente"
      },
      {
       "t": "cmd",
       "x": "wget -O nome.zip url",
       "d": "-O = salva con un nome che scegli tu"
      },
      {
       "t": "cmd",
       "x": "wget -c url",
       "d": "-c = continua un download interrotto invece di ricominciare"
      },
      {
       "t": "cmd",
       "x": "wget -r url",
       "d": "-r = ricorsivo: scarica una pagina e i link collegati (attento, può scaricare molto)"
      }
     ]
    }
   ]
  },
  {
   "id": "t-attacco",
   "nome": "Attacco: password e login",
   "lezioni": [
    {
     "id": "t-john",
     "nome": "john — craccare gli hash",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Le password non si salvano mai in chiaro: si salva il loro <b>hash</b> (un'impronta a senso unico). <b>john</b> (John the Ripper) prova miliardi di parole, le trasforma in hash e cerca quella che combacia. Se la password è debole, salta fuori. USO: offline."
      },
      {
       "t": "h",
       "x": "Il giro base"
      },
      {
       "t": "cmd",
       "x": "john --format=md5crypt --wordlist=lista.txt hash.txt",
       "d": "prova ogni parola di lista.txt contro gli hash nel file. <code>--format</code> dice che tipo di hash è"
      },
      {
       "t": "cmd",
       "x": "john --show --format=md5crypt hash.txt",
       "d": "rivedi le password già trovate (john le ricorda nel suo «pot»)"
      },
      {
       "t": "cmd",
       "x": "john --list=formats",
       "d": "elenca tutti i formati che conosce (se non sai quale, provalo senza --format: spesso indovina)"
      },
      {
       "t": "h",
       "x": "Hash pronti da craccare"
      },
      {
       "t": "cmd",
       "x": "ssh2john id_rsa > chiave.hash",
       "d": "trasforma una chiave privata SSH protetta da password in un hash per john. Esistono zip2john, rar2john, ecc."
      },
      {
       "t": "nota",
       "x": "john è forte quanto il suo dizionario: una password in lista cade in un lampo, una lunga e casuale no. È il motivo per cui le password buone sono <b>lunghe</b>, non «complicate»."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Strumenti offensivi</b> → missione «Craccare un hash»: c'è un hash md5 e un dizionario, trova la password.",
       "d": "Un file hash e una lista di parole."
      }
     ]
    },
    {
     "id": "t-hydra",
     "nome": "hydra — forzare un login",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Dove john attacca un hash <i>offline</i>, <b>hydra</b> attacca un <b>servizio vivo</b>: prova tante password direttamente contro un login (SSH, FTP, un form web) finché una funziona. USO: rete."
      },
      {
       "t": "h",
       "x": "Il giro base"
      },
      {
       "t": "cmd",
       "x": "hydra -l admin -P lista.txt ssh://192.168.1.10",
       "d": "-l = un utente fisso; -P = prova tutte le password del file contro il login SSH"
      },
      {
       "t": "cmd",
       "x": "hydra -L utenti.txt -P lista.txt ssh://192.168.1.10",
       "d": "-L (maiuscola) = prova anche tanti utenti diversi"
      },
      {
       "t": "cmd",
       "x": "hydra -l admin -P lista.txt -t 4 -f ssh://192.168.1.10",
       "d": "-t 4 = 4 tentativi in parallelo; -f = fermati appena ne trovi una"
      },
      {
       "t": "nota",
       "x": "È <b>rumoroso</b>: lascia tracce enormi nei log e fa scattare i blocchi anti-forza-bruta. Nella realtà è l'ultima spiaggia, non la prima mossa."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Strumenti offensivi</b> → missione «Forzare un login»: un utente ha una password debole, trovala con hydra.",
       "d": "Un servizio SSH e una lista di password."
      }
     ]
    },
    {
     "id": "t-nc-banner",
     "nome": "netcat come sonda",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Oltre a essere il coltellino svizzero già visto, <b>nc</b> è il modo più veloce per «bussare» a una porta e vedere chi risponde: tanti servizi, appena ti colleghi, si presentano con un <b>banner</b> (nome e versione). USO: rete."
      },
      {
       "t": "cmd",
       "x": "nc 192.168.1.10 22",
       "d": "ti colleghi alla porta: SSH ti risponde con qualcosa tipo <code>SSH-2.0-OpenSSH_9.6</code>"
      },
      {
       "t": "cmd",
       "x": "nc -w 3 192.168.1.10 21",
       "d": "-w 3 = dai 3 secondi di timeout, così non resti appeso se non arriva nulla"
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Strumenti offensivi</b> → missione «Chi risponde?»: un servizio ti manda un codice appena ti colleghi, leggilo con nc.",
       "d": "Un servizio in ascolto su una porta."
      }
     ]
    }
   ]
  },
  {
   "id": "t-dev-tools",
   "nome": "Sviluppo e versioni",
   "lezioni": [
    {
     "id": "t-python",
     "nome": "python — il linguaggio",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Python è il tuo backend (Flask) e lo strumento di automazione più versatile. USO: niente (il linguaggio in sé è offline; serve internet solo per pip)."
      },
      {
       "t": "cmd",
       "x": "python",
       "d": "entra nell'interprete (REPL): scrivi codice riga per riga. Esci con exit()"
      },
      {
       "t": "cmd",
       "x": "python script.py",
       "d": "esegue tutto il file"
      },
      {
       "t": "cmd",
       "x": "python -c \"print(2+2)\"",
       "d": "-c = esegui un pezzetto di codice al volo, senza entrare nel REPL"
      },
      {
       "t": "nota",
       "x": "Per aggiungere librerie Python si usa <b>pip</b> (es. <code>pip install nomelibreria</code>, oppure <code>pip list</code> per vederle). In questo laboratorio pip non c'è e servirebbe internet: la libreria <code>requests</code> è già pronta, le altre le aggiungi sulla tua macchina."
      }
     ]
    },
    {
     "id": "t-git",
     "nome": "git — versionare",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "git tiene la storia delle modifiche dei tuoi progetti: vedi cosa hai cambiato e torni indietro. USO: niente (in locale; internet solo per sincronizzare con GitHub)."
      },
      {
       "t": "cmd",
       "x": "git init",
       "d": "trasforma la cartella corrente in un repository git"
      },
      {
       "t": "cmd",
       "x": "git status",
       "d": "cosa è cambiato, cosa è pronto da salvare"
      },
      {
       "t": "cmd",
       "x": "git add .",
       "d": "prepara tutti i file modificati per il salvataggio (. = tutto)"
      },
      {
       "t": "cmd",
       "x": "git add file.py",
       "d": "prepara solo un file specifico"
      },
      {
       "t": "cmd",
       "x": "git commit -m \"descrizione\"",
       "d": "salva uno scatto dello stato con un messaggio"
      },
      {
       "t": "cmd",
       "x": "git log",
       "d": "la storia dei salvataggi"
      },
      {
       "t": "cmd",
       "x": "git log --oneline",
       "d": "la stessa storia in forma compatta, una riga per commit"
      },
      {
       "t": "cmd",
       "x": "git diff",
       "d": "mostra esattamente cosa è cambiato rispetto all'ultimo salvataggio"
      },
      {
       "t": "nota",
       "x": "Flusso base: modifichi → <code>git add</code> → <code>git commit -m \"cosa ho fatto\"</code>. Fai commit piccoli e frequenti con messaggi chiari: così torni indietro con precisione."
      }
     ]
    },
    {
     "id": "t-ssh",
     "nome": "ssh — collegarsi da remoto",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "ssh apre un terminale su un'altra macchina, via rete, cifrato. È come comanderai il Raspberry Pi. Viaggia sulla porta 22, su TCP. USO: rete."
      },
      {
       "t": "cmd",
       "x": "ssh utente@172.20.10.50",
       "d": "ti colleghi a quella macchina come quell'utente"
      },
      {
       "t": "cmd",
       "x": "ssh -p 2222 utente@IP",
       "d": "-p = porta, se SSH non è sulla 22 standard"
      },
      {
       "t": "cmd",
       "x": "scp file.txt utente@IP:/percorso/",
       "d": "scp = copia un file su una macchina remota via SSH"
      },
      {
       "t": "cmd",
       "x": "scp utente@IP:/percorso/file.txt .",
       "d": "...o scarica un file dalla macchina remota (. = qui)"
      },
      {
       "t": "nota",
       "x": "La prima volta ti chiede di confermare l'identità della macchina (la «fingerprint»): è normale, serve a non farti ingannare da un server fasullo. Lo userai sul serio col Pi."
      },
      {
       "t": "h",
       "x": "Chiavi invece di password"
      },
      {
       "t": "cmd",
       "x": "ssh-keygen -t ed25519",
       "d": "crea una coppia di chiavi: una privata (segreta, resta da te) e una pubblica (la metti sul server)"
      },
      {
       "t": "cmd",
       "x": "ssh -i chiave_privata utente@host",
       "d": "-i = entra usando quella chiave privata invece della password"
      },
      {
       "t": "nota",
       "x": "Una <b>chiave privata</b> vale come una password: se ne trovi una leggibile che non dovrebbe esserlo, spesso è la via d'ingresso. È un classico delle sfide del laboratorio."
      }
     ]
    }
   ]
  },
  {
   "id": "t-analisi",
   "nome": "Analisi: file, processi, poteri",
   "lezioni": [
    {
     "id": "t-lsof",
     "nome": "lsof — chi usa cosa",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "<b>lsof</b> = <i>list open files</i>. In Linux «tutto è un file'', porte di rete comprese: lsof ti dice quale programma tiene aperto un file o è in ascolto su una porta. USO: offline (serve sudo per vedere i processi altrui)."
      },
      {
       "t": "cmd",
       "x": "sudo lsof -i",
       "d": "tutte le connessioni e le porte in ascolto, con il programma che le tiene"
      },
      {
       "t": "cmd",
       "x": "sudo lsof -i :8080",
       "d": "chi sta usando la porta 8080? La colonna COMMAND è il nome del programma"
      },
      {
       "t": "cmd",
       "x": "lsof /var/log/sistema.log",
       "d": "quali processi tengono aperto questo file"
      },
      {
       "t": "cmd",
       "x": "sudo lsof -u studente",
       "d": "tutti i file aperti dall'utente studente"
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Analisi e ispezione</b> → missione «Chi ascolta?»: un programma è in ascolto su una porta, scopri come si chiama.",
       "d": "Un programma in ascolto e sudo."
      }
     ]
    },
    {
     "id": "t-strace",
     "nome": "strace — spiare un programma",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "<b>strace</b> mostra ogni <b>chiamata di sistema</b> che un programma fa: ogni file che apre, ogni connessione, ogni lettura. È come mettergli un microfono addosso: capisci cosa fa <i>davvero</i>, non cosa dice di fare. USO: offline."
      },
      {
       "t": "cmd",
       "x": "strace ./programma",
       "d": "stampa tutte le syscall mentre il programma gira"
      },
      {
       "t": "cmd",
       "x": "strace -f ./programma",
       "d": "-f = segui anche i processi figli che lancia"
      },
      {
       "t": "cmd",
       "x": "strace -e openat ./programma",
       "d": "-e = filtra un tipo solo (qui: le aperture di file)"
      },
      {
       "t": "cmd",
       "x": "strace -f ./programma 2>&1 | grep chiave",
       "d": "il trucco pratico: cattura tutto e cerca la parola che ti interessa"
      },
      {
       "t": "nota",
       "x": "Esiste anche <b>ltrace</b>, che mostra le chiamate alle <i>librerie</i> invece che al kernel. Su questo laboratorio però non è affidabile (va in crash): sulla tua macchina lo userai come strace, con <code>ltrace ./programma</code>."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Analisi e ispezione</b> → missione «Spiare un programma»: scopri quale file nascosto legge un programma.",
       "d": "Un eseguibile da osservare."
      }
     ]
    },
    {
     "id": "t-sqlite",
     "nome": "sqlite3 — database da riga di comando",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Tantissime app salvano i dati in un file <b>SQLite</b> (<code>.db</code>, <code>.sqlite</code>): rubriche, cronologie, sessioni. <b>sqlite3</b> lo apre e lo interroghi con SQL. USO: offline."
      },
      {
       "t": "cmd",
       "x": "sqlite3 dati.db",
       "d": "apre il database; dentro usi comandi SQL e comandi speciali che iniziano con un punto"
      },
      {
       "t": "cmd",
       "x": "sqlite3 dati.db '.tables'",
       "d": "elenca le tabelle (comando speciale, col punto)"
      },
      {
       "t": "cmd",
       "x": "sqlite3 dati.db 'SELECT * FROM utenti;'",
       "d": "mostra tutto il contenuto di una tabella"
      },
      {
       "t": "cmd",
       "x": "sqlite3 dati.db \"SELECT password FROM utenti WHERE nome='admin';\"",
       "d": "cerca una riga precisa. Nota gli apici singoli attorno al testo"
      },
      {
       "t": "nota",
       "x": "Dentro una query, il testo va tra <b>apici singoli</b> (<code>'admin'</code>). Gli apici doppi SQLite li legge come nomi di colonna: un errore facile da fare."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, corso <b>Analisi e ispezione</b> → missione «Dentro un database»: trova il codice di un cliente dentro un file .db.",
       "d": "Un file .db da interrogare."
      }
     ]
    },
    {
     "id": "t-jq",
     "nome": "jq — leggere il JSON",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Le API web rispondono in <b>JSON</b>: comodo per i programmi, illeggibile a occhio quando è tutto su una riga. <b>jq</b> lo impagina e ti fa pescare solo i pezzi che vuoi. USO: offline (ma di solito lo usi sui dati scaricati da internet)."
      },
      {
       "t": "cmd",
       "x": "curl -s api/utenti | jq",
       "d": "-s = curl silenzioso; jq senza argomenti impagina e colora tutto"
      },
      {
       "t": "cmd",
       "x": "cat dati.json | jq '.nome'",
       "d": "tira fuori solo il campo nome"
      },
      {
       "t": "cmd",
       "x": "cat dati.json | jq '.utenti[].email'",
       "d": "da una lista, l'email di ogni elemento"
      },
      {
       "t": "cmd",
       "x": "cat dati.json | jq '.utenti | length'",
       "d": "quanti elementi ha la lista"
      }
     ]
    },
    {
     "id": "t-xxd",
     "nome": "xxd / hexyl — guardare i byte",
     "fascia": "buono",
     "corpo": [
      {
       "t": "p",
       "x": "A volte un file non è testo: è un'immagine, un eseguibile, dati grezzi. Per capirci qualcosa lo guardi in <b>esadecimale</b>, byte per byte. USO: offline."
      },
      {
       "t": "cmd",
       "x": "xxd file.bin | head",
       "d": "mostra il file in esa a sinistra e i caratteri leggibili a destra"
      },
      {
       "t": "cmd",
       "x": "hexyl file.bin | head",
       "d": "come xxd ma a colori: distingue a vista testo, zeri e byte speciali"
      },
      {
       "t": "cmd",
       "x": "xxd file.bin | grep -i flag",
       "d": "cerca una parola in mezzo ai byte"
      },
      {
       "t": "nota",
       "x": "I primi byte di un file sono spesso una <b>firma</b> che ne rivela il tipo vero, qualunque sia l'estensione: <code>PK</code> → zip, <code>PNG</code> → immagine PNG, <code>%PDF</code> → pdf. Il comando <code>file</code> fa questo per te."
      }
     ]
    },
    {
     "id": "t-capabilities",
     "nome": "getcap / setcap — i poteri dei binari",
     "fascia": "buono",
     "corpo": [
      {
       "t": "p",
       "x": "Non tutto è «o root o niente». Un programma può avere una <b>capability</b>: un singolo superpotere (leggere ogni file, aprire porte basse, cambiare utente) senza essere interamente root. Se un binario sbagliato ha il potere sbagliato, è una scala verso root. USO: offline."
      },
      {
       "t": "cmd",
       "x": "getcap -r / 2>/dev/null",
       "d": "-r = cerca ricorsivamente in tutto il sistema i binari con capability. Il punto di partenza di ogni scalata"
      },
      {
       "t": "cmd",
       "x": "getcap /usr/bin/python3",
       "d": "mostra le capability di un file preciso"
      },
      {
       "t": "nota",
       "x": "Esempi che contano: <code>cap_dac_read_search</code> = leggi qualunque file (anche /etc/shadow); <code>cap_setuid</code> = diventa chi vuoi, root compreso. Trovarne una su python o find è oro."
      },
      {
       "t": "prova",
       "x": "Nel laboratorio, nelle <b>sfide infinite</b> di livello 3: a volte la strada per root è proprio una capability nascosta. Cercala con <code>getcap -r /</code>.",
       "d": "Una macchina sfida di livello 3."
      }
     ]
    }
   ]
  },
  {
   "id": "t-crypto-tools",
   "nome": "Hash e crittografia",
   "lezioni": [
    {
     "id": "t-openssl",
     "nome": "openssl — la cassetta crypto",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "openssl è la cassetta degli attrezzi crittografici da riga di comando: generi hash, guardi certificati, cifri file. Didatticamente oro per <i>vedere</i> gli hash e i certificati di cui parlavamo. USO: niente per gli hash locali, internet per i certificati di siti."
      },
      {
       "t": "h",
       "x": "Generare hash"
      },
      {
       "t": "cmd",
       "x": "echo -n \"ciao\" | openssl dgst -sha256",
       "d": "calcola l'hash SHA-256 della parola «ciao». -n evita l'a-capo finale"
      },
      {
       "t": "cmd",
       "x": "echo -n \"ciao\" | openssl dgst -md5",
       "d": "stesso, con MD5 (hash più vecchio e debole)"
      },
      {
       "t": "p",
       "x": "Prova a cambiare una lettera e rifare l'hash: vedi l'<b>effetto valanga</b> — l'output si stravolge. È l'esperimento di cui parlavamo, in una riga."
      },
      {
       "t": "h",
       "x": "Guardare un certificato HTTPS"
      },
      {
       "t": "cmd",
       "x": "openssl s_client -connect esempio.com:443",
       "d": "si collega in HTTPS e ti mostra il certificato del sito (chi lo garantisce, scadenza)"
      },
      {
       "t": "h",
       "x": "Generare dati casuali"
      },
      {
       "t": "cmd",
       "x": "openssl rand -hex 16",
       "d": "genera 16 byte casuali in esadecimale: utile per password/chiavi forti"
      }
     ]
    },
    {
     "id": "t-riconoscere-hash",
     "nome": "Riconoscere un hash",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Prima di craccare un hash devi capire <b>che tipo</b> è: la lunghezza e la forma lo tradiscono. USO: offline."
      },
      {
       "t": "tab",
       "rows": [
        [
         "32 cifre esadecimali",
         "MD5 — es. <code>5f4dcc3b5aa765d61d8327deb882cf99</code>"
        ],
        [
         "40 cifre esadecimali",
         "SHA-1"
        ],
        [
         "64 cifre esadecimali",
         "SHA-256"
        ],
        [
         "inizia con <code>$1$</code>",
         "md5crypt (password Unix vecchie)"
        ],
        [
         "inizia con <code>$6$</code>",
         "SHA-512crypt (password Linux moderne, in /etc/shadow)"
        ],
        [
         "inizia con <code>$2y$</code>",
         "bcrypt"
        ]
       ]
      },
      {
       "t": "nota",
       "x": "Non serve un programma apposta: <b>john</b> prova a indovinare il formato da solo, e <code>john --list=formats</code> li elenca tutti. Per calcolare un hash al volo: <code>echo -n ciao | md5sum</code> oppure <code>openssl dgst -sha256 file</code>."
      }
     ]
    }
   ]
  },
  {
   "id": "t-term-life",
   "nome": "Vivere nel terminale",
   "lezioni": [
    {
     "id": "t-tmux",
     "nome": "tmux — più sessioni insieme",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "tmux ti dà più finestre/pannelli nello stesso terminale, e le tue sessioni restano vive anche se chiudi. Su telefono è una manna: dividi lo schermo, tieni più cose aperte. USO: niente."
      },
      {
       "t": "cmd",
       "x": "tmux",
       "d": "avvia una sessione tmux"
      },
      {
       "t": "p",
       "x": "Dentro tmux i comandi iniziano col «prefisso» <code>Ctrl+b</code>, poi un tasto:"
      },
      {
       "t": "tab",
       "rows": [
        [
         "Ctrl+b poi \"",
         "dividi lo schermo in due (sopra/sotto)"
        ],
        [
         "Ctrl+b poi %",
         "dividi in due (sinistra/destra)"
        ],
        [
         "Ctrl+b poi freccia",
         "sposta il cursore tra i pannelli"
        ],
        [
         "Ctrl+b poi c",
         "crea una nuova finestra"
        ],
        [
         "Ctrl+b poi d",
         "stacca la sessione (resta viva in sottofondo)"
        ]
       ]
      },
      {
       "t": "cmd",
       "x": "tmux attach",
       "d": "riattacca una sessione staccata (ritrovi tutto com'era)"
      },
      {
       "t": "nota",
       "x": "Il bello: fai partire qualcosa di lungo (una scansione), stacchi con Ctrl+b d, chiudi Termux, e quando riapri con <code>tmux attach</code> è ancora lì che gira. Su telefono risolve il problema «se cambio app si ferma tutto»."
      }
     ]
    },
    {
     "id": "t-nano",
     "nome": "nano / vim — scrivere file",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Prima o poi devi modificare un file dentro il terminale: una configurazione, uno script, degli appunti. Qui ci sono <b>nano</b> (facile) e <b>vim</b> (potente, ma ostico all'inizio). USO: offline."
      },
      {
       "t": "h",
       "x": "nano — quello che usi subito"
      },
      {
       "t": "cmd",
       "x": "nano note.txt",
       "d": "apre (o crea) il file. Scrivi normale; in basso vedi i comandi"
      },
      {
       "t": "nota",
       "x": "In nano, <code>^</code> vuol dire il tasto <b>Ctrl</b>. Salvare: <code>Ctrl+O</code> poi Invio. Uscire: <code>Ctrl+X</code>."
      },
      {
       "t": "h",
       "x": "vim — giusto il minimo per sopravvivere"
      },
      {
       "t": "cmd",
       "x": "vim file.txt",
       "d": "apre il file in modalità «comando»: i tasti sono ordini, non testo"
      },
      {
       "t": "nota",
       "x": "Premi <code>i</code> per scrivere (insert), <code>Esc</code> per tornare ai comandi, poi <code>:wq</code> per salvare e uscire (<code>:q!</code> per uscire buttando via tutto). Se resti bloccato in vim: <code>Esc</code> e poi <code>:q!</code>."
      }
     ]
    },
    {
     "id": "t-monitor",
     "nome": "top, tree, df — guardare il sistema",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Strumenti per vedere a colpo d'occhio cosa sta facendo la macchina: processi, spazio su disco, forma delle cartelle. USO: offline."
      },
      {
       "t": "cmd",
       "x": "top",
       "d": "processi in tempo reale, ordinati per CPU. Esci con <code>q</code>"
      },
      {
       "t": "cmd",
       "x": "ps aux",
       "d": "foto istantanea di TUTTI i processi (più comodo da filtrare con grep)"
      },
      {
       "t": "cmd",
       "x": "ps aux | grep ssh",
       "d": "trova un processo per nome"
      },
      {
       "t": "cmd",
       "x": "df -h",
       "d": "spazio su ogni disco, in formato leggibile (-h = human)"
      },
      {
       "t": "cmd",
       "x": "du -sh *",
       "d": "quanto pesa ogni cosa nella cartella corrente"
      },
      {
       "t": "cmd",
       "x": "tree",
       "d": "mostra cartelle e file ad albero. <code>tree -L 2</code> si ferma a 2 livelli"
      },
      {
       "t": "cmd",
       "x": "free -m",
       "d": "memoria RAM libera e usata, in megabyte"
      }
     ]
    }
   ]
  },
  {
   "id": "t-py-libs",
   "nome": "Librerie Python",
   "lezioni": [
    {
     "id": "t-requests",
     "nome": "requests — web da Python",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "La libreria requests fa quello che fa curl, ma da dentro Python: richieste HTTP in poche righe. Qui si legano rete e web dev. USO: internet (o rete verso server locali)."
      },
      {
       "t": "out",
       "x": "import requests\nr = requests.get(\"https://sito.it/dati\")\nprint(r.status_code)   # il codice di stato (200, 404...)\nprint(r.text)          # il contenuto grezzo\nprint(r.json())        # se è JSON, lo trasforma in dizionario"
      },
      {
       "t": "out",
       "x": "# inviare dati (POST)\nr = requests.post(\"https://sito.it/api\", json={\"nome\": \"andrea\"})\nprint(r.status_code)"
      },
      {
       "t": "nota",
       "x": "È il ponte tra quello che fai a mano con curl e l'automazione: con requests scrivi script che interrogano siti e API e poi elaborano la risposta con tutta la logica di Python."
      }
     ]
    },
    {
     "id": "t-rich",
     "nome": "rich — output bello",
     "fascia": "buono",
     "corpo": [
      {
       "t": "nota",
       "x": "Non è installata in questo laboratorio (c'è solo <code>requests</code>). La scheda resta come concetto: su una tua macchina la aggiungi con <code>pip install</code>."
      },
      {
       "t": "p",
       "x": "rich rende i tuoi script Python belli da vedere nel terminale: colori, tabelle, barre di progresso. USO: niente."
      },
      {
       "t": "out",
       "x": "from rich import print\nprint(\"[bold green]Fatto![/bold green] tutto ok\")\n\nfrom rich.table import Table\nt = Table(title=\"Porte\")\nt.add_column(\"Porta\")\nt.add_column(\"Servizio\")\nt.add_row(\"22\", \"SSH\")\nprint(t)"
      },
      {
       "t": "nota",
       "x": "Quando scriverai i tuoi tool di automazione, rich li fa sembrare professionali con pochissimo sforzo. Opzionale ma soddisfacente."
      }
     ]
    },
    {
     "id": "t-scapy",
     "nome": "scapy — pacchetti da Python",
     "fascia": "buono",
     "corpo": [
      {
       "t": "nota",
       "x": "Non è installata in questo laboratorio (c'è solo <code>requests</code>). La scheda resta come concetto: su una tua macchina la aggiungi con <code>pip install</code>."
      },
      {
       "t": "p",
       "x": "scapy ti fa costruire e analizzare pacchetti di rete da Python, mattone per mattone. Didatticamente potentissimo per capire cosa c'è DENTRO un pacchetto. USO: rete (senza root alcune funzioni di invio sono limitate su Android)."
      },
      {
       "t": "out",
       "x": "from scapy.all import *\npkt = IP(dst=\"8.8.8.8\")/ICMP()   # costruisci un ping a mano\npkt.show()                         # guarda com'è fatto dentro"
      },
      {
       "t": "nota",
       "x": "Qui tocchi con mano i «strati» della rete di cui parla la sezione Reti: un pacchetto è IP + ICMP impilati, e scapy te li fa vedere e montare pezzo per pezzo. Su telefono senza root lo usi più per studiare la struttura che per inviare sul serio."
      }
     ]
    }
   ]
  },
  {
   "id": "t-wireless",
   "nome": "Wireless: l'aria intorno a te",
   "lezioni": [
    {
     "id": "t-wifi-setup",
     "nome": "Adattatore e monitor mode",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Il wireless non gira nel laboratorio emulato (niente radio nella pagina): serve un adattatore USB vero. Con l'<b>Alfa AWUS036ACS</b> (chip Realtek RTL8811AU, <code>0bda:0811</code>, dual-band AC600) metti la scheda in <b>monitor mode</b> e senti <i>tutti</i> i frame 802.11 nell'aria, non solo i tuoi."
      },
      {
       "t": "nota",
       "x": "Legge, non formalità: monitor, cattura e deauth si fanno SOLO su reti tue o con permesso scritto. Sniffare o disturbare reti altrui è reato. La sezione Wireless delle lezioni spiega come montare un campo prova legale."
      },
      {
       "t": "h",
       "x": "Il driver (il vero ostacolo)"
      },
      {
       "t": "p",
       "x": "Il RTL8811AU col driver interno al kernel naviga ma fa male il monitor. Serve il driver di morrownr, installato via DKMS (si ricompila da solo agli aggiornamenti del kernel)."
      },
      {
       "t": "cmd",
       "x": "sudo apt install -y build-essential bc dkms git linux-headers-$(uname -r)",
       "d": "strumenti per compilare + header del kernel in uso"
      },
      {
       "t": "cmd",
       "x": "git clone https://github.com/morrownr/8821au-20210708 && cd 8821au-20210708 && sudo ./install-driver.sh",
       "d": "scarica, compila e installa il driver giusto"
      },
      {
       "t": "h",
       "x": "Entrare e uscire dal monitor mode"
      },
      {
       "t": "cmd",
       "x": "sudo airmon-ng check kill",
       "d": "ferma NetworkManager/wpa_supplicant che interferiscono (fa sparire «fixed channel -1»)"
      },
      {
       "t": "cmd",
       "x": "sudo airmon-ng start wlan0",
       "d": "mette la scheda in monitor (spesso la rinomina wlan0mon)"
      },
      {
       "t": "cmd",
       "x": "sudo airmon-ng stop wlan0mon ; sudo systemctl start NetworkManager",
       "d": "torna a managed e riaccende la rete normale (non scordarlo, o resti senza internet)"
      }
     ]
    },
    {
     "id": "t-airodump",
     "nome": "airodump-ng: chi c'è nell'aria",
     "fascia": "essenziale",
     "corpo": [
      {
       "t": "p",
       "x": "Con la scheda in monitor, <code>airodump-ng</code> ti mostra gli access point (in alto: BSSID, canale, cifratura, potenza) e i client collegati (in basso). Qui il dual-band dell'ACS ripaga: guardi 2.4 E 5 GHz."
      },
      {
       "t": "cmd",
       "x": "sudo airodump-ng wlan0mon",
       "d": "scansione generale di tutto ciò che c'è"
      },
      {
       "t": "cmd",
       "x": "sudo airodump-ng --band abg wlan0mon",
       "d": "sia 2.4 GHz (b/g) sia 5 GHz (a): tante reti moderne stanno sul 5"
      },
      {
       "t": "cmd",
       "x": "sudo airodump-ng -c 6 --bssid AA:BB:CC:DD:EE:FF -w cattura wlan0mon",
       "d": "punta un AP su un canale e salva su file (serve per catturare l'handshake)"
      },
      {
       "t": "nota",
       "x": "La riga «WPA handshake: AA:BB:..» in alto a destra è il segnale che hai catturato l'handshake. Da lì si passa al cracking offline (scheda aircrack-ng)."
      }
     ]
    },
    {
     "id": "t-aireplay",
     "nome": "aireplay-ng: deauth e injection",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "<code>aireplay-ng</code> <b>spedisce</b> frame (injection). Due usi che contano: verificare che l'injection funzioni, e un deauth mirato per far rifare l'handshake a un TUO dispositivo."
      },
      {
       "t": "cmd",
       "x": "sudo aireplay-ng -9 wlan0mon",
       "d": "test injection: dice se driver e scheda iniettano davvero"
      },
      {
       "t": "cmd",
       "x": "sudo aireplay-ng -0 3 -a AP_MAC -c CLIENT_MAC wlan0mon",
       "d": "-0 = deauth; stacca 3 volte un client, che si riconnette e rifà l'handshake"
      },
      {
       "t": "nota",
       "x": "Il deauth butta giù per davvero una connessione: è un attacco. Solo sui tuoi dispositivi, sulla tua rete. Il WPA3 (e l'802.11w) rendono il deauth inefficace."
      }
     ]
    },
    {
     "id": "t-aircrack",
     "nome": "aircrack-ng / hashcat: craccare l'handshake",
     "fascia": "utile",
     "corpo": [
      {
       "t": "p",
       "x": "Catturato l'handshake, la password si trova <b>offline</b>, provando una lista di parole: identica logica degli hash con john. <code>aircrack-ng</code> va su CPU; <code>hashcat</code> è molto più veloce con una GPU."
      },
      {
       "t": "cmd",
       "x": "aircrack-ng -w lista.txt cattura-01.cap",
       "d": "prova ogni parola della lista contro l'handshake; «KEY FOUND!» = trovata"
      },
      {
       "t": "cmd",
       "x": "hcxpcapngtool -o hash.hc22000 cattura.pcapng",
       "d": "converte la cattura nel formato che hashcat mastica"
      },
      {
       "t": "cmd",
       "x": "hashcat -m 22000 hash.hc22000 lista.txt",
       "d": "cracking WPA (modo 22000), molto più rapido su scheda video"
      },
      {
       "t": "nota",
       "x": "Se la password non è in nessuna lista e non è indovinabile, non si trova: ecco perché una password lunga e casuale è la difesa numero uno."
      }
     ]
    },
    {
     "id": "t-hcx-wifite",
     "nome": "hcxdumptool e wifite",
     "fascia": "buono",
     "corpo": [
      {
       "t": "p",
       "x": "<code>hcxdumptool</code> cattura il <b>PMKID</b> direttamente dall'AP, spesso senza bisogno di un client collegato né di deauth: più pulito. <code>wifite</code> invece automatizza tutto il flusso (scan, cattura, crack) ed è ottimo per vedere come si incastrano i pezzi."
      },
      {
       "t": "cmd",
       "x": "sudo hcxdumptool -i wlan0mon -w dump.pcapng",
       "d": "cattura PMKID e handshake che passano nell'aria"
      },
      {
       "t": "cmd",
       "x": "sudo wifite",
       "d": "scan + cattura + crack in automatico (sotto usa aircrack-ng e hcxtools)"
      },
      {
       "t": "nota",
       "x": "wifite è comodo per imparare il flusso, ma fa poca didattica: una volta capito, conviene saper fare i passi a mano, così capisci cosa sta succedendo e perché."
      }
     ]
    }
   ]
  }
 ]
};
