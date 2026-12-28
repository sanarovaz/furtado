// Todo lo que la app puede decir en portugués, para grabarlo de antemano.
const fs=require('fs'),vm=require('vm'),W=process.argv[2]+'/';const c=vm.createContext({console});for(const f of['curso','vocabulario','glosas','teoria','historias','pruebas','lugares','posiciones','nucleo','ejercicios'])vm.runInContext(fs.readFileSync(W+f+'.js','utf8'),c);
console.log(vm.runInContext(`(function(){var S={},V={};function s(t){if(t)S[t]=1}function pal(t){Ejercicios.fichasDe(t).forEach(s)}
CURSO.forEach(function(u,i){u.w.concat(u.x?[u.x.w]:[]).forEach(function(w){s(w[0]);if(w[3])s(w[3].replace(/\\*/g,''))});u.f.concat(u.x?[u.x.f]:[]).forEach(function(f){s(f[0]);pal(f[0])});u.h.forEach(function(h){s(h[0].replace('___',h[1]));s(h[1]);h[2].split('|').forEach(s)});
VOCAB[i].forEach(function(w){s(w[0]);var t=w[3].replace(/\\*/g,'');s(t);pal(t)});TEORIA[i].p.forEach(function(p){p.ej.forEach(function(e){s(e[0])});if(p.q)s(p.q[0].replace('___',p.q[1]))});
var L=LUGARES[i];s(L.s[0]);s(L.de[0]);POS.ciudades[i].l.forEach(function(x){s(x[0])});var H=HISTORIAS[i];s(H.ue[0]);H.l.forEach(function(l){s(l[1]);V[l[0]+'|'+l[1]]=1;pal(l[1])})});
PRUEBAS.forEach(function(P){P.oir.forEach(function(b){b.l.forEach(function(l){V[l[0]+'|'+l[1]]=1})});P.hablar.forEach(function(h){s(h[0])})});s('Oi! Tudo bem?');return JSON.stringify({textos:Object.keys(S),papeles:Object.keys(V)})})()`,c));
