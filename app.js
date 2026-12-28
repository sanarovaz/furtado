// Furtado: el viaje, la práctica, las palabras, la conversación y los ajustes.
var E = null, N = Nucleo, HAY = CURSO.length, vista = document.getElementById("vista"), nav = document.getElementById("nav"), actual = "viaje", elegida = null, nueva = null;
function nuevo() { return { v: 1, app: "furtado", lugar: null, hechas: {}, teoria: {}, plan: {}, control: {}, historias: {}, pruebas: [], nuevas: {}, ult: {}, ritmo: {}, hab: {}, dias: {}, mem: {}, fallos: [], ajustes: { meta: 2, palabras: 12, tema: "auto", economia: true, sonidos: true, escuchar: true, hablar: true, voz: "" } }; }
var gT = null;
function guardar() { clearTimeout(gT); gT = setTimeout(function () { Puente.pedir("guardar", { datos: JSON.stringify(E) }).catch(function (x) { ventana([Viaje.ue(0, true, 92), h("h2", null, "No pude guardar tu avance"), h("p", null, x.message)], [["Entendido", null]]); }); }, 150); }
function dia(t) { var d = new Date(t == null ? Date.now() : t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
function hace(n) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return dia(d.getTime()); }
function racha() { var n = 0, i = E.dias[hace(0)] ? 0 : 1; while (E.dias[hace(i)]) { n++; i++; } return n; }
function unidad(n) { return CURSO[n - 1]; }
function unidades() { var o = {}; for (var i = 1; i <= HAY; i++) o[i] = unidad(i); return o; }
function hechasEn(n) { return E.hechas[n] || 0; }
/** Cuántos pasos tiene la unidad: lecciones con palabras, una que junta todo y el control. */
function pasosDe(n) { return E.plan[n] ? Ejercicios.pasos(E.plan[n]) : 9; }
/** Una ciudad está hecha si ya la pasaste, por las lecciones o con una prueba. */
function completa(n) { return n < (E.lugar || 1) || (E.plan[n] ? hechasEn(n) >= pasosDe(n) : hechasEn(n) >= 5); }
function recuerdos(f) { return Object.keys(E.mem).map(function (k) { return E.mem[k]; }).filter(f || function () { return true; }); }
function vencidos() { return N.vencidas(recuerdos(), Date.now()); }
/** Unidades ya hechas, para mezclar lo viejo con lo nuevo. */
function previas(n) { var o = []; for (var i = Math.max(1, n - 8); i < n; i++) if (unidad(i)) o.push([unidad(i), i]); return o; }
function opEj() { return { sinVoz: !E.ajustes.hablar, sinOir: !E.ajustes.escuchar, sinEcon: !E.ajustes.economia, lugar: E.lugar || 1 }; }
var NUMS = ["cero", "una", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
/** Lo que falta para llegar, dicho en palabras. */
function loQueFalta(n) { var f = pasosDe(n) - hechasEn(n) - 1; return f <= 0 ? "sólo falta el control" : f === 1 ? "falta una lección y el control" : "faltan " + NUMS[f] + " lecciones y el control"; }
function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
/** De 0 a 1: qué parte de lo aprendido en la unidad ya toca repasar. Con eso se despinta la ciudad. */
function olvido(n) { var a = 0, t = 0, ya = Date.now(); recuerdos().forEach(function (m) { if (Viaje.ciudadDe(m.u) !== n) return; t++; if (m.vence <= ya) a++; }); return t ? a / t : 0; }

function ir(v) { actual = v; if (v !== "viaje") elegida = null; teclas = {}; callar(); quitarGlobo(); pintarNav(); vista.className = v === "viaje" ? "via" : ""; vista.scrollTop = 0; llenar(vista, VISTAS[v]()); }
function pintarNav() {
  var n = vencidos().length;
  function b(k, t, i) { return h("button", { "aria-current": actual === k ? "page" : null, "aria-label": t, on: function () { elegida = null; ir(k); } }, h("span", { c: "ico" }, ic(i), k === "practicar" && n ? h("span", { c: "n" }, n > 99 ? "99+" : n) : null), h("span", { c: "nom" }, t)); }
  llenar(nav, b("viaje", "Viaje", "aprender"), b("teoria", "Teoría", "ayuda"), b("historias", "Historias", "libro"), b("practicar", "Practicar", "practicar"), b("conversar", "Conversar", "conversar"), b("avance", "Avance", "trofeo"), b("ajustes", "Ajustes", "ajustes"), tactil ? null : h("button", { c: "tec", "aria-label": "Atajos de teclado", title: "Atajos de teclado", on: ayuda }, "?"));
}

// ---------- El viaje ----------
function vViaje() {
  var n = elegida || E.lugar || 1, c0 = Viaje.ciudadDe(n), m = Viaje.mapa({ lugar: E.lugar || 1, avance: completa(E.lugar || 1) ? 0 : hechasEn(E.lugar || 1) / pasosDe(E.lugar || 1), olvido: olvido, nueva: nueva, elegida: c0, alElegir: toca }); nueva = null;
  function toca(c) { elegida = c === E.lugar ? null : c; ir("viaje"); }
  teclas.ArrowRight = function () { toca(c0 % HAY + 1); }; teclas.ArrowLeft = function () { toca((c0 + HAY - 2) % HAY + 1); }; teclas.Escape = function () { if (elegida) { elegida = null; ir("viaje"); } };
  return [m, n > HAY ? panelFinal() : panel(n), estado()];
}
/** Terminadas las seis ciudades: qué se puede seguir haciendo hasta que haya más vías. */
function panelFinal() {
  var v = vencidos().length, pl = pruebaLista(), bts = []; function bt(x, fn, k) { return h("button", { c: k ? "lk" : "bt", on: fn }, x, tk(k || "⏎")); }
  function sigue() { if (pl >= 0) empezarPrueba(pl); else if (v) practicarRepaso(); else ir("conversar"); } function hist() { ir("historias"); }
  teclas.Enter = sigue; teclas.h = hist; bts = [bt(pl >= 0 ? "Hacer la prueba" : v ? "Repasar " + Math.min(20, v) : "Conversar un rato", sigue), bt("Historias", hist, "H")]; if (pl >= 0 && v) { teclas.r = practicarRepaso; bts.push(bt("Repasar " + v, practicarRepaso, "R")); }
  return h("section", { c: "panel" }, h("small", null, "Hasta acá llegan las vías"), h("h1", { c: "lar" }, "Fin de la beta"), h("p", null, "Pintaste las seis ciudades. Tocá una para volver, y repasá seguido para que no se despinten."), h("div", { c: "bts" }, bts));
}
function panel(n) {
  var c = Viaje.ciudadDe(n), L = LUGARES[c - 1], u = unidad(n), t = u.t, k = hechasEn(n), es = n === (E.lugar || 1), ya = n < E.lugar, v = ya ? vencidosEn(c) : [], np = pasosDe(n), ct = E.control[n], enC = k === np - 1, sin = ya ? porSumar(n) : []; var bts = [], txt;
  function bt(x, fn, cl, no) { if (cl == null && !no) teclas.Enter = fn; return h("button", { c: cl == null ? "bt" : cl, disabled: no, on: fn }, x, cl == null && !no ? tk("⏎") : null); }
  function leer() { Teoria.abrir(n); } function ver() { visitar(n); } if (teoDe(n)) teclas.t = leer; if (ya) teclas.v = ver; var bl = teoDe(n) ? h("button", { c: "lk", on: leer }, "Teoría", tk("T")) : null, bv = h("button", { c: "lk", on: ver }, "Visitar", tk("V"));
  function lee() { Historia.abrir(n); } if (completa(n)) { teclas.h = lee; var bh = h("button", { c: "lk", on: lee }, "Historia", tk("H")); }
  if (es) {
    var no = u && noche(n), car = u && !no && k < np - 1 && cargado(), venc = vencidos().length; txt = no ? "Las palabras de hoy tienen que dormir una noche. Mañana las juntás todas y hacés el control." : car ? "Tenés " + atrasados().length + " recuerdos por borrarse. Repasalos primero y después seguís con lo nuevo." : enC ? ct && ct.v ? "En el control hiciste " + ct.b + " de " + ct.t + ", y se pasa con " + Math.ceil(ct.t * 0.8) + "." : "Sólo falta el control: 20 preguntas de toda la unidad." : k || E.plan[n] ? loQueFalta(n).replace(/^./, function (x) { return x.toUpperCase(); }) + "." : "Unas ocho lecciones y un control para llegar.";
    if (u && enC && ct && ct.f.length) { teclas.c = function () { empezar(n); }; var bc = h("button", { c: "lk", on: teclas.c }, "Hacer el control", tk("C")); }
    bts = [no || car ? venc ? bt("Repasar " + Math.min(20, venc), practicarRepaso) : bt("Conversar un rato", function () { elegida = null; ir("conversar"); }) : u ? enC && ct && ct.f.length ? bt("Practicar lo que falló", function () { reforzar(n); }) : bt(enC ? "Hacer el control" : k ? "Seguir viaje" : "Subir al bondinho", function () { empezar(n); }) : null, bc, bl]; if (no || car) { teclas.s = function () { empezar(n); }; bts.push(h("button", { c: "lk", on: teclas.s }, "Seguir igual", tk("S"))); }
    var pl = pruebaLista(), nw = cuantasNuevas();
    if (venc > 14 && !no && !car) { teclas.r = practicarRepaso; bts.push(h("button", { c: "lk", on: practicarRepaso }, "Repasar " + venc, tk("R"))); }
    if (pl >= 0) { teclas.e = function () { empezarPrueba(pl); }; bts.push(h("button", { c: "lk", on: teclas.e }, PRUEBAS[pl].t, tk("E"))); }
    if (nw && !no) { teclas.p = sumarPalabras; bts.push(h("button", { c: "lk", on: sumarPalabras }, nw + " palabras nuevas", tk("P"))); }
  } else if (ya) {
    txt = v.length ? (v.length === 1 ? "Se está despintando: hay 1 recuerdo" : "Se está despintando: hay " + v.length + " recuerdos") + " para repasar." : sin.length ? "Te quedaron " + sin.length + " palabras sin ver." : k >= 5 ? "Está bien pintada." : "La salteaste con una prueba.";
    bts = [v.length ? bt("Repintarla", function () { practica(conU(v.slice(0, 14)), c); }) : sin.length ? bt("Ver " + Math.min(6, sin.length) + " más", function () { sumarPalabras(true, n); }) : bt("Practicar", function () { practicarCiudad(n); }), bh, bl, bv];
  } else { txt = "Si esto ya lo sabés, saltá hasta acá con una prueba corta."; bts = [bt("Hacer la prueba", function () { probarSalto(n); }), bl, bt("Volver a mi lugar", function () { elegida = null; ir("viaje"); }, "lk")]; }
  return h("section", { c: "panel" }, h("small", null, es ? "Próxima parada" : ya ? "Ya pasaste por" : "Más adelante"), h("h1", { c: Viaje.ancho(L.n) }, L.n), h("p", null, "Unidad " + n + ": " + minus(t) + ".", h("br"), txt),
    es && u ? h("div", { c: "paradas" + (np > 6 ? " muchas" : ""), "aria-hidden": "true" }, Array.from({ length: np }, function (x, i) { return h("i", { c: (i < k ? "ya" : i === k ? "va" : "") + (i === np - 1 ? " meta" : "") }); })) : null, h("div", { c: "bts" }, bts));
}
function vencidosEn(c) { return vencidos().filter(function (m) { return Viaje.ciudadDe(m.u) === c; }); }
function estado() {
  var r = racha(), hoy = E.dias[dia()] || 0, m = E.ajustes.meta, pint = Math.min(HAY, (E.lugar || 1) - 1);
  function d(a, b) { return h("div", null, h("b", null, a), b); }
  return h("div", { c: "estado" }, d(r === 1 ? "1 día" : r + " días", hoy || !r ? "viajando" : "hacé una hoy"), d(pint + " de " + HAY, pint === 1 ? "ciudad pintada" : "ciudades pintadas"), d(Math.min(hoy, m) + " de " + m, m === 1 ? "lección de hoy" : "lecciones de hoy"));
}
function mostrarCiudad(n, llega, bots) { lec.hidden = false; lec.className = "ciudad"; llenar(lec, Viaje.ciudad(n, { llega: llega, botones: bots })); }
/** Con los números se escuchan las cosas de la ciudad; con S, el saludo, y con D, la palabra del dato. */
function atajosCiudad(n, sal) { teclas = { Enter: sal, Escape: sal, s: function () { lec.querySelector(".sal").click(); }, d: function () { lec.querySelector(".dato button").click(); } }; lec.querySelectorAll(".gl").forEach(function (b, i) { teclas[i + 1] = function () { b.click(); }; }); }
function visitar(n) { function sal() { callar(); teclas = {}; lec.hidden = true; llenar(lec); } mostrarCiudad(n, null, h("button", { c: "bt", on: sal }, "Volver al mapa", tk("⏎"))); atajosCiudad(n, sal); decir(LUGARES[Viaje.ciudadDe(n) - 1].s[0]); }
function probarSalto(n) {
  var ej = [], a = Math.max(1, n - 4); for (var i = a; i < n; i++) ej = ej.concat(Ejercicios.sondeo(unidad(i))); ej = Ejercicios.mezclar(ej).slice(0, 10);
  correrLeccion({ ejercicios: ej, n: n, sinRepetir: true, alSalir: volver, alFinal: function (r) {
    var ok = r.total - r.bien <= 2; if (ok) { E.lugar = n; guardar(); sonido("fin"); }
    elegida = null; volver(); ventana([Viaje.ue(ok ? Viaje.ropa(n) : 0, !ok, 110), h("h2", null, ok ? "Próxima parada: " + LUGARES[n - 1].n : "Todavía no"), h("p", { c: "g" }, ok ? "Las ciudades anteriores quedaron pintadas, y podés volver cuando quieras." : "Hiciste " + r.bien + " de " + r.total + ". Seguí desde donde estás y probá más adelante.")], [["Seguir", null]]);
  } });
}
function volver() { ir(actual); }

/** Lo que tardó en empezar a escribir, comparado con su propio ritmo, y cuánto acierta en cada cosa. Tardar nunca descuenta: pudo ser una distracción. */
function medir(primeros) {
  primeros.forEach(function (p) {
    var e = p.e, t = e.t; if (e.sola) return;
    if (/^(traer|forma)$/.test(t) && p.ok && p.ms > 150 && p.ms < 60000) { var a = E.ritmo[t] = E.ritmo[t] || [], o = a.slice().sort(function (x, y) { return x - y; }); p.agil = p.entera && !e.ayuda && a.length >= 20 && p.ms <= o[o.length >> 1] * 0.7; a.push(p.ms); E.ritmo[t] = a.slice(-60); }
    var h = t === "decir" ? "oral" : t === "escribir" ? "escrita" : t === "dictado" || t === "oirpal" || t === "entender" && e.oido ? "oido" : (t === "forma" || t === "hueco") && !e.palabra ? "regla" : null;
    if (h) E.hab[h] = (E.hab[h] || []).concat(p.ok ? 1 : 0).slice(-40);
  });
}
/** Porcentaje de aciertos en lo último de cada cosa. Con menos de 25 respuestas no dice nada. */
function aciertos(h) { var a = E.hab[h] || []; return a.length < 25 ? null : Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length * 100); }
var HABS = { oral: "Hablar", escrita: "Escribir", oido: "Escuchar", regla: "Reglas" };
/** Lo que peor viene saliendo, si baja del 80% y se despega del resto. */
function floja() {
  var a = Object.keys(HABS).filter(function (h) { return aciertos(h) !== null && !(h === "oral" && !E.ajustes.hablar) && !(h === "oido" && !E.ajustes.escuchar); }).sort(function (x, y) { return aciertos(x) - aciertos(y); });
  return a.length > 1 && aciertos(a[0]) < 80 && aciertos(a[1]) - aciertos(a[0]) >= 5 ? a[0] : null;
}
/** Las que marcó como sabidas y ya se preguntaron: si salieron, quedan; si no, entran en una de las lecciones que faltan, o en una más si ya están llenas. */
function confirmadas(primeros, pl, k) {
  if (!pl.p || !pl.p.length) return;
  primeros.forEach(function (p) {
    if (!p.e.sondeo) return; var c = p.e.clave; pl.p = pl.p.filter(function (x) { return x !== c; }); if (p.ok && !p.e.ayuda) return;
    var L = pl.w.length, j = L - 1; for (var i = k + 1; i < L; i++) if (i === k + 1 || pl.w[i].length < pl.w[j].length) j = i; if (k < L && (k === L - 1 || pl.w[j].length >= 8)) { pl.w.push([]); j = L; } pl.v = pl.v.filter(function (x) { return x !== c; }); if (pl.w[j].indexOf(c) < 0) pl.w[j].push(c);
  });
}
/** Anota cada palabra y frase en la memoria: así vuelven cuando toca. Lo que salió varias veces en la misma lección cuenta una sola: repetirlo enseguida no prueba que quedó. */
function recordar(primeros, n) {
  var por = {}, orden = []; medir(primeros); primeros.forEach(function (p) { var e = p.e; if (!e.clave || e.sola) return; if (!por[e.clave]) { por[e.clave] = { e: e, mal: 0, ayuda: 0 }; orden.push(e.clave); } var x = por[e.clave]; if (p.tuvo) x.ayuda = 1; else if (!p.ok) x.mal++; x.ultima = p.ok || p.tuvo; if (e.ayuda) x.ayuda = 1; if (e.sondeo) x.sondeo = 1; if (p.agil) x.agil = 1; });
  orden.forEach(function (k) {
    var x = por[k], e = x.e, m = E.mem[k] || { de: k, es: e.esp || e.es, u: e.u || n, p: e.palabra ? 1 : 0, creado: Date.now() }, d = m.dd || (m.n ? 1 : 0), otro = !m.visto || dia(m.visto) !== dia();
    E.mem[k] = N.repasar(m, x.mal ? x.ultima ? 2 : 1 : x.ayuda ? 2 : x.sondeo ? 4 : x.agil && otro && d ? 3.5 : 3, Date.now()); E.mem[k].dd = d + (x.ultima && otro ? 1 : 0); E.fallos = E.fallos.filter(function (y) { return y !== k; }); if (x.mal) E.fallos.push(k);
  });
  // Las demás palabras de una frase escrita o dicha de memoria también se trajeron: cuentan, una vez por día.
  primeros.forEach(function (p) { if (!p.entera || p.e.ayuda || p.e.sola || !/^(escribir|decir)$/.test(p.e.t)) return; Ejercicios.lemas(p.e.dst).forEach(function (k) { var m = E.mem[k]; if (!m || !m.s || por[k] || dia(m.visto) === dia()) return; var d = m.dd || 1; E.mem[k] = N.repasar(m, 3, Date.now()); E.mem[k].dd = d + 1; }); }); E.fallos = E.fallos.slice(-60);
}
function sumarDia() { var antes = racha(), d = dia(), hoy = E.dias[d] || 0; E.dias[d] = hoy + 1; return { nueva: !hoy, racha: racha(), meta: E.dias[d] === E.ajustes.meta, antes: antes }; }
/** En cuántos días distintos salió bien una palabra, y si ya apareció hoy: lo aprendido queda cuando vuelve otro día, no enseguida. */
function estadoDe(k) { var m = E.mem[k]; return { d: m ? m.dd || (m.n ? 1 : 0) : 0, hoy: !!m && !!m.visto && dia(m.visto) === dia() }; }
/** Lo que toca repasar de las ciudades anteriores: entra solo en la lección que sigue. */
function deOtras(n) { return conU(vencidos().filter(function (m) { return m.u !== n && dia(m.visto) !== dia(); }).slice(0, 8)); }
/** Terminadas las palabras de la unidad, hay que dormir antes de juntar todo. */
function noche(n) { return !!E.plan[n] && hechasEn(n) === E.plan[n].w.length && E.ult[n] === dia(); }
/** Lo que hace falta para armar los ejercicios de una unidad. */
function opUn(n) { var T = teoDe(n), y = Date.now(); return Object.assign(opEj(), { previas: previas(n), consigna: T && T.l, fallo: (E.control[n] || {}).f, estado: estadoDe, otros: deOtras(n), floja: floja(), debil: function (k) { var m = E.mem[k]; return m && m.s ? N.recuerdo(Math.max(0, y - m.visto) / N.DIA + 3, m.s) : 0; } }); }
/** El paso que sigue de la unidad: teoría, lo que ya sabés, las lecciones y el control. */
function empezar(n) {
  var u = unidad(n), k = hechasEn(n), T = teoDe(n), otra = function () { empezar(n); };
  // Antes de la primera lección va la teoría: practicar una regla que nadie explicó es adivinar.
  if (!k && T && !E.teoria[n]) return Teoria.abrir(n, { boton: "Seguir", fin: function () { E.teoria[n] = 1; guardar(); otra(); } });
  if (!E.plan[n]) return atajo(n, otra); var pl = E.plan[n]; if (k === pasosDe(n) - 1) return controlar(n);
  correrLeccion({ ejercicios: Ejercicios.leccion(u, n, k, pl, opUn(n)), n: n, alSalir: volver, alFinal: function (r) {
    var nuevas = (pl.w[k] || []).filter(function (x) { return !E.mem[x]; }).length; recordar(r.primeros, n); var tuvo = (pl.w[k] || []).length; confirmadas(r.primeros, pl, k); E.hechas[n] = k + 1; if (tuvo) E.ult[n] = dia(); var s = sumarDia(); guardar(); elegida = null; actual = "viaje"; fin(r, s, nuevas); 
  } });
}
/** Veinte preguntas sin ayudas. Con 80% se llega a la ciudad. */
function controlar(n) {
  correrLeccion({ ejercicios: Ejercicios.leccion(unidad(n), n, pasosDe(n) - 1, E.plan[n], opUn(n)), n: n, sinRepetir: true, control: true, alSalir: volver, alFinal: function (r) {
    recordar(r.primeros, n); var s = sumarDia(), c = E.control[n] || { v: 0 }; elegida = null; actual = "viaje"; c.v++; c.b = r.bien; c.t = r.total; c.f = r.primeros.filter(function (p) { return !p.ok; }).map(function (p) { return p.e.clave; }).filter(function (k, i, a) { return a.indexOf(k) === i; }); E.control[n] = c;
    if (r.bien >= Math.ceil(r.total * 0.8)) return pasar(n, r, s); guardar(); noPaso(n, r, s);
  } });
}
function pasar(n, r, s) { E.hechas[n] = pasosDe(n); if (E.lugar === n) E.lugar = n + 1; nueva = Viaje.ciudadDe(n); guardar(); llegada(n, r, s);  }
function noPaso(n, r, s) {
  var c = E.control[n], L = LUGARES[Viaje.ciudadDe(n) - 1].n; lec.hidden = false; lec.className = "final"; function limpia() { callar(); teclas = {}; lec.hidden = true; llenar(lec); }
  function sigue() { limpia(); reforzar(n); } function luego() { limpia(); if (s.nueva) festejo(s); else volver(); } function igual() { limpia(); pasar(n, r, s); }
  llenar(lec, h("div", { c: "fin" }, Viaje.ue(Viaje.ropa(n), true, 150), h("h1", null, "Todavía no"), h("p", null, "Hiciste " + r.bien + " de " + r.total + ", y para llegar a " + L + " hacen falta " + Math.ceil(r.total * 0.8) + ". Practicá lo que falló y probá de nuevo."),
    h("div", { c: "falla" }, c.f.slice(0, 8).map(function (k) { var m = E.mem[k]; return h("div", null, h("b", { c: "sel" }, articulo(k)), h("span", null, m ? m.es : "")); })), h("div", { c: "bts" }, h("button", { c: "bt", on: sigue }, "Practicar lo que falló", tk("⏎")), h("button", { c: "lk", on: luego }, "Más tarde", tk("Esc")), c.v > 1 ? h("button", { c: "lk", on: igual }, "Pasar igual", tk("G")) : null)));
  teclas = { Enter: sigue, Escape: luego }; if (c.v > 1) teclas.g = igual;
}
function reforzar(n) {
  var c = E.control[n]; correrLeccion({ ejercicios: Ejercicios.refuerzo(unidad(n), n, c.f, opEj()), n: n, alSalir: volver, alFinal: function (r) { recordar(r.primeros, n); c.f = []; var s = sumarDia(); guardar(); fin(r, s, 0, { p: "Ahora sí, probá el control de nuevo.", cerrar: function () { if (s.nueva) festejo(s); else volver(); } }); } });
}
function practicarCiudad(n) { var ej = Ejercicios.practicar(unidad(n), n, opUn(n)); ej.forEach(function (e) { e.u = n; }); practica(ej, n); }
/** Antes de la primera lección se marca lo que ya se sabe, y la unidad se acorta. */
function atajo(n, sigue) {
  var u = unidad(n), ws = Ejercicios.todas(u, n).filter(function (w) { return !E.mem[w[0]]; }), si = {}, cur = 0;
  function arma() { return Ejercicios.armarPlan(u, n, function (k) { return !!E.mem[k] || !!si[k]; }); }
  function listo() { E.plan[n] = arma(); E.plan[n].p = Ejercicios.mezclar(ws.map(function (w) { return w[0]; }).filter(function (k) { return si[k]; })); guardar(); cierra(); sigue(); } function cierra() { callar(); teclas = {}; lec.hidden = true; llenar(lec); }
  if (!ws.length) return listo();
  var bs = ws.map(function (w, i) { return h("button", { tabindex: "-1", on: function () { cur = i; marca(); } }, h("b", null, articulo(w[0])), h("small", null)); }), cuenta = h("p", { c: "pis", role: "status" });
  lec.className = "atajo"; lec.hidden = false; llenar(lec, h("div", { c: "lt" }, h("button", { c: "salir", "aria-label": "Salir", on: salir }, ic("x")), h("h2", null, "¿Cuáles ya sabés?"), Viaje.ue(Viaje.ropa(n), false, 92)), h("div", { c: "ata" }, h("p", null, "Marcá sólo las que te saldrían sin ayuda. Te las pregunto una vez, y si salen, no las volvés a ver por unas dos semanas."), h("div", { c: "chs" }, bs)),
    h("div", { c: "lb" }, h("div", null, cuenta, h("div", { c: "der" }, h("button", { c: "bt", on: listo }, "Empezar", tk("⏎"))))));
  function salir() { cierra(); volver(); }
  function marca() { var k = ws[cur][0]; si[k] = !si[k]; if (si[k]) decir(k); pinta(); }
  function pinta() { bs.forEach(function (b, i) { b.className = (si[ws[i][0]] ? "on" : "") + (i === cur ? " cur" : ""); b.lastChild.textContent = si[ws[i][0]] ? ws[i][1] : ""; }); bs[cur].scrollIntoView({ block: "nearest" }); var m = ws.filter(function (w) { return si[w[0]]; }).length, L = arma().w.length; llenar(cuenta, m ? m + (m === 1 ? " marcada. " : " marcadas. ") : "", "Quedan " + (ws.length - m) + " palabras, en " + NUMS[L + 1] + " lecciones y un control. ", tactil ? null : h("span", { c: "atj" }, tk("← →"), " mueven, ", tk("Espacio"), " marca")); }
  function sube(d) { var a = bs[cur].getBoundingClientRect(), mejor = -1, m = 1e9; bs.forEach(function (b, i) { var q = b.getBoundingClientRect(), dy = (q.top - a.top) * d; if (dy < 8) return; var c = dy * 4 + Math.abs(q.left - a.left); if (c < m) { m = c; mejor = i; } }); if (mejor >= 0) { cur = mejor; pinta(); } }
  teclas = { Enter: listo, Escape: salir, " ": marca, ArrowRight: function () { cur = Math.min(bs.length - 1, cur + 1); pinta(); }, ArrowLeft: function () { cur = Math.max(0, cur - 1); pinta(); }, ArrowDown: function () { sube(1); }, ArrowUp: function () { sube(-1); } }; pinta();
}
function pct(r) { return r.total ? Math.round(r.bien / r.total * 100) : 100; }
function reloj(r) { return Math.floor(r.segundos / 60) + ":" + ("0" + r.segundos % 60).slice(-2); }
function cerrarFin(s) { callar(); teclas = {}; lec.hidden = true; llenar(lec); if (s.nueva) festejo(s); else volver(); }
function llegada(n, r, s) {
  function sal() { cerrarFin(s); } sonido("fin"); var sig = n < HAY ? "Seguir a " + LUGARES[n].n : "Volver al mapa";
  function lee() { callar(); Historia.abrir(n, { alSalir: sal }); } var hay = true;
  mostrarCiudad(n, (r.bien >= Math.ceil(r.total * 0.8) ? "Control aprobado, con " : "Llegaste, con ") + pct(r) + "% de aciertos. Tocá las cosas para escuchar cómo se dicen.", hay ? [h("button", { c: "bt", on: lee }, "Leer la historia", tk("⏎")), h("button", { c: "lk", on: sal }, sig, tk("Esc"))] : h("button", { c: "bt", on: sal }, sig, tk("⏎"))); atajosCiudad(n, sal); if (hay) teclas.Enter = lee; setTimeout(papelitos, 900); setTimeout(function () { if (!lec.hidden) decir(LUGARES[Viaje.ciudadDe(n) - 1].s[0]); }, 1500);
}
/** x: t título, p texto, cerrar qué hacer después, para los finales que no son de una lección. */
function fin(r, s, nuevas, x) {
  x = x || {};
  var p = pct(r), n = E.lugar || 1; sonido("fin"); lec.hidden = false; lec.className = "final"; function cerrar() { if (!x.cerrar) return cerrarFin(s); callar(); teclas = {}; lec.hidden = true; llenar(lec); x.cerrar(); }
  var nw = x.p ? 0 : cuantasNuevas(); function suma() { callar(); teclas = {}; lec.hidden = true; llenar(lec); sumarPalabras(); }
  llenar(lec, h("div", { c: "fin" }, Viaje.ue(Viaje.ropa(n), p < 60, 190), h("h1", null, x.t || (p === 100 ? "Ni un solo error" : p >= 80 ? "¡Bien ahí!" : "Terminaste")), h("p", null, x.p || (p < 80 ? "Lo que te costó vuelve en los repasos." : actual === "viaje" && noche(n) ? "Ya viste todas las palabras de la unidad. Mañana las juntás y hacés el control." : s.meta ? "Y cumpliste la meta de hoy." : actual === "viaje" && hechasEn(n) && !completa(n) ? "Para llegar a " + LUGARES[Viaje.ciudadDe(n) - 1].n + " " + loQueFalta(n) + "." : "Un poco cada día alcanza.")),
    h("div", { c: "dat" }, h("div", null, h("b", null, p + "%"), "aciertos"), h("div", null, h("b", null, reloj(r)), "minutos"), nuevas ? h("div", null, h("b", null, nuevas), nuevas === 1 ? "palabra nueva" : "palabras nuevas") : null), h("div", { c: "bts" }, h("button", { c: "bt", on: cerrar }, "Seguir", tk("⏎")), nw ? h("button", { c: "lk", on: suma }, "Sumar " + nw + " palabras", tk("P")) : null)));
  teclas = { Enter: cerrar }; if (nw) teclas.p = suma; if (p >= 80) papelitos();
}
function festejo(s) {
  lec.hidden = false; lec.className = "final"; function cerrar() { teclas = {}; lec.hidden = true; llenar(lec); volver(); }
  var dow = (new Date().getDay() + 6) % 7;
  llenar(lec, h("div", { c: "fin" }, Viaje.ue(Viaje.ropa(E.lugar || 1), false, 150), h("h1", null, s.racha === 1 ? "Primer día de viaje" : s.racha + " días viajando"), h("p", null, s.racha === 1 ? "Volvé mañana y ya son dos." : "Volvé mañana para llegar a " + (s.racha + 1) + "."),
    h("div", { c: "sem" }, ["L", "M", "M", "J", "V", "S", "D"].map(function (d, i) { return h("div", { c: i === dow ? "hoy" : "" }, h("i", { c: i <= dow && E.dias[hace(dow - i)] ? "si" : "" }, i <= dow && E.dias[hace(dow - i)] ? ic("ok") : null), d); })), h("button", { c: "bt", on: cerrar }, "Seguir", tk("⏎")))); teclas = { Enter: cerrar };
}

// ---------- Palabras nuevas ----------
/** Las que no viste de las ciudades que ya pasaste, de la última hacia atrás. Las de la unidad actual vienen en sus lecciones. */
function porSumar(una) { var o = [], a = una || Math.min(HAY, (E.lugar || 1) - 1); for (var u = a; u >= (una || 1); u--) if (completa(u)) Ejercicios.extras(u).forEach(function (w) { if (!E.mem[w[0]]) o.push([w, u]); }); return o; }
/** Con más repasos atrasados que esto, sumar palabras sólo agranda la pila. */
var FRENO = 30;
/** Lo atrasado de verdad: lo que falló hace un rato no cuenta. */
function atrasados() { return vencidos().filter(function (m) { return dia(m.visto) !== dia(); }); }
function cargado() { return atrasados().length > FRENO; }
/** Cuántas entran en la próxima tanda, sin pasar las que elegiste por día. */
function cuantasNuevas() { if (cargado()) return 0; var hoy = E.nuevas.d === dia() ? E.nuevas.n : 0; return Math.min(6, Math.max(0, E.ajustes.palabras - hoy), porSumar().length); }
function anotarNuevas(n) { if (E.nuevas.d !== dia()) E.nuevas = { d: dia(), n: 0 }; E.nuevas.n += n; }
/** libre: aunque ya estén las de hoy. una: sólo las de esa ciudad. */
function sumarPalabras(libre, una) {
  var ps = porSumar(una).slice(0, libre === true ? 6 : cuantasNuevas()); if (!ps.length) return; var u = ps[0][1], ws = ps.map(function (p) { return p[0]; }), ej = Ejercicios.nuevas(ws, unidad(u).w.concat(Ejercicios.extras(u)), opEj());
  ej.forEach(function (e) { ps.forEach(function (p) { if (p[0][0] === e.clave) e.u = p[1]; }); });
  correrLeccion({ ejercicios: ej, n: u, alSalir: volver, alFinal: function (r) { recordar(r.primeros, u); var v = ws.filter(function (w) { return E.mem[w[0]]; }).length; anotarNuevas(v); var s = sumarDia(); guardar(); fin(r, s, v, { cerrar: function () { if (s.nueva) festejo(s); else volver(); } }); } });
}

// ---------- Practicar ----------
function practica(ej, c) { if (!ej.length) return; correrLeccion({ ejercicios: ej, n: c || E.lugar || 1, alSalir: volver, alFinal: function (r) { recordar(r.primeros, 1); var s = sumarDia(); guardar(); fin(r, s, 0); } }); }
function conU(items, op) { var us = unidades(), out = Ejercicios.repaso(items, us, Object.assign(opEj(), op || {})); out.forEach(function (e) { var m = E.mem[e.clave]; if (m) e.u = m.u; }); return out; }
function practicarRepaso() { var a = atrasados(); practica(conU(a.concat(vencidos().filter(function (m) { return a.indexOf(m) < 0; })).slice(0, 20))); }
function frasesVistas(n) { var x = Ejercicios.mezclar(recuerdos(function (m) { return !m.p; })).slice(0, n); return x.length ? x : unidad(1).f.slice(0, 6).map(function (f) { return { de: f[0], es: f[1], u: 1 }; }); }
function ficha(a, b, fn, no) { return h("button", { disabled: no, on: fn }, h("b", null, a), h("small", null, b)); }
function vPracticar() {
  var v = vencidos().length, f = E.fallos.filter(function (k) { return E.mem[k]; }), nw = cuantasNuevas(), hay = porSumar();
  return h("div", { c: "ancho" }, h("h1", null, "Practicar"), h("p", null, "Sin límite: hacé las que quieras."), h("div", { c: "fic" },
    ficha("Repasar", v ? v === 1 ? "1 recuerdo está por borrarse" : v + " recuerdos están por borrarse" : "No hay nada pendiente", practicarRepaso, !v),
    ficha("Palabras nuevas", nw ? nw + " más, de «" + minus(unidad(hay[0][1]).t) + "»" : hay.length ? cargado() ? "Primero repasá: tenés muchas atrasadas" : "Las de hoy ya están. Podés sumar otras 6" : "Ya viste todas las de las ciudades que pasaste", function () { sumarPalabras(!nw); }, !hay.length),
    ficha("Arreglar errores", f.length ? f.length === 1 ? "1 pendiente" : f.length + " pendientes" : "No tenés pendientes", function () { practica(conU(f.slice(-12).map(function (k) { return E.mem[k]; }))); }, !f.length),
    ficha("Escuchar", "Entender y escribir lo que oís", function () { practica(conU(frasesVistas(10), { modo: "oir", sinOir: false })); }),
    ficha("Hablar", "Decir frases en voz alta", function () { practica(conU(frasesVistas(8), { modo: "hablar" })); })));
}

// ---------- Teoría ----------
function vTeoria() {
  var us = []; for (var i = 1; i <= HAY; i++) us.push(i);
  return h("div", { c: "ancho" }, h("h1", null, "Teoría"), h("p", null, "Todo lo que explica el curso, para leer antes o volver cuando dudes."), h("div", { c: "lista" }, us.map(function (n) { return h("button", { c: "uni" + (n === E.lugar ? " va" : ""), on: function () { Teoria.abrir(n); } }, h("b", null, n), h("span", null, h("b", null, unidad(n).t), h("small", null, teoDe(n).p.map(function (p) { return p.t; }).join(". ")))); })));
}

// ---------- Palabras ----------
function vPalabras() {
  var ps = recuerdos(function (m) { return m.p; }).sort(function (a, b) { return a.de.replace(/^(o|a|os|as) /, "").localeCompare(b.de.replace(/^(o|a|os|as) /, ""), "pt"); }), lista = h("div", { c: "lista" }), q = h("input", { c: "cam", type: "search", placeholder: "Buscar en portugués o español", "aria-label": "Buscar" });
  function pintar() { var t = q.value.trim().toLowerCase(); llenar(lista, ps.filter(function (p) { return !t || (p.de + " " + p.es).toLowerCase().indexOf(t) >= 0; }).map(function (p) { var z = p.s > 21 ? 4 : p.s > 7 ? 3 : p.s > 2.5 ? 2 : 1; return h("button", { c: "pal", "aria-label": "Escuchar " + p.de, on: function () { decir(p.de); } }, ic("voz"), h("b", null, articulo(p.de)), h("span", null, p.es), h("span", { c: "fza", title: "Qué tan firme la tenés" }, [1, 2, 3, 4].map(function (i) { return h("i", { c: i <= z ? "si" : "" }); }))); })); }
  q.addEventListener("input", pintar); pintar();
  return [h("h2", null, "Tus palabras"), h("p", { c: "g" }, ps.length ? "Viste " + ps.length + (ps.length === 1 ? " palabra" : " palabras") + ". Tocá una para escucharla." : "Acá se juntan las que vas aprendiendo."), ps.length ? [q, lista] : null];
}

// ---------- Conversar ----------
function vConversar() {
  var l = Math.min(HAY, E.lugar || 1);
  return h("div", { c: "ancho" }, h("h1", null, "Conversar"), h("p", null, "Elegí una situación y se abre en Claude, con tu nivel y el papel ya escritos. Allá mandás el mensaje y seguís la charla, por texto o con el micrófono. Si aparece vacío, pegalo: queda copiado."), h("div", { c: "fic" }, SITUACIONES.map(function (s) { return ficha(s.t, s.n > l ? "Mejor desde " + LUGARES[s.n - 1].n : s.d, function () { Claude.abrir(Claude.charla(s)); }); })));
}

// ---------- Ajustes ----------
/** Vuelve a dibujar sin perder el lugar ni el botón que estaba elegido. */
function refrescar() { var y = vista.scrollTop, i = [].indexOf.call(vista.querySelectorAll("button"), document.activeElement); ir(actual); vista.scrollTop = y; var b = vista.querySelectorAll("button")[i]; if (b) b.focus({ preventScroll: true }); }
function vAjustes() {
  var A = E.ajustes; function sg(k, ops) { return h("div", { c: "sg" }, ops.map(function (o) { return h("button", { "aria-pressed": String(A[k] === o[0]), on: function () { A[k] = o[0]; guardar(); if (k === "tema") vestir(true); refrescar(); } }, o[1]); })); }
  function f(t, d, x) { return h("div", { c: "aj" }, h("div", null, h("b", null, t), d ? h("small", null, d) : null), x); } var SN = [[true, "Sí"], [false, "No"]];
  var vz = h("select", { c: "cam", "aria-label": "Voz" }, h("option", { value: "" }, "Grabadas"), vocesDe.filter(function (v) { return !v.robot; }).map(function (v) { return h("option", { value: v.id, selected: A.voz === v.id }, v.nombre); })); vz.addEventListener("change", function () { A.voz = vz.value; guardar(); decir("Oi! Tudo bem?"); });
  return h("div", { c: "ancho" }, h("h1", null, "Ajustes"), h("div", { c: "lista" },
    f("Meta diaria", "Una lección lleva unos 7 minutos", sg("meta", [[1, "1"], [2, "2"], [3, "3"], [5, "5"]])), f("Palabras nuevas por día", "De las ciudades que ya pasaste. Las de la actual vienen en sus lecciones", sg("palabras", [[0, "0"], [6, "6"], [12, "12"], [18, "18"]])), f("Aspecto", "De noche, las ciudades que terminaste prenden las luces", sg("tema", [["auto", "Como el sistema"], ["dia", "Día"], ["noche", "Noche"]])), f("Un poco de economía", "Una palabra y una frase por unidad, desde la 3", sg("economia", SN)),
    f("Ejercicios de hablar", "Los transcribe el navegador, que puede mandar el audio a su propio servicio", sg("hablar", SN)), f("Ejercicios de escuchar", null, sg("escuchar", SN)), f("Sonidos", null, sg("sonidos", SN)),
    f("Voz en portugués", "Las grabadas suenan igual en todos lados. Las otras son de este aparato", vz), f("Mi lugar en el curso", "Hacé de nuevo la prueba para ubicarte", h("button", { c: "bt sec", on: function () { bienvenida(true); } }, "Ubicarme")), f("Llevar mi avance a otro aparato", "Guardá el archivo acá y abrilo allá", h("div", { c: "par2" }, h("button", { c: "bt sec", on: function () { Puente.pedir("sacar", { datos: JSON.stringify(E), nombre: "furtado-avance-" + dia() + ".json" }).catch(function (x) { if (x.name !== "AbortError") aviso("No pude sacar el archivo", x.message); }); } }, "Guardar"), h("button", { c: "bt sec", on: traer }, "Abrir"))),
    tactil ? null : f("Atajos de teclado", "Se puede usar toda la app sin mouse", h("button", { c: "bt sec", on: ayuda }, "Ver")), f("Empezar de nuevo", "Borra el avance de este aparato", h("button", { c: "bt sec", on: function () { ventana([h("h2", null, "¿Borrar todo tu avance?"), h("p", { c: "g" }, "No se puede deshacer. Si querés conservarlo, guardá antes el archivo.")], [["Dejarlo como está", null], ["Borrar", function () { E = nuevo(); guardar(); arrancar(); }, "sec"]]); } }, "Borrar"))));
}
function aviso(t, p) { ventana([Viaje.ue(0, true, 92), h("h2", null, t), h("p", null, p)], [["Entendido", null]]); }
/** Abre un avance guardado en otro aparato, y muestra cuál es cuál antes de pisar el de acá. */
function traer() {
  Puente.pedir("traer").then(function (t) {
    if (!t) return; var d = null; try { d = JSON.parse(t); } catch (x) { d = null; } if (!valido(d)) return aviso("Ese archivo no es de Furtado", "Buscá uno que empiece con «furtado-avance».");
    function res(x) { var ds = Object.keys(x.dias || {}).sort(), n = Object.keys(x.mem || {}).length; return n + (n === 1 ? " recuerdo" : " recuerdos") + (ds.length ? ", última vez el " + ds.pop().split("-").reverse().slice(0, 2).join("/") : ""); }
    ventana([h("h2", null, "¿Usar el avance del archivo?"), h("p", null, h("b", null, "En el archivo: "), res(d) + "."), h("p", null, h("b", null, "En este aparato: "), res(E) + "."), h("p", { c: "g" }, "El de este aparato se reemplaza.")], [["Usar el del archivo", function () { E = completo(d); guardar(); ir("viaje"); }], ["Dejar el de acá", null, "sec"]]);
  }).catch(function (x) { aviso("No pude leer el archivo", x.message); });
}

// ---------- Bienvenida y ubicación ----------
function bienvenida(otra) {
  ventana([Viaje.ue(0, false, 130), h("h2", null, otra ? "¿Desde dónde seguimos?" : "Oi! ¿Cuánto portugués sabés?"), h("p", { c: "g" }, otra ? "La prueba te deja en la ciudad justa." : "Vamos a recorrer Brasil en bondinho, de las cataratas a Salvador. Arranca sin pintar, y cada unidad que termines le pone color a una ciudad.")], [["Arrancar de cero, en Foz", function () { E.lugar = 1; guardar(); ir("viaje"); }], ["Ya sé algo: hacer una prueba", ubicar, "sec"]], !!otra);
}
/** Sube de a dos unidades mientras aciertes dos de tres. */
function ubicar() {
  var u = 2; (function tanda() {
    correrLeccion({ ejercicios: Ejercicios.sondeo(unidad(u)), n: u, sinRepetir: true, alSalir: function () { if (E.lugar) volver(); else bienvenida(); }, alFinal: function (r) {
      if (r.bien >= 2 && u < HAY) { u += 2; return tanda(); }
      var n = r.bien >= 2 ? HAY : Math.max(1, u - 1); E.lugar = n; guardar(); ir("viaje"); papelitos(); sonido("fin");
      ventana([Viaje.ue(Viaje.ropa(n), false, 120), h("h2", null, n === 1 ? "Salís desde el principio" : "Tu próxima parada es " + LUGARES[n - 1].n), h("p", { c: "g" }, "Unidad " + n + ": " + minus(unidad(n).t) + ". Si te queda fácil, tocá una ciudad más adelante y saltá con una prueba.")], [["Vamos", null]]);
    } });
  })();
}

var VISTAS = { viaje: vViaje, teoria: vTeoria, historias: vHistorias, practicar: vPracticar, conversar: vConversar, avance: vAvance, ajustes: vAjustes };
/** Día o noche, según lo elegido o según el sistema. Dice si cambió. */
var OSC = matchMedia("(prefers-color-scheme: dark)");
function vestir(forzar) {
  var t = E ? E.ajustes.tema : "auto", n = t === "noche" || t === "auto" && OSC.matches, b = document.body.classList, antes = b.contains("noc"); if (antes === n && !forzar) return false;
  b.toggle("noc", n); document.querySelector("meta[name=theme-color]").content = n ? "#1E1745" : "#7FD69A"; return antes !== n;
}
// Si el sistema cambia de tema con la app abierta, se ve enseguida; en medio de una lección, recién al salir.
function revisarTema() { if (E && E.lugar && lec.hidden && teo.hidden && modal.hidden && vestir()) refrescar(); }
if (OSC.addEventListener) OSC.addEventListener("change", revisarTema); window.addEventListener("focus", revisarTema);
function valido(d) { return !!d && d.app === "furtado" && d.v === 1 && typeof d.mem === "object" && !!d.mem && typeof d.hechas === "object" && !!d.hechas && (d.lugar === null || d.lugar >= 1 && d.lugar <= 99); }
/** Los datos guardados, con lo que les falte si vienen de una versión anterior. */
function completo(d) {
  var n = nuevo(), x = Object.assign(nuevo(), d); x.ajustes = Object.assign(n.ajustes, d.ajustes); x.lugar = d.lugar ? Math.min(d.lugar, HAY + 1) : null; ["fallos", "pruebas"].forEach(function (k) { if (!Array.isArray(x[k])) x[k] = []; });
  ["teoria", "plan", "control", "historias", "nuevas", "ult", "ritmo", "hab", "dias"].forEach(function (k) { if (!x[k] || typeof x[k] !== "object") x[k] = {}; }); return x;
}
function arrancar() { vestir(true); if (!E.lugar) { E.lugar = 1; ir("viaje"); E.lugar = null; bienvenida(); } else ir("viaje"); }
Puente.alCambiarVoces(function (v) { vocesDe = v; });
Puente.pedir("cargar").then(function (r) {
  vocesDe = r.voces || []; var d = null; try { d = r.datos ? JSON.parse(r.datos) : null; } catch (x) { d = null; }
  E = valido(d) ? completo(d) : nuevo(); arrancar();
}).catch(function (x) { document.body.replaceChildren(h("div", { c: "fin" }, h("h1", null, "No pude abrir tus datos"), h("p", null, x.message))); });
