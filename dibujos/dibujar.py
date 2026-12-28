"""Vuelve a dibujar todas las imágenes de la app. Necesita three 0.188 y esbuild (npm), playwright y Chromium.
Uso: NODE_DIR=carpeta_con_node_modules python3 dibujar.py [noche] [qué…]   (qué: mapa, sueltos, tramos, ciudades, o c1 a c6 y t1 a t6; sin nada, todo). Con «noche» hace las del modo oscuro, en mundo/noche/."""
import base64,json,os,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
AQUI=os.path.dirname(os.path.abspath(__file__)); WEB=os.path.join(AQUI,'..','web'); OUT=os.path.join(WEB,'mundo'); N=6
NOCHE='noche' in sys.argv[1:]; que=[a for a in sys.argv[1:] if a!='noche'] or ['mapa','sueltos','tramos','ciudades']
if NOCHE: OUT=os.path.join(OUT,'noche')
os.makedirs(OUT,exist_ok=True); PAR='parchesN' if NOCHE else 'parches'
tmp=tempfile.mkdtemp(); ND=os.environ.get('NODE_DIR',AQUI)
subprocess.run(['npx','esbuild',os.path.join(AQUI,'mundo.js'),'--bundle','--format=iife','--log-level=error','--outfile='+tmp+'/mundo.js'],check=True,cwd=ND,env={**os.environ,'NODE_PATH':ND+'/node_modules'})
open(tmp+'/v.html','w').write('<body><script src="mundo.js"></script>')
DJ=os.path.join(AQUI,'posiciones.json'); D=json.load(open(DJ)) if os.path.exists(DJ) else {}
def sale(n,u,d=OUT): open(os.path.join(d,n),'wb').write(base64.b64decode(u.split(',')[1]))
with sync_playwright() as p:
    b=None
    def nueva():
        """Navegador limpio: sin placa de video, la memoria no alcanza para todo de una."""
        global b
        if b: b.close()
        b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']); pg=b.new_page(); pg.set_default_timeout(0); pg.on('pageerror',lambda e:print('ERROR',e)); pg.on('console',lambda m:m.type=='error' and print('CONSOLA',m.text[:400])); pg.goto('file://'+tmp+'/v.html'); pg.evaluate("v=>{noche(v);window.w=(c,q)=>c.toDataURL('image/webp',q||.88)}",NOCHE); return pg
    if 'mapa' in que:
        pg=nueva(); r=pg.evaluate("()=>{const a=mapa([],3,1.5);return{u:w(a.c),est:a.est,mon:a.mon,tramos:a.tramos}}"); sale('mapa.webp',r['u']); D['est'],D['mon'],D['tramos']=r['est'],r['mon'],r['tramos']; D[PAR]=[]
        for i in range(1,N+1):
            q=pg.evaluate("([i,n])=>{const t=[];for(let k=i+1;k<=n;k++)t.push(k);const p=parche(mapa(t,3,1.5).c,mapa([i,...t],3,1.5).c);return[w(p.c,.95),p.x,p.y,p.w]}",[i,N]); sale('m%d.webp'%i,q[0]); D[PAR].append(q[1:])
    if 'sueltos' in que:
        pg=nueva(); r=pg.evaluate("()=>{const o=sprTren();return[w(o.c,1),o.frente,o.vagon,o.via]}"); sale('tren.webp',r[0]); D['tren']=r[1:]
        for n in range(0,N+1):
            for m in (0,1): sale('u%d%s.webp'%(n,'x' if m else ''),pg.evaluate("([n,m])=>w(sprUe(n,m).c,1)",[n,m]))
        NOCHE or sale('icono.png',pg.evaluate("()=>icono().c.toDataURL('image/png')"),AQUI)
    for n in range(1,N+1):
        if 'tramos' in que or 't%d'%n in que:
            pg=nueva()
            for v in (0,1): sale('t%d%s.webp'%(n,'b' if v else ''),pg.evaluate("([n,v])=>w(tramo(n,v,3,1.5).c)",[n,v]))
    D['ciudades']=D.get('ciudades') or [None]*N
    for n in range(1,N+1):
        if 'ciudades' in que or 'c%d'%n in que:
            pg=nueva(); r=pg.evaluate("n=>{const a=ciudad(n,false,3,1.5),b=ciudad(n,true,3,1.5);return{a:w(a.c),b:w(b.c),l:a.lab,ojo:a.ojo,cielo:a.cielo,txt:a.txt}}",n); sale('c%d.webp'%n,r.pop('a')); sale('c%db.webp'%n,r.pop('b'))
            if NOCHE: D['ciudades'][n-1]['cieloN']=r['cielo']
            else: D['ciudades'][n-1]={**(D['ciudades'][n-1] or {}),**r}
    b and b.close()
json.dump(D,open(DJ,'w'),ensure_ascii=False); open(os.path.join(WEB,'posiciones.js'),'w').write('// Lo escribe dibujos/dibujar.py: dónde queda cada cosa en las imágenes, en porcentaje.\nvar POS = '+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n')
