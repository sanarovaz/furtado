"""Graba todo lo que dice la app. Necesita: pip install piper-tts sherpa-onnx onnxruntime numpy; ffmpeg y node.
Uso: python3 grabar.py CARPETA [clave…]   (con vits-piper-pt_BR-faber-medium, kokoro-multi-lang-v1_0 y sherpa-onnx-whisper-small, de las descargas de k2-fsa/sherpa-onnx).
Graba sólo lo que falta, más las claves que se pidan, y descarta lo que ya no se usa. Se reparten una voz de varón (Faber) y una de mujer (Dora); un transcriptor controla cada toma y queda la que entiende mejor."""
import glob,hashlib,json,logging,os,re,subprocess,sys,unicodedata
import numpy as np, onnxruntime as ort, sherpa_onnx as so
from piper_tts import PiperVoice,SynthesisConfig
from piper_tts.phonemize_espeak import EspeakPhonemizer
logging.disable(50); A=os.path.dirname(os.path.abspath(__file__)); WEB=os.path.join(A,'..','web'); M=sys.argv[1]; SR=22050
HI=int(os.environ.get('HILOS','2')); PARTE=[int(x) for x in os.environ.get('PARTE','0/1').split('/')]   # para grabar de a pedazos en paralelo: PARTE=0/2 y PARTE=1/2, y al final una corrida sin PARTE
T=json.loads(subprocess.run(['node',os.path.join(A,'textos.js'),WEB],capture_output=True,text=True,check=True).stdout)
FA=PiperVoice.load(glob.glob(os.path.join(M,'*faber*','*.onnx'))[0]); K=os.path.join(M,'kokoro-multi-lang-v1_0',''); op=ort.SessionOptions(); op.intra_op_num_threads=HI; op.log_severity_level=3
KO=ort.InferenceSession(K+'model.onnx',op); KV=np.fromfile(K+'voices.bin','float32').reshape(54,510,256); KT={l.rsplit(' ',1)[0]:int(l.rsplit(' ',1)[1]) for l in open(K+'tokens.txt',encoding='utf8').read().split('\n') if ' ' in l}; ES=EspeakPhonemizer()
W=os.path.join(M,'sherpa-onnx-whisper-small','small-'); asr=so.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='pt',task='transcribe',num_threads=HI)
def clave(t): return re.sub(r'[.!,;:…]+$','',t.lower().replace('\u00a0',' ').strip()).strip()   # igual que en puente.js
CAMBIOS=[('«amanh…»','amanhê'),('«não»','não'),('E aí, meu','E aí, mêu')]
def dicho(t):
    for a,b in CAMBIOS: t=t.replace(a,b)
    return t if re.search(r'[.!?]$',t) else t+'.'
NUM=dict(zip('0 1 2 3 4 5 6 7 8 9 10 11 12 20 25 3000'.split(),'zero um dois tres quatro cinco seis sete oito nove dez onze doze vinte vinteecinco tresmil'.split()))
def suena(t):
    t=re.sub(r'\d+',lambda m:' '+NUM.get(m.group(0),m.group(0))+' ',t.lower().replace('ç','s')); t=unicodedata.normalize('NFD',t).encode('ascii','ignore').decode(); o=''
    for w in re.findall(r'[a-z]+',t):
        w=re.sub(r'^h','',w).replace('ch','x').replace('qu','k').replace('ph','f'); w=re.sub(r'c(?=[ei])','s',w).replace('c','k').replace('z','s').replace('y','i').replace('w','u'); w=re.sub(r'(.)\1',r'\1',w); w=re.sub(r'o(s?)$',r'u\1',w); w=re.sub(r'e(s?)$',r'i\1',w); w=re.sub(r'l$','u',w); w=re.sub(r'[mn]$','',w); o+=w
    return o
def dist(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
def oye(x):
    x=np.concatenate([np.zeros(SR//3),x,np.zeros(SR//2)]).astype('float32'); s=asr.create_stream(); s.accept_waveform(SR,x); asr.decode_stream(s); return s.result.text.strip()
def kokoro(t,sid,vel):
    ps=' '.join(''.join(x) for x in ES.phonemize('pt-br',t))
    for a,b in(('dʒ','ʤ'),('tʃ','ʧ'),('eɪ','A'),('oʊ','O'),('aɪ','I'),('aʊ','W')): ps=ps.replace(a,b)
    ids=[KT[c] for c in ps if c in KT][:508]; y=KO.run(None,{'tokens':np.array([[0]+ids+[0]],'int64'),'style':KV[sid,len(ids)][None],'speed':np.array([vel],'float32')})[0].ravel()
    return np.interp(np.arange(0,len(y),24000/SR),np.arange(len(y)),y)
def faber(t,largo): return np.concatenate([np.concatenate([c.audio_float_array,np.zeros(int(SR*.16))]) for c in FA.synthesize(t,SynthesisConfig(length_scale=largo,noise_scale=.6,noise_w_scale=.7))])
def limpia(x,pre=.04,post=.1):
    e=np.convolve(np.abs(x),np.ones(220)/220,'same'); on=np.where(e>.012*max(.3,e.max()/.3))[0]; a,b=max(0,on[0]-int(pre*SR)),min(len(x),on[-1]+int(post*SR)); x=x[a:b].copy()
    r=np.sqrt(np.mean(x**2)); x*=min(.12/r,.89/np.abs(x).max()); n=int(.012*SR); x[:n]*=np.linspace(0,1,n); n=int(.06*SR); x[-n:]*=np.linspace(1,0,n)**2
    return np.concatenate([np.zeros(int(.02*SR)),x,np.zeros(int(.15*SR))])
# Las palabras sueltas salen mal si se piden solas: se dicen en el medio de una frase y se recortan entre las dos pausas más largas.
MARCOS=['A palavra, {}, é essa.','Agora, {}, outra vez.','A palavra, {}, é essa.','Você disse, {}, e pronto.','A palavra: {}. É essa.']
def suelta(t,n):
    if n>=len(MARCOS): return limpia(faber(t+'.',1.2) if n%2 else kokoro(t+'.',42,.85))
    x=faber(MARCOS[n].format(t),[1.25,1.2,1.35,1.2,1.3][n]); e=np.convolve(np.abs(x),np.ones(330)/330,'same')>.02*np.abs(x).max(); h=[]; i=0
    idx=np.where(e)[0]; cortes=[(b-a,a,b) for a,b in zip(idx[:-1],idx[1:]) if b-a>.06*SR]
    if len(cortes)<2: return None
    c=sorted(sorted(cortes)[-2:],key=lambda z:z[1]); a,b=c[0][2],c[1][1]
    return limpia(x[max(0,a-int(.05*SR)):b+int(.06*SR)]) if .08*SR<b-a else None
PRE=None
def oye_suelta(x):
    global PRE
    if PRE is None: PRE=limpia(faber('A palavra em português é a seguinte:',1.05))
    return oye(np.concatenate([PRE,np.zeros(int(.12*SR)),x])).split('seguinte')[-1]
VARON={'Narrador','Garçom','Léo'}; OTRO={'Seu Jorge','Secretário'}
def toma(t,papel,dora,lento):
    t=dicho(t)
    if papel in OTRO: x=kokoro(t,43,.8 if lento else .9)
    elif papel in VARON or papel is None and not dora: x=faber(t,1.3 if lento else 1.12)
    else: x=kokoro(t,42,.78 if lento else .88)
    if papel=='Ã': n=int(len(x)/1.13); x=np.interp(np.linspace(0,len(x)-1,n),np.arange(len(x)),x)   # más aguda
    return limpia(x)
def mp3(x): return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','40k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=x.astype('float32').tobytes(),capture_output=True,check=True).stdout
if __name__=='__main__':
    cola=[]; ya=set()
    for t in T['textos']:
        if clave(t) not in ya: ya.add(clave(t)); cola.append((clave(t),t,None))
    for p in T['papeles']: q,t=p.split('|',1); cola.append((q+'|'+clave(t),t,q))
    I={}; caja=b''; mal=[]; antes={}; rehacer=sys.argv[2:]; tmp=os.path.join(M,'tomas'); os.makedirs(tmp,exist_ok=True)
    if os.path.exists(os.path.join(WEB,'voces.js')):
        J=json.loads(re.search(r'VOCES = (.*);',open(os.path.join(WEB,'voces.js')).read()).group(1)); B=open(os.path.join(WEB,J['archivo']),'rb').read() if J['archivo'] else b''; antes={k:B[a:a+n] for k,(a,n) in J['i'].items()}
    for i,(k,t,q) in enumerate(cola):
        if i%PARTE[1]!=PARTE[0]: continue
        f=os.path.join(tmp,hashlib.md5((k+'|'+t).encode()).hexdigest()+'.mp3')   # si se corta, sigue desde donde quedó
        if k in antes and k not in rehacer: m=antes[k]
        elif os.path.exists(f) and k not in rehacer: m=open(f,'rb').read()
        else:
            corta=q is None and len(t.split())<3 and len(t)<16; ref=suena(t if corta else dicho(t)); dora=int(hashlib.md5(k.encode()).hexdigest(),16)%2==0; mejor=None
            for n in range(5 if corta else 4 if q is None else 3):
                x=suelta(clave(t) if t[-1] in '.!,' else t,n) if corta else toma(t,q,dora if n%2==0 else not dora,n>=2)
                if x is None: continue
                o=oye_suelta(x) if corta else oye(x); d=dist(ref,suena(o))/max(1,len(ref))+(.05*n if corta else 0)
                if mejor is None or d<mejor[0]: mejor=(d,x,o)
                if d<=(.02+.05*n if corta and n<2 else .15+.05*n if corta else .07 if n==0 else .15): break
            d,x,o=mejor; m=mp3(x); open(f,'wb').write(m)
            if d>.3: mal.append((k,o)); print('?',k,'|',o,flush=True)
        I[k]=[len(caja),len(m)]; caja+=m
        if i%100==0: print(i,len(cola),flush=True)
    if PARTE[1]>1: sys.exit(print('listo',PARTE))
    h=hashlib.md5(caja).hexdigest()[:8]
    for f in glob.glob(os.path.join(WEB,'voz-*.bin')): os.remove(f)
    open(os.path.join(WEB,f'voz-{h}.bin'),'wb').write(caja)
    open(os.path.join(WEB,'voces.js'),'w').write('// Lo escribe voces/grabar.py: dónde está cada grabación dentro del archivo de voces, [desde, largo].\nvar VOCES = '+json.dumps({'archivo':f'voz-{h}.bin','i':I},ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(I),'grabaciones,',len(caja)//1024,'KB. Dudosas:',len(mal))
