import {V86} from '/home/claude/v86check/package/build/libv86.mjs'; import fs from 'fs'; import zlib from 'zlib';
globalThis.FileReader=class{readAsArrayBuffer(b){b.arrayBuffer().then(r=>this.onload({target:{result:r}}))}};
const L='/home/claude/lab/';const ab=p=>{const b=fs.readFileSync(p);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
const MEM=+(process.env.MEM||128)<<20;
export const macchina=(nome,initial_state)=>{const e=new V86({wasm_path:'/home/claude/v86check/package/build/v86.wasm',memory_size:MEM,vga_memory_size:2<<20,
bios:{buffer:ab(L+'dl/seabios.bin')},vga_bios:{buffer:ab(L+'dl/vgabios.bin')},...(initial_state?{initial_state:{buffer:initial_state}}:{bzimage:{buffer:ab(L+'out/vmlinuz')},initrd:{buffer:ab(L+'out/initrd.gz')}}),
hda:{buffer:new File([fs.readFileSync(L+'out/disco.sqfs')],'d'),async:true},cmdline:'console=ttyS0 tsc=reliable mitigations=off random.trust_cpu=on nowatchdog',uart1:true,autostart:true,net_device:{type:'virtio'},disable_speaker:true});
const o={avviata:new Promise(r=>e.add_listener('emulator-started',r)),e,nome,s0:'',s1:'',n:0};e.add_listener('serial0-output-byte',b=>o.s0+=String.fromCharCode(b));e.add_listener('serial1-output-byte',b=>o.s1+=String.fromCharCode(b));
o.w=(f,ms=60000)=>new Promise((r,j)=>{const t=Date.now();const i=setInterval(()=>{if(f()){clearInterval(i);r(Date.now()-t)}else if(Date.now()-t>ms){clearInterval(i);j(new Error('timeout '+nome))}},10)});
o.run=async(c,ms)=>{const id='r'+(++o.n);const t=Date.now();e.serial_send_bytes(1,new TextEncoder().encode(id+' '+Buffer.from(c).toString('base64')+'\n'));let m;await o.w(()=>m=o.s1.match(new RegExp('@@'+id+' ([^\\r\\n]*)[\\r\\n]')),ms);return{ms:Date.now()-t,out:Buffer.from(m[1],'base64').toString()}};return o};
if(process.argv[2]==='salva'){const a=macchina('a');await a.w(()=>a.s0.includes('$ ')&&a.s1.includes('@@pronto'),120000);
for(const c of ['uname -a','free -m','python3 -c "print(sum(range(10**6)))"','nmap --version | head -1','ls /sys/class/net'])console.log(c,(await a.run(c)).ms);
for(const c of ['python3 -c "import socket,json,re,subprocess,threading,http.server,urllib.request,hashlib;print(1)"','python3 -c "print(sum(range(10**6)))"','nmap --version|head -1','man ls | head -3','dropbear -V'])console.log('2a',c,await a.run(c));
await a.run('sync; N=$(free -m | awk \'/Mem/{print $4-6}\'); dd if=/dev/zero of=/rw0 bs=1M count=$N 2>/dev/null; rm -f /rw0; free -m');
await a.e.stop();const st=Buffer.from(await a.e.save_state());fs.writeFileSync(L+'out/stato.bin',st);const z=zlib.gzipSync(st,{level:9});fs.writeFileSync(L+'out/stato.gz',z);console.log('stato',st.length>>20,'MB, gz',(z.length/1e6).toFixed(1),'MB');process.exit()}
