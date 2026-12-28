"""Arma mapa.json: Brasil partido en 24 regiones, una por ciudad del recorrido. Contorno: Natural Earth, vía world-atlas.
Uso: python3 mapa.py CARPETA_CON_NODE_MODULES. El sudeste está agrandado a propósito, como con una lupa: San Pablo y Río casi se tocan en un mapa común."""
import json,math,subprocess,sys
from shapely.geometry import shape,Polygon,MultiPoint,Point,box
from shapely.ops import voronoi_diagram
NM=sys.argv[1]
js="const t=require('topojson-client'),w=require('world-atlas/countries-50m.json');console.log(JSON.stringify(t.feature(w,w.objects.countries).features.find(f=>f.id==='076').geometry))"
g=shape(json.loads(subprocess.run(['node','-e',js],capture_output=True,text=True,cwd=NM,check=True).stdout))
CX,CY,R0,A,K=-46.8,-22.2,9.5,.95,.158
def pr(lo,la):
    x,y=(lo-CX)*.97,la-CY; r=math.hypot(x,y); f=1+A/(1+(r/R0)**2); return (x*f*K+DX,y*f*K+DY)
DX=DY=0
br=max(g.geoms,key=lambda p:p.area) if g.geom_type=='MultiPolygon' else g
c=[pr(*q) for q in br.exterior.coords]; xs,ys=[q[0] for q in c],[q[1] for q in c]; DX,DY=-(min(xs)+max(xs))/2,-(min(ys)+max(ys))/2
br=Polygon([pr(*q) for q in br.exterior.coords]).buffer(0)
CI=[('Foz do Iguaçu',-54.3,-25.4),('Florianópolis',-48.9,-27.6),('São Paulo',-47.6,-23.0),('Rio de Janeiro',-42.9,-22.3),('Brasília',-47.9,-15.8),('Salvador',-38.8,-12.9),
('Aracaju',-37.6,-10.6),('Recife',-35.6,-8.2),('Natal',-36.2,-5.8),('Fortaleza',-39.2,-4.4),('Teresina',-42.6,-6.2),('São Luís',-45,-3.2),('Belém',-49,-2.4),('Macapá',-52.4,1.2),('Santarém',-55,-3.6),('Boa Vista',-61,2.2),('Manaus',-61,-3.4),('Rio Branco',-68.5,-8.4),('Porto Velho',-62.6,-9.8),('Cuiabá',-56.4,-13.6),('Palmas',-49,-9.6),('Campo Grande',-54.6,-20.4),('Ouro Preto',-43.6,-18.6),('Porto Alegre',-52.6,-30.4)]
P=[pr(a,b) for _,a,b in CI]
def mayor(p): return max(p.geoms,key=lambda z:z.area) if p.geom_type=='MultiPolygon' else p
def suave(p,r=.035): return mayor(mayor(p.buffer(r).buffer(-2*r).buffer(r)).simplify(.012))
v=list(voronoi_diagram(MultiPoint(P),envelope=box(-9,-9,9,9)).geoms); R=[]
for q in P:
    x=mayor(mayor(next(x for x in v if x.contains(Point(q))).intersection(br.buffer(.03))).buffer(-.03)); R.append([[[round(a,3),round(b,3)] for a,b in suave(x).exterior.coords[:-1]]])
U=[[round(a,3),round(b,3)] for a,b in suave(br.buffer(.1),.05).exterior.coords[:-1]]
json.dump({'R':R,'P':[list(p) for p in P],'C':[c[0] for c in CI],'U':U},open('mapa.json','w'),ensure_ascii=False)
print([round(z,2) for z in br.bounds],[tuple(round(z,2) for z in p) for p in P[:6]])
