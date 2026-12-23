// Smonta un pacchetto (frame Ethernet) livello per livello e lo spiega in italiano.
const hx = (n, c = 2) => n.toString(16).padStart(c, '0');
const mac = (u, i) => Array.from(u.subarray(i, i + 6), (b) => hx(b)).join(':');
const ip = (u, i) => u.subarray(i, i + 4).join('.');
const u16 = (u, i) => (u[i] << 8) | u[i + 1];
const u32 = (u, i) => ((u[i] << 24) | (u[i + 1] << 16) | (u[i + 2] << 8) | u[i + 3]) >>> 0;
const NOTE = { 21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 80: 'HTTP', 443: 'HTTPS' };
const porta = (p) => (NOTE[p] ? `${p} (${NOTE[p]})` : p >= 32768 ? `${p} (temporanea, scelta a caso)` : String(p));

export function smonta(u) {
  const livelli = []; const L = (n, nome, da, a, campi, cosa) => livelli.push({ n, nome, da, a, campi, cosa });
  const tipo = u16(u, 12);
  const tutti = mac(u, 0) === 'ff:ff:ff:ff:ff:ff';
  L(2, 'Ethernet', 0, 14, [['a (MAC)', tutti ? 'ff:ff:ff:ff:ff:ff (tutti)' : mac(u, 0)], ['da (MAC)', mac(u, 6)], ['contiene', tipo === 0x800 ? 'IPv4' : tipo === 0x806 ? 'ARP' : '0x' + hx(tipo, 4)]],
    'La busta che vale solo dentro la rete locale: da una scheda di rete a un\'altra.');
  const p = { livelli, byte: u, proto: 'altro', titolo: `Tipo 0x${hx(tipo, 4)}`, da: mac(u, 6), a: mac(u, 0) };
  if (tipo === 0x806) {
    const op = u16(u, 20); p.proto = 'ARP'; p.da = ip(u, 28); p.a = ip(u, 38);
    p.titolo = op === 1 ? `Chi ha ${p.a}? Dillo a ${p.da}` : `${p.da} sono io, il mio MAC è ${mac(u, 22)}`;
    L(2.5, 'ARP', 14, 42, [['operazione', op === 1 ? 'domanda' : 'risposta'], ['IP di chi parla', p.da], ['MAC di chi parla', mac(u, 22)], ['IP cercato', p.a]],
      'Traduce un indirizzo IP nel MAC della scheda che ce l\'ha. Sta a cavallo tra livello 2 e 3.');
    return p;
  }
  if (tipo !== 0x800) return p;
  const h = 14 + (u[14] & 15) * 4; const pr = u[23]; const fine = Math.min(u.length, 14 + u16(u, 16));
  p.da = ip(u, 26); p.a = ip(u, 30);
  L(3, 'IP', 14, h, [['da', p.da], ['a', p.a], ['TTL', `${u[22]} (salti rimasti)`], ['lunghezza', `${u16(u, 16)} byte`], ['contiene', { 1: 'ICMP', 6: 'TCP', 17: 'UDP' }[pr] || pr]],
    'L\'indirizzo vero del destinatario: vale anche se la rete è dall\'altra parte del mondo.');
  if (pr === 1) {
    const t = u[h]; p.proto = 'ICMP'; const seq = u16(u, h + 6);
    p.titolo = t === 8 ? `Ci sei? (ping n. ${seq})` : t === 0 ? `Ci sono! (risposta n. ${seq})` : t === 3 ? 'Non raggiungibile' : `ICMP tipo ${t}`;
    L(3, 'ICMP', h, fine, [['tipo', { 8: '8, richiesta di eco', 0: '0, risposta di eco', 3: '3, destinazione irraggiungibile' }[t] || t], ['numero', seq]], 'I messaggi di servizio della rete. Il ping è fatto di questi: non usa porte.');
  } else if (pr === 17) {
    const a = u16(u, h), b = u16(u, h + 2); p.proto = 'UDP'; p.titolo = `Dati UDP verso la porta ${b}`;
    L(4, 'UDP', h, h + 8, [['porta di partenza', porta(a)], ['porta di arrivo', porta(b)]], 'Spedisce e basta: nessuna stretta di mano, nessuna conferma.');
    if (fine > h + 8) L(7, NOTE[b] || NOTE[a] || 'Dati', h + 8, fine, [['byte', fine - h - 8]], 'Il contenuto.');
  } else if (pr === 6) {
    const a = u16(u, h), b = u16(u, h + 2), f = u[h + 13], d = h + (u[h + 12] >> 4) * 4;
    const F = [[2, 'SYN'], [16, 'ACK'], [8, 'PSH'], [1, 'FIN'], [4, 'RST']].filter(([m]) => f & m).map(([, n]) => n);
    const dati = u.subarray(d, fine); p.proto = 'TCP'; p.porte = [a, b]; p.bandiere = F;
    const S = f & 2, A = f & 16;
    p.titolo = S && !A ? `Posso parlarti sulla porta ${b}?` : S && A ? `Sì, la porta ${a} è aperta. E tu mi senti?` : f & 4 ? (A ? `No: porta ${a} chiusa, o fine brusca` : 'Chiudo di colpo')
      : f & 1 ? 'Io ho finito, chiudiamo' : dati.length ? `Eccoti ${dati.length} byte di dati` : 'Ricevuto';
    L(4, 'TCP', h, d, [['porta di partenza', porta(a)], ['porta di arrivo', porta(b)], ['bandiere', F.join(' + ') || 'nessuna'], ['numero di sequenza', u32(u, h + 4)], ['conferma fino a', A ? u32(u, h + 8) : '–']],
      'Tiene in piedi la conversazione: apre con SYN, SYN+ACK, ACK, numera i byte e conferma quelli arrivati.');
    if (dati.length) {
      const testo = Array.from(dati.subarray(0, 600), (c) => (c === 10 ? '\n' : c === 13 ? '' : c > 31 && c < 127 ? String.fromCharCode(c) : '·')).join('');
      const http = /^(GET|POST|HEAD|HTTP\/)/.test(testo), ssh = a === 22 || b === 22;
      if (http) { p.proto = 'HTTP'; p.titolo = testo.split('\n')[0]; }
      else if (ssh) { p.proto = 'SSH'; p.titolo = testo.startsWith('SSH-') ? testo.split('\n')[0] : `${dati.length} byte cifrati`; }
      L(7, http ? 'HTTP' : ssh ? 'SSH' : 'Dati', d, fine, [['byte', dati.length]], http ? 'Il contenuto, in chiaro: chiunque stia sul cavo lo legge, proprio come te adesso.' : ssh && !testo.startsWith('SSH-') ? 'Il contenuto è cifrato: anche guardandolo dal cavo, vedi solo rumore.' : 'Il contenuto.');
      livelli.at(-1).testo = testo;
    }
  }
  return p;
}
