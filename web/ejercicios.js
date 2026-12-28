// Arma las lecciones a partir del curso. Sin interfaz: se prueba aparte.
var Ejercicios = (function () {
  var N = typeof Nucleo !== "undefined" ? Nucleo : require("./nucleo.js");
  function mezclar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function norm(t) { return N.palabras(t).join(" "); }
  function fichasDe(t) { return t.split(/\s+/).map(function (x) { return x.replace(/^[¿¡«"]+|[.,!?»":;]+$/g, ""); }).filter(function (x) { return /[^–-]/.test(x); }); }
  /** Fichas de la respuesta más algunas que sobran, sacadas de otras frases. */
  function banco(resp, otras, n) {
    var si = fichasDe(resp), ya = {}, extra = []; si.forEach(function (x) { ya[norm(x)] = 1; });
    mezclar(otras).forEach(function (o) { mezclar(fichasDe(o)).slice(0, 2).forEach(function (x) { if (extra.length < n && !ya[norm(x)]) { ya[norm(x)] = 1; extra.push(x); } }); });
    return mezclar(si.concat(extra));
  }
  function deUnidad(u) { return { de: u.f.map(function (f) { return f[0]; }), es: u.f.map(function (f) { return f[1]; }) }; }
  function ordenar(f, u, haciaDe) { var o = deUnidad(u); return { t: "orden", haciaDe: haciaDe, src: haciaDe ? f[1] : f[0], dst: haciaDe ? f[0] : f[1], alts: haciaDe ? f[2] || [] : [], fichas: banco(haciaDe ? f[0] : f[1], (haciaDe ? o.de : o.es).filter(function (x) { return x !== f[0] && x !== f[1]; }), haciaDe ? 3 : 4), clave: f[0], es: f[1] }; }
  function dictado(f) { return { t: "dictado", src: f[0], dst: f[0], clave: f[0], es: f[1] }; }
  function hablar(f) { return { t: "hablar", src: f[0], dst: f[0], clave: f[0], es: f[1] }; }
  function hueco(h) { var p = h[0].split("___"), c = p[0] + h[1] + p[1]; return { t: "hueco", pre: p[0], post: p[1], dst: h[1], ops: mezclar(h[2].split("|").concat(h[1])), clave: c, es: h[3], hueco: h }; }
  function imagen(w, todas) { if (todas.filter(function (x) { return x[2]; }).length < 4) return elegir(w, todas, false); return { t: "imagen", src: w[1], dst: w[0], ops: mezclar(mezclar(todas.filter(function (x) { return x[2] && x[0] !== w[0] && x[1] !== w[1]; })).slice(0, 3).concat([w])).map(function (x) { return { de: x[0], e: x[2] }; }), clave: w[0], es: w[1], palabra: true }; }
  function elegir(w, todas, haciaDe) { var a = haciaDe ? 0 : 1; return { t: "elegir", haciaDe: haciaDe, src: w[1 - a], dst: w[a], ops: mezclar(mezclar(todas.filter(function (x) { return x[0] !== w[0] && x[1] !== w[1]; })).slice(0, 2).concat([w])).map(function (x) { return x[a]; }), clave: w[0], es: w[1], palabra: true }; }
  function oirPalabra(w, todas) { return { t: "oirpal", src: w[0], dst: w[0], ops: mezclar(mezclar(todas.filter(function (x) { return x[0] !== w[0]; })).slice(0, 2).concat([w])).map(function (x) { return x[0]; }), clave: w[0], es: w[1], palabra: true }; }
  /** Palabras nuevas: primero se muestran, después se preguntan. No llevan nota. */
  function vocab(ws) { return { t: "vocab", ws: ws }; }
  /** De memoria y con el artículo: español → portugués, sin opciones. */
  function traer(w) { return { t: "traer", src: w[1], dst: w[0], alts: [], clave: w[0], es: w[1], palabra: true }; }
  function escribir(f) { return { t: "escribir", src: f[1], dst: f[0], alts: f[2] || [], clave: f[0], es: f[1] }; }
  function decirla(f) { return { t: "decir", src: f[1], dst: f[0], alts: f[2] || [], clave: f[0], es: f[1] }; }
  /** El mismo hueco, sin opciones a la vista. */
  function forma(h) { var e = hueco(h); e.t = "forma"; delete e.ops; return e; }
  /** La palabra en su frase de ejemplo: [portugués, español, emoji, «frase con *palabra*», traducción]. */
  function contexto(w) { var p = (w[3] || "").split("*"); if (p.length !== 3) return traer(w); return { t: "forma", pre: p[0], post: p[2], dst: p[1], clave: w[0], frase: p.join(""), es: w[4], esp: w[1], palabra: true }; }
  function usa(w, t) { var l = w[0].toLowerCase(); return (" " + N.palabras(t).join(" ") + " ").indexOf(" " + N.palabras(w[0]).join(" ") + " ") >= 0 || piezas(t).some(function (p) { var g = gl(p); return g && g[1] && g[1].toLowerCase() === l; }); }
  /** La palabra en una frase entera, que hay que armar, escribir, decir o entender de oído. conoce(frase): si ya se vieron todas sus palabras; si no, se arma con fichas o se repite. */
  function oracion(w, u, modo, conoce) {
    var de, es, alts = [], nuc;
    if (w[3]) { de = w[3].replace(/\*/g, ""); es = w[4]; nuc = N.palabras((w[3].match(/\*[^*]+\*/g) || []).join(" ").replace(/\*/g, "")); }
    else {
      var f = mezclar(u.f.filter(function (x) { return usa(w, x[0]); }))[0]; if (!f) return modo === "oral" ? contexto(w) : traer(w);
      de = f[0]; es = f[1]; alts = f[2] || []; nuc = N.palabras(w[0]); if ((" " + N.palabras(de).join(" ") + " ").indexOf(" " + nuc.join(" ") + " ") < 0) nuc = N.palabras(piezas(de).filter(function (p) { var g = gl(p); return g && g[1] === w[0]; }).join(" "));
    }
    var k = !conoce || conoce(de), g = [de, es, alts], e = modo === "oral" ? (k ? decirla : hablar)(g) : modo === "oido" && k ? dictado(g) : k && modo !== "fichas" ? escribir(g) : ordenar(g, u, true);
    e.clave = w[0]; e.es = es; e.esp = w[1]; e.frase = de; e.palabra = e.oracion = true; e.nucleo = nuc;
    return e;
  }
  /** Las palabras del repaso que hay en una frase, en su forma de diccionario. */
  function lemas(t) { var o = []; piezas(t).forEach(function (p, i) { var g = gl(p, !i); if (g && g[1] && o.indexOf(g[1]) < 0) o.push(g[1]); }); return o; }
  /** Palabras nuevas de a tres: verlas con su ejemplo, reconocerlas, usarlas en la frase y al final traerlas de memoria. */
  function nuevas(ws, otras, op) {
    var out = [], fin = [];
    for (var i = 0; i < ws.length; i += 3) {
      var g = ws.slice(i, i + 3); out.push(Object.assign(vocab(g), { nuevas: true }));
      mezclar(g).forEach(function (w, j) { out.push(j % 2 ? oirPalabra(w, otras) : elegir(w, otras, false)); }); mezclar(g).forEach(function (w) { out.push(contexto(w)); }); fin = fin.concat(g);
    }
    return ajustar(out.concat(mezclar(fin).map(function (w, i) { return i % 2 && w[3] ? oracion(w, { f: [] }, i % 4 === 1 ? "fichas" : "oral", function () { return false; }) : traer(w); })), { f: [] }, op || {});
  }
  function extras(n) { return typeof VOCAB !== "undefined" && VOCAB[n - 1] || []; }
  /** Pregunta con opciones sobre algo leído u oído: no va a la memoria. */
  function pregunta(q) { return { t: "pregunta", src: q[0], dst: q[1], ops: mezclar(q[2].split("|").concat(q[1])), sola: true }; }
  /** Entender una frase, leyéndola o sólo de oído. Las otras opciones son las que más se le parecen. */
  function entender(f, u, oido) {
    var mias = N.palabras(f[1]), otras = mezclar(u.f.filter(function (x) { return x[0] !== f[0] && x[1] !== f[1]; })).map(function (x) { var p = N.palabras(x[1]); return { es: x[1], n: p.filter(function (y) { return mias.indexOf(y) >= 0; }).length - Math.abs(p.length - mias.length) * 0.2 }; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 2);
    return { t: "entender", oido: !!oido, src: f[0], dst: f[1], ops: mezclar(otras.map(function (x) { return x.es; }).concat(f[1])), clave: f[0], es: f[1] };
  }
  /** Huecos de unidades anteriores, para que haya que elegir la regla y no sólo aplicarla. */
  function deAntes(previas, n) { return mezclar(previas || []).slice(0, n).map(function (p) { var e = hueco(al(p[0].h)); e.u = p[1]; return e; }); }
  function al(a) { return a[Math.floor(Math.random() * a.length)]; }

  // ---------- El plan de cada unidad ----------
  var PIEZA = /[A-Za-zÀ-ÖØ-öø-ÿ]+(?:-[A-Za-zÀ-ÖØ-öø-ÿ]+)*/g;
  function piezas(t) { return String(t).replace(/\*/g, "").match(PIEZA) || []; }
  function gl(w, ini) { return typeof glosa === "function" ? glosa(w, ini) : null; }
  function todas(u, n) { return u.w.concat(extras(n)); }
  /** Todas las formas que muestra una unidad; las de las anteriores se dan por presentadas. */
  function anotar(ya, t) { piezas(t).forEach(function (p) { ya[p.toLowerCase()] = 1; }); }
  function anteriores(n) {
    var ya = {}; for (var i = 1; i < n && typeof CURSO !== "undefined" && i <= CURSO.length; i++) { var u = CURSO[i - 1]; todas(u, i).forEach(function (w) { anotar(ya, w[0]); if (w[3]) anotar(ya, w[3]); }); u.f.concat(u.x ? [u.x.f, u.x.w] : []).forEach(function (f) { anotar(ya, f[0]); }); u.h.forEach(function (x) { anotar(ya, x[0].replace("___", x[1])); }); }
    return ya;
  }
  /** Lo que todavía no se presentó de una frase, con su traducción. */
  function sinVer(t, ya) { var o = [], van = {}; piezas(t).forEach(function (p, i) { var k = p.toLowerCase(), g = gl(p, !i); if (!ya[k] && !van[k] && g) { van[k] = 1; o.push([p, g[0]]); } }); return o; }
  /** Reparte la unidad: qué palabras presenta cada lección y desde cuál se usa cada frase y cada hueco. Primero van las palabras que las frases necesitan.
      sabe(portugués) dice si ya la tenías: esas no se vuelven a presentar. */
  function armarPlan(u, n, sabe) {
    var ts = todas(u, n), ws = ts.filter(function (w) { return !sabe || !sabe(w[0]); }), de = {}, A = [], B; ws.forEach(function (w) { de[w[0]] = w; });
    function pide(t) { var o = []; piezas(t).forEach(function (p) { var g = gl(p); if (g && g[1] && de[g[1]]) o.push(g[1]); }); ws.forEach(function (w) { if (w[0].indexOf(" ") > 0 && !/^(o|a|os|as) \S+$/.test(w[0]) && (" " + piezas(t).join(" ").toLowerCase() + " ").indexOf(" " + w[0].toLowerCase() + " ") >= 0) o.push(w[0]); }); return o; }
    var fs = u.f.map(function (f) { return pide(f[0]); }), hs = u.h.map(function (h) { return pide(h[0].replace("___", h[1])); });
    fs.concat(hs).forEach(function (o) { o.forEach(function (k) { if (A.indexOf(k) < 0) A.push(k); }); }); B = ws.map(function (w) { return w[0]; }).filter(function (k) { return A.indexOf(k) < 0; });
    var orden = A.map(function (k, i) { return [k, (i + 0.4) / A.length]; }).concat(B.map(function (k, i) { return [k, (i + 0.6) / B.length]; })).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) { return x[0]; });
    var L = Math.max(3, Math.min(8, Math.ceil(orden.length / 6))), l = [], donde = {}, k = 0; for (var i = 0; i < L; i++) { var c = Math.round((i + 1) * orden.length / L); l.push(orden.slice(k, c)); l[i].forEach(function (x) { donde[x] = i; }); k = c; }
    function desde(o) { return Math.max.apply(null, [0].concat(o.map(function (x) { return donde[x]; }))); }
    return { w: l, f: fs.map(function (o, i) { return Math.max(desde(o), Math.floor(i * L / fs.length)); }), h: hs.map(function (o, i) { return Math.max(desde(o), Math.min(L - 1, Math.floor((i + 0.7) * L / hs.length))); }), v: ts.map(function (w) { return w[0]; }).filter(function (k) { return !de[k]; }) };
  }
  /** Lecciones con palabras, una que junta todo y el control. */
  function pasos(plan) { return plan.w.length + 2; }
  function presentar(f, ya) { var s = sinVer(f[0], ya); return s.length ? { t: "frase", src: f[0], es: f[1], nuevas: s.map(function (x) { return x[0]; }) } : null; }
  function conNotas(e, t, ya) { var s = sinVer(t, ya).filter(function (x) { return !e.dst || piezas(e.dst).indexOf(x[0]) < 0; }); if (s.length) e.notas = s; anotar(ya, t); return e; }
  function partir(a, n) { var o = []; for (var i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); if (o.length > 1 && o[o.length - 1].length === 1) { var x = o.pop(); if (n > 2) o[o.length - 1] = o[o.length - 1].concat(x); else o.push(x); } return o; }
  /** Cómo vuelve una palabra: casi siempre en una frase entera, dicha o escrita. */
  var TURNOS = ["oral", "escrita", "traer", "oral", "escrita", "hueco", "oido"];
  /** Lo que viene flojo ocupa el lugar de los ejercicios de palabra suelta: nada deja de practicarse. */
  function turnos(floja) { return floja === "oral" || floja === "escrita" || floja === "oido" ? TURNOS.map(function (t) { return t === "traer" || t === "hueco" ? floja : t; }) : TURNOS; }
  function otraVez(w, u, i, conoce, floja) { var T = turnos(floja), t = T[i % T.length]; return t === "traer" ? traer(w) : t === "hueco" ? contexto(w) : oracion(w, u, t, conoce); }

  /** La lección k de la unidad n. Las palabras de hoy se ven, se reconocen y se usan; las de otros días vuelven en frases enteras. Ninguna frase usa algo sin presentar.
      op: sinVoz, sinOir, sinEcon, previas [[unidad, número]], consigna, debil(portugués) de 0 a 1, fallo [claves] del control anterior,
      estado(portugués) → {d: en cuántos días distintos salió bien, hoy: si ya salió hoy}, otros [ejercicios de ciudades anteriores que toca repasar],
      floja: "oral", "escrita", "oido" o "regla", lo que peor viene saliendo.
      plan.p: palabras marcadas como sabidas que falta confirmar con una pregunta. */
  function leccion(u, n, k, plan, op) {
    op = op || {}; var us = todas(u, n), por = {}, L = plan.w.length, x0 = op.sinEcon ? null : u.x, ant = deAntes(op.previas, 3), pend = plan.p || [], out = []; us.forEach(function (w) { por[w[0]] = w; });
    var est = op.estado || function () { return { d: 1, hoy: false }; }, viejas = anteriores(n), sab = {};
    function de(i) { return (plan.w[i] || []).map(function (x) { return por[x]; }).filter(Boolean); }
    if (k > L) return control(u, n, plan, op);
    // Qué se presentó hasta acá, para saber qué hay que mostrar antes de usarlo.
    var ya = anteriores(n), antes = []; plan.v.forEach(function (x) { if (por[x]) { if (pend.indexOf(x) < 0) sab[x.toLowerCase()] = 1; anotar(ya, x); if (por[x][3]) anotar(ya, por[x][3]); } });
    for (var i = 0; i < Math.min(k, L); i++) { de(i).forEach(function (w) { antes.push(w); sab[w[0].toLowerCase()] = 1; anotar(ya, w[0]); if (w[3]) anotar(ya, w[3]); }); u.f.forEach(function (f, j) { if (plan.f[j] === i) anotar(ya, f[0]); }); u.h.forEach(function (x, j) { if (plan.h[j] === i) anotar(ya, x[0].replace("___", x[1])); }); }
    var vistas = Object.assign({}, ya);
    /** Escribir o decir una frase de memoria pide haber aprendido sus palabras, no sólo haberlas visto en un ejemplo. */
    function conoce(t) { return piezas(t).every(function (p) { var q = p.toLowerCase(), g = gl(p); return !g || viejas[q] || (g[1] ? sab[g[1].toLowerCase()] : vistas[q]); }); }
    var uv = Object.assign({}, u, { f: u.f.filter(function (f, j) { return plan.f[j] < k; }) });
    /** Primero lo que no salió hoy, y de eso lo que salió bien en menos días. Lo de hoy casi no se repite: enseguida no suma. */
    function vuelven(c, deHoy) {
      var a = antes.map(function (w) { var s = est(w[0]); return { w: w, hoy: s.hoy, p: s.d + (op.debil ? op.debil(w[0]) : 0) + Math.random() * 0.4 }; }).sort(function (x, y) { return x.p - y.p; }), o = a.filter(function (x) { return !x.hoy; }).slice(0, c);
      return o.concat(a.filter(function (x) { return x.hoy; }).slice(0, Math.min(deHoy, c - o.length))).map(function (x) { return x.w; });
    }
    /** Las marcadas como sabidas se preguntan una vez, sin ayuda y sin haberlas mostrado. Se reparten para terminar antes de la última lección, así lo que falle se puede enseñar. */
    function confirmar(quedan) { return pend.slice(0, quedan > 0 ? Math.min(15, Math.max(4, Math.ceil(pend.length / quedan))) : 25).map(function (x) { return por[x]; }).filter(Boolean).map(function (w) { var e = traer(w); e.sondeo = true; return e; }); }
    if (k === L) return junta();
    var hoy = mezclar(de(k)), gs = partir(hoy, 3), fn = u.f.filter(function (f, j) { return plan.f[j] === k; }), hn = u.h.filter(function (x, j) { return plan.h[j] === k; }), fv = mezclar(u.f.filter(function (f, j) { return plan.f[j] < k; })), hv = mezclar(u.h.filter(function (x, j) { return plan.h[j] < k; }));
    var vv = mezclar(vuelven(10, 2)).map(function (w, i) { return otraVez(w, uv, i + k * 3, conoce, op.floja); }), ot = (op.otros || []).slice(0, Math.max(2, 12 - vv.length)); vv = mezclar(vv.concat(ot, confirmar(L - 1 - k)));
    var prod = []; fn.forEach(function (f, i) { prod.push([function (x) { return ordenar(x, u, true); }, decirla, escribir][(i + (k > 1 ? k : 0)) % 3](f)); }); fv.slice(0, fn.length ? 2 : 3).forEach(function (f, i) { prod.push([escribir, decirla, dictado][(i + k) % 3](f)); }); hv.slice(0, op.floja === "regla" ? 2 : 1).forEach(function (x) { prod.push(forma(x)); }); if (op.floja === "regla") prod = prod.concat(ant.slice(0, 2)); else if (ant[0] && k % 2) prod.push(ant[0]);
    function frases(f, i) { var c = presentar(f, ya); if (c) out.push(c); anotar(ya, f[0]); out.push(entender(f, u, !c && i % 2 === 1)); if (i % 2 === 0) out.push(hablar(f)); }
    function vuelta(c) { while (c-- > 0 && vv.length) out.push(vv.shift()); }
    if (x0 && k === Math.floor(L / 2)) { out.push(vocab([x0.w])); anotar(ya, x0.w[0]); var cx = presentar(x0.f, ya); if (cx) out.push(cx); anotar(ya, x0.f[0]); }
    vuelta(3); var tr = Math.ceil(vv.length / Math.max(1, gs.length)), fp = Math.ceil(fn.length / Math.max(1, gs.length));
    gs.forEach(function (g, i) {
      out.push(Object.assign(vocab(g), { nuevas: true, notas: g.map(function (w) { anotar(ya, w[0]); return w[3] ? conNotas({}, w[3], ya).notas || [] : []; }) }));
      mezclar(g).forEach(function (w, j) { out.push((i + j) % 3 === 0 && w[2] ? imagen(w, us) : j % 2 ? oirPalabra(w, us) : elegir(w, us, false)); });
      fn.splice(0, fp).forEach(frases); mezclar(g).forEach(function (w) { out.push(contexto(w)); }); vuelta(tr);
    });
    fn.forEach(frases); hn.forEach(function (x) { out.push(conNotas(hueco(x), x[0].replace("___", x[1]), ya)); }); vuelta(99);
    if (x0 && k === Math.floor(L / 2)) prod.push(traer(x0.w));
    // Al final, las de hoy sin ayuda: la mitad sueltas y la mitad en su frase, que se acaba de ver.
    var fin = hoy.map(function (w, i) { return i % 2 && w[3] ? oracion(w, u, i % 4 === 1 ? "fichas" : "oral", function () { return false; }) : traer(w); });
    return ajustar(out.concat(mezclar(fin.concat(prod, hn.map(forma)))), u, op);

    /** Todo junto y sin pistas: las palabras que salieron bien en menos días, las frases y un texto propio. */
    function junta() {
      var ws = mezclar(vuelven(22, 22)), q = mezclar(u.f), hh = mezclar(u.h);
      var a = ws.map(function (w, i) { return otraVez(w, uv, i, conoce, op.floja); }), b = [escribir(q[0]), decirla(q[1]), dictado(q[2]), escribir(q[3]), decirla(q[4]), entender(q[5], u, true)].concat(hh.slice(0, 3).map(forma), (op.otros || []).slice(0, 2));
      out = mezclar(a.concat(b, confirmar(0))); if (x0) out.splice(9, 0, escribir(x0.f)); if (op.consigna) out.push({ t: "libre", src: op.consigna }); return ajustar(out, u, op);
    }
  }
  /** Veinte preguntas de toda la unidad, sin ayudas: primero lo que falló la vez anterior y después lo que está más flojo. */
  function control(u, n, plan, op) {
    op = op || {}; var fallo = op.fallo || [], us = todas(u, n), peso = function (k) { return (fallo.indexOf(k) >= 0 ? -1 : op.debil ? op.debil(k) : 0) + Math.random() * 0.25; };
    function flojos(a, clave, c) { return a.map(function (x) { return [x, peso(clave(x))]; }).sort(function (x, y) { return x[1] - y[1]; }).slice(0, c).map(function (x) { return x[0]; }); }
    var sab = mezclar(us.filter(function (w) { return plan.v.indexOf(w[0]) >= 0; })).slice(0, 3), ws = flojos(us.filter(function (w) { return sab.indexOf(w) < 0; }), function (w) { return w[0]; }, 9 - sab.length).concat(sab), fs = flojos(u.f, function (f) { return f[0]; }, 7), hs = flojos(u.h, function (h) { return h[0].replace("___", h[1]); }, 4);
    return ajustar(mezclar(ws.map(function (w, i) { return i % 3 === 2 ? contexto(w) : traer(w); }).concat(fs.map(function (f, i) { return i < 3 ? escribir(f) : i < 5 ? decirla(f) : i < 6 ? dictado(f) : entender(f, u, true); }), hs.map(forma))), u, op);
  }
  /** Práctica de lo que falló en el control: cada cosa vuelve primero con ayuda y después sin ella. */
  function refuerzo(u, n, claves, op) {
    var us = todas(u, n), a = [], b = [];
    claves.forEach(function (k) {
      var w = us.filter(function (x) { return x[0] === k; })[0], f = u.f.filter(function (x) { return x[0] === k; })[0], h = u.h.filter(function (x) { return x[0].replace("___", x[1]) === k; })[0];
      if (w) { a.push(elegir(w, us, false), contexto(w)); b.push(traer(w)); } else if (f) { a.push(ordenar(f, u, true)); b.push(escribir(f)); } else if (h) { a.push(hueco(h)); b.push(forma(h)); }
    });
    return ajustar(a.concat(mezclar(b)), u, op || {});
  }
  /** Práctica suelta de una ciudad ya hecha. */
  function practicar(u, n, op) { return control(u, n, { v: [] }, op); }
  /** Sin micrófono o sin sonido la lección no se achica: cada ejercicio pasa a su versión escrita. */
  function ajustar(out, u, op) {
    var por = {}; u.f.concat(u.x ? [u.x.f] : []).forEach(function (f) { por[f[0]] = f; });
    return out.map(function (e) {
      if (op.sinVoz && (e.t === "hablar" || e.t === "decir") || op.sinOir && e.t === "dictado") { if (!e.alts && por[e.dst]) e.alts = por[e.dst][2]; return escrita(e, u); } if (op.sinOir && e.t === "oirpal") return traer([e.clave, e.es]); if (op.sinOir && e.oido) e.oido = false; return e;
    });
  }
  /** Lo mismo, por escrito: lo que se repetía se arma con fichas y lo que se decía se escribe. */
  function escrita(e, u) {
    var f = [e.dst, e.es, e.alts], x = e.t === "hablar" ? ordenar(f, u, true) : escribir(f); ["clave", "es", "esp", "frase", "palabra", "oracion", "nucleo", "u", "sola", "vuelta"].forEach(function (k) { if (e[k] !== undefined) x[k] = e[k]; }); return x;
  }
  /** Repaso: cada recuerdo {de, es, u, palabra} vuelve como el ejercicio que más exige. */
  function repaso(items, unidades, op) {
    op = op || {};
    return items.map(function (it) {
      var u = unidades[it.u] || unidades[1], m = extras(it.u), w = it.p && (u.w.concat(u.x ? [u.x.w] : [], m).filter(function (x) { return x[0] === it.de; })[0] || [it.de, it.es]), f = !it.p && u.f.concat(u.x ? [u.x.f] : []).filter(function (x) { return x[0] === it.de; })[0], h = !it.p && !f && u.h.filter(function (x) { return x[0].replace("___", x[1]) === it.de; })[0], z = Math.random(), e; function sabe() { return !op.lugar || it.u < op.lugar; }
      if (w) e = z < 0.3 ? oracion(w, u, "oral", sabe) : z < 0.55 ? oracion(w, u, "escrita", sabe) : z < 0.65 ? oracion(w, u, "oido", sabe) : z < 0.85 ? traer(w) : contexto(w); else if (h) { f = [it.de, it.es]; if (!op.modo) e = forma(h); } else if (!f) return null;
      if (e) return ajustar([e], u, op)[0];
      if (op.modo === "oir") e = z < 0.5 ? entender(f, u, true) : dictado(f); else if (op.modo === "hablar") return z < 0.5 ? hablar(f) : decirla(f);
      else e = z < 0.55 ? escribir(f) : z < 0.8 ? decirla(f) : dictado(f);
      return ajustar([e], u, op)[0];
    }).filter(Boolean);
  }
  /** Para ubicarse: tres ejercicios de la unidad, sin voz ni oído. */
  function sondeo(u) { var f = mezclar(u.f.slice(4)), h = mezclar(u.h); return [ordenar(f[0], u, true), hueco(h[0]), ordenar(f[1], u, true)]; }

  // ---------- Corrección ----------
  var lex = null, PARECIDAS = "e é esta está avô avó pais país da dá por pôr no não nos nós na ela ele este esse fui foi fiz fez vi viu tem têm vai vou vão pelo pela mas mais mau mal bom bem".split(" ");
  /** Si lo que escribió existe con otro sentido, no es un error de tipeo: fui no es foi. */
  function existe(p) { if (!lex) { lex = {}; PARECIDAS.forEach(function (x) { lex[x] = 1; }); (typeof CURSO !== "undefined" ? CURSO : []).forEach(function (u) { u.w.concat(u.f).forEach(function (x) { N.palabras(x[0]).forEach(function (y) { lex[y] = 1; }); }); u.h.forEach(function (x) { N.palabras(x[0] + " " + x[1] + " " + x[2].replace("|", " ")).forEach(function (y) { lex[y] = 1; }); }); }); } if (typeof VOCAB !== "undefined" && !lex[" "]) { lex[" "] = 1; VOCAB.forEach(function (u) { u.forEach(function (x) { N.palabras(x[0] + " " + x[3]).forEach(function (y) { lex[y] = 1; }); }); }); } return !!lex[p]; }
  function pelar(w) { return w.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  /** Una letra de más, de menos, cambiada o dada vuelta, sin tocar el final: ahí está la gramática. */
  function tipeo(a, b) {
    if (b.length > 4 && a.replace(/(.)\1/g, "$1") === b.replace(/(.)\1/g, "$1")) return true;
    if (b.length < 5 || a[0] !== b[0] || a.slice(-2) !== b.slice(-2)) return false; if (a.length === b.length) { var d = []; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) d.push(i); return d.length === 1 || d.length === 2 && d[1] === d[0] + 1 && a[d[0]] === b[d[1]] && a[d[1]] === b[d[0]]; }
    if (Math.abs(a.length - b.length) !== 1) return false; var l = a.length > b.length ? a : b, s = l === a ? b : a; for (i = 0; i < l.length; i++) if (l.slice(0, i) + l.slice(i + 1) === s) return true; return false;
  }
  function escrito(r, validas) {
    var c = N.comparar(r, validas); if (c.ok) return { ok: true, c: c }; var puntos = false, letras = 0;
    var pasa = !c.vacia && c.pasos.every(function (p) { if (p.ok) return true; if (!p.dijo || !p.va) return false; var a = N.palabras(p.dijo)[0] || "", b = N.palabras(p.va)[0] || ""; if (/^as?$/.test(pelar(a)) && pelar(a) === pelar(b)) { puntos = true; return true; } if (existe(a)) return false; if (pelar(a) === pelar(b)) { puntos = true; return true; } if (tipeo(a, b)) { letras++; return true; } return false; });
    return pasa && letras < 2 ? { ok: true, casi: letras ? "tipeo" : "acentos", c: c } : { ok: false, c: c };
  }
  function corregir(e, r) {
    if (e.t === "orden") { var c = N.comparar(r, [e.dst].concat(e.alts)); return { ok: c.ok, c: c }; }
    if (e.t === "dictado") return escrito(r, [e.dst]); if (e.t === "forma") return escrito(r, [e.dst]); if (e.t === "escribir") return escrito(r, [e.dst].concat(e.alts));
    if (e.t === "traer") {
      var z = escrito(r, [e.dst]), m = /^(a gente|o que)$/.test(e.dst) ? null : /^(o|a|os|as) (.+)$/.exec(e.dst); if (z.ok || !m) return z;
      if (escrito(String(r).replace(/^(o|a|os|as|um|uma|el|la|los|las)\s+/i, ""), [m[2]]).ok) z.articulo = m[1]; return z;
    }
    if (e.t === "hablar" || e.t === "decir") { c = N.comparar(r, [e.dst].concat(e.alts || [])); return { ok: N.seEntendio(c), c: c }; }
    return { ok: r === e.dst };
  }
  return { traer: traer, lemas: lemas, escrita: escrita, oracion: oracion, leccion: leccion, armarPlan: armarPlan, pasos: pasos, refuerzo: refuerzo, practicar: practicar, todas: todas, nuevas: nuevas, extras: extras, pregunta: pregunta, dictado: dictado, hablar: hablar, repaso: repaso, sondeo: sondeo, corregir: corregir, mezclar: mezclar, fichasDe: fichasDe, existe: existe };
})();
if (typeof module !== "undefined") module.exports = Ejercicios;
