"""Pone en sw.js la lista de archivos y un número de versión. Correr después de cambiar algo en web/."""
import hashlib,json,os
A=os.path.dirname(os.path.abspath(__file__)); W=os.path.join(A,'web'); L=[]
for d,_,fs in os.walk(W): L+=[os.path.relpath(os.path.join(d,f),W).replace(os.sep,'/') for f in fs if f not in('sw.js','.nojekyll','.DS_Store')]
L.sort(); h=hashlib.md5(b''.join(open(os.path.join(W,f),'rb').read() for f in L)).hexdigest()[:8]
open(os.path.join(W,'sw.js'),'w').write(open(os.path.join(A,'sw.plantilla.js')).read().replace('@@LISTA',json.dumps(['./']+L)[1:-1]).replace('@@',h)); print(h,len(L),'archivos')
