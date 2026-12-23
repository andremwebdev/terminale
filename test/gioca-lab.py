import asyncio,time,sys
from playwright.async_api import async_playwright
CPU=float(sys.argv[1]) if len(sys.argv)>1 else 1
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':1280,'height':800}); g=await c.new_page()
    err=[]; g.on('pageerror',lambda e:err.append(str(e))); g.on('console',lambda m:err.append(m.text) if m.type=='error' else None)
    if CPU>1: s=await c.new_cdp_session(g); await s.send('Emulation.setCPUThrottlingRate',{'rate':CPU})
    await g.goto('http://localhost:8123/'); await g.screenshot(path='s0.png')
    t=time.time(); await g.click('text=Accendi'); 
    await g.wait_for_function("__lab.fase.value==='pronto'||__lab.fase.value==='errore'",timeout=180000)
    print('pronta in',round(time.time()-t,1),'s',await g.inner_text('.misure')); 
    P=await g.evaluate("(()=>{const m=__lab.partita.value;return {ip:m.server.ip,t:m.missioni.map(x=>x.testo),i:m.missioni.map(x=>x.indizi.at(-1)),s:m.server.prepara}})()")
    testo="(()=>{const b=__term.buffer.active;let r=[];for(let i=0;i<b.length;i++)r.push(b.getLine(i).translateToString(true));return r.join('\\n').trimEnd()})()"
    async def batti(s,fine='$',ms=60):
      await g.click('.xt'); t=time.time(); await g.keyboard.type(s+'\n',delay=5); await asyncio.sleep(.5)
      while time.time()-t<ms:
        x=await g.evaluate(testo)
        if x.rstrip().endswith(fine): break
        await asyncio.sleep(.15)
      out=x[x.rfind(s[:30]):]; print(f'  [{time.time()-t:.1f}s]',out[-420:].replace('\n','\n     ')); return out
    async def contr(r=None):
      if r is not None: await g.fill('#risposta',str(r))
      await g.click('button:has-text("Controlla")'); await g.wait_for_selector('.esito',timeout=60000); await asyncio.sleep(.2); print('  ->',(await g.inner_text('.esito p')));
    async def pross(): await g.click('.esito .link')
    import re
    cod=lambda s:re.findall(r'`([^`]+)`',s)
    a=cod(P['t'][0]); await contr(); await batti(f'mkdir {a[0]}'); await contr(); await batti(f'echo {a[2]} > {a[0]}/{a[1]}'); await contr(); await g.screenshot(path='s1.png'); await pross()
    f=cod(P['t'][1])[0]; await batti('ls -la'); await batti('./'+f); await contr(); await batti('chmod 755 '+f); await contr(); await batti('chmod 700 '+f); await contr(); await batti('./'+f); await pross()
    o=await batti(cod(P['i'][2])[0]); await contr('moka{x}'); await contr(re.search(r'moka\{\w+\}',o[30:]).group()); await pross()
    await g.wait_for_function("__lab.server.value==='acceso'",timeout=60000); print('server acceso')
    await g.click('nav >> text=Raggi X'); o=await batti('sudo nmap -sn 10.0.0.0/24',ms=90); await g.screenshot(path='s2.png')
    await g.click('nav >> text=Missioni'); ip=[x for x in re.findall(r'10\.0\.0\.\d+',o) if x not in('10.0.0.10','10.0.0.0')][0]; await contr(ip); await pross()
    o=await batti(f'nmap -p 8000-8999 {ip}',ms=90); porta=re.search(r'(\d{4})/tcp',o).group(1); await contr(porta); await pross()
    o=await batti(f'curl {ip}:{porta}'); chi=re.search(r'<p>(\w+) \(mag',o).group(1).lower(); ga=re.search(r'auguri a (\w+)',o).group(1).lower(); an=int(re.search(r'fa (\d+) anni',o).group(1))
    await batti(f'ssh {chi}@{ip}','?'); await batti('yes','password:'); await batti(f'{ga}{2026-an}'); o=await batti('cat segreto.txt'); await contr(re.search(r'moka\{\w+\}',o).group()); await g.screenshot(path='s3.png')
    await batti('exit'); await g.click('nav >> text=Raggi X'); await g.check('.comandi input'); await batti(f'ping -c 2 {ip}'); await g.uncheck('.comandi input'); await batti(f'curl -s {ip}:{porta} | head -3')
    await g.locator('.lista-p button:has-text("HTTP/1")').first.click(); await g.screenshot(path='s4.png')
    print('ram MB',await g.evaluate("performance.memory.usedJSHeapSize/1e6|0"))
    await g.click('nav >> text=Ripristina'); await g.wait_for_function("__lab.fase.value==='accendo'"); t=time.time(); await g.wait_for_function("__lab.fase.value==='pronto'",timeout=90000); print('ripristino',round(time.time()-t,1)); await batti('ls')
    await c.set_offline(True); await g.reload(); t=time.time(); await g.click('text=Accendi'); await g.wait_for_function("__lab.fase.value!=='via'&&(__lab.fase.value==='pronto'||__lab.fase.value==='errore')",timeout=120000); print('OFFLINE',await g.evaluate("__lab.fase.value"),round(time.time()-t,1)); await batti('python3 -c "print(2**100)"')
    await g.set_viewport_size({'width':600,'height':800}); await asyncio.sleep(.6); await g.screenshot(path='s5.png'); print('errori:',err)
    await b.close()
asyncio.run(main())
