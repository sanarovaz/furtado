// Las pruebas de avance: leer, escuchar, escribir y hablar, sin ayudas y con nota.
var PARTES = [["leer", "Leer"], ["oir", "Escuchar"], ["escribir", "Escribir"], ["hablar", "Hablar"]];
var MEJORA = { leer: "Para mejorar leer, volvé a las historias.", oir: "Para mejorar escuchar, usá «Escuchar» en Practicar.", escribir: "Para mejorar escribir, repetí la última lección de cada unidad.", hablar: "Para mejorar hablar, usá «Hablar» en Practicar, o Conversar." };
/** Puntos sumados y puntos posibles, contando sólo las partes corregidas. */
function notaDe(r) { var v = PARTES.map(function (p) { return r[p[0]]; }).filter(function (x) { return x != null; }); return { n: v.reduce(function (a, b) { return a + b; }, 0), de: v.length * 25 }; }
function notaTxt(r) { var t = notaDe(r); return t.de ? t.n + " de " + t.de : "Sin nota todavía"; }
function ultimaPrueba(k) { var v = E.pruebas.filter(function (r) { return r.k === k; }); return v[v.length - 1]; }
/** La primera prueba que ya corresponde y todavía no se hizo. */
function pruebaLista() { for (var k = PRUEBAS.length - 1; k >= 0; k--) if (completa(PRUEBAS[k].n) && !ultimaPrueba(k)) return k; return -1; }

function hacerPrueba(k) {
  var P = PRUEBAS[k], r = { k: k, fecha: dia(), leer: null, oir: null, escribir: null, hablar: null, notas: {}, txt: {} }, viva = true, est = "quieto";
  var tit = h("h2"), med = h("div", { c: "pb" }), pie = h("div", { c: "lb" }), partes = PARTES.filter(function (p) { return (p[0] !== "oir" || E.ajustes.escuchar) && (p[0] !== "hablar" || E.ajustes.hablar); }), pts = partes.map(function () { return h("i"); });
  lec.className = "prueba"; lec.hidden = false; llenar(lec, h("div", { c: "lt" }, h("button", { c: "salir", "aria-label": "Salir", on: salir }, ic("x")), tit, h("div", { c: "par", "aria-hidden": "true" }, pts), Viaje.ue(Viaje.ropa(E.lugar || 1), false, 92)), med, pie);
  function cierra() { viva = false; callar(); Puente.pedir("cancelar").catch(function () {}); teclas = {}; lec.hidden = true; llenar(lec); }
  function salir() { ventana([h("h2", null, "¿Dejás la prueba?"), h("p", { c: "g" }, "Lo que hiciste hasta acá se pierde.")], [["Seguir con la prueba", null], ["Dejarla", function () { cierra(); volver(); }, "sec"]]); }
  function abajo(izq, x, fn, no, t) { var b = h("button", { c: "bt", disabled: no, on: fn }, x, tk(t || "⏎")); llenar(pie, h("div", null, izq, h("div", { c: "der" }, b))); return b; }
  teclas = { Escape: salir, Enter: function () { parte(0); } }; tit.textContent = P.t;
  llenar(med, h("div", { c: "pint" }, h("h1", null, P.t), h("p", null, "Mide " + P.nivel + ": " + partes.map(function (p) { return p[1].toLowerCase(); }).join(", ").replace(/, ([^,]*)$/, " y $1") + "."), h("p", null, "Son unos 25 minutos, sin traducciones ni pistas. Cada parte vale lo mismo y se aprueba con 60 de 100. Leer y escuchar se corrigen solas; escribir y hablar los puntuás vos, con una guía y un modelo al lado.")));
  abajo(null, "Empezar", function () { parte(0); });

  function parte(i) {
    if (i >= partes.length) return corregir(); var p = partes[i][0]; pts.forEach(function (x, j) { x.className = j < i ? "ya" : j === i ? "va" : ""; }); tit.textContent = partes[i][1]; function sig() { parte(i + 1); }
    if (p === "leer" || p === "oir") { var ok = 0, tot = 0; (function bloque(j) { if (j >= P[p].length) { r[p] = Math.round(ok / tot * 25); return sig(); } preguntas(P[p][j], function (a, t) { ok += a; tot += t; bloque(j + 1); }); })(0); }
    else if (p === "escribir") redactar(sig); else hablar(0, sig);
  }
  /** Un texto o un audio, con sus preguntas al lado. */
  function preguntas(b, listo) {
    callar(); var act = 0, resp = b.q.map(function () { return null; }), ops = b.q.map(function (q) { return q[1] === RR || q[1] === RF ? [RR, RF] : Ejercicios.mezclar(q[2].split("|").concat(q[1])); }), veces = 0, sonando = false;
    var qs = b.q.map(function (q, i) { return h("div", { c: "pq", on: function () { act = i; pinta(); } }, h("p", { c: "sel" }, q[0]), h("div", { c: "po" }, ops[i].map(function (o, j) { return h("button", { tabindex: "-1", on: function (ev) { ev.stopPropagation(); act = i; elige(j); } }, h("kbd", null, j + 1), o); }))); });
    var play = b.l ? h("button", { c: "bt", on: suena }) : null, izq = b.l ? h("div", { c: "tx au" }, h("small", null, b.tipo), play, h("p", { c: "g" }, "Leé las preguntas antes de escuchar. Se puede oír dos veces.")) : h("div", { c: "tx sel" }, h("small", null, b.tipo), h("p", null, b.x));
    llenar(med, izq, h("div", { c: "pqs" }, qs)); med.scrollTop = 0; var bot = abajo(tactil ? null : h("span", { c: "pis" }, tk("1"), tk("2"), " responden, ", tk("↑"), tk("↓"), " cambian de pregunta"), "Seguir", pasa, true);
    teclas = { Escape: salir, Enter: pasa, ArrowUp: function () { act = Math.max(0, act - 1); pinta(); }, ArrowDown: function () { act = Math.min(qs.length - 1, act + 1); pinta(); } }; [1, 2, 3].forEach(function (d) { teclas[d] = function () { elige(d - 1); }; }); if (b.l) teclas[" "] = suena; pinta(); voz();
    function voz() { if (play) { play.disabled = sonando || veces > 1; llenar(play, ic("voz"), sonando ? "Escuchando…" : veces > 1 ? "Ya lo oíste dos veces" : veces ? "Escuchar otra vez" : "Escuchar", sonando || veces > 1 ? null : tk("Espacio")); } }
    function suena() { if (sonando || veces > 1 || !viva) return; sonando = true; veces++; voz(); var m = elenco(b.l.map(function (l) { return l[0]; })), i = 0; (function otro() { if (!viva || !play.isConnected) return; if (i >= b.l.length) { sonando = false; return voz(); } var l = b.l[i++]; decir(l[1], false, m[l[0]]).then(function () { setTimeout(otro, 250); }); })(); }
    function elige(j) { if (!ops[act][j]) return; resp[act] = ops[act][j]; if (act < qs.length - 1 && resp[act + 1] == null) act++; pinta(); }
    function pinta() { qs.forEach(function (q, i) { q.classList.toggle("act", i === act); [].forEach.call(q.querySelectorAll("button"), function (x, j) { x.classList.toggle("on", resp[i] === ops[i][j]); }); }); qs[act].scrollIntoView({ block: "nearest" }); bot.disabled = resp.some(function (x) { return x == null; }); }
    function pasa() { if (bot.disabled) return; listo(b.q.filter(function (q, i) { return resp[i] === q[1]; }).length, b.q.length); }
  }
  function redactar(sig) {
    callar(); var W = P.escribir, t = h("textarea", { c: "cam esc", "aria-label": "Tu mensaje en portugués", placeholder: "En portugués", autocomplete: "off", autocorrect: "off", autocapitalize: "off", spellcheck: "false" }), n = h("span", { c: "pis" });
    llenar(med, h("div", { c: "tx" }, h("small", null, "Un mensaje"), h("p", null, h("b", null, W.c)), h("ol", null, W.p.map(function (x) { return h("li", null, x); }))), h("div", { c: "pqs" }, t)); var bot = abajo(n, "Entregar", va, true, CMD); teclas = { Escape: salir, saltar: va }; cuenta(); t.addEventListener("input", cuenta); setTimeout(function () { t.focus(); }, 60);
    function cuenta() { var c = N.palabras(t.value).length; n.textContent = c + " palabras, de unas " + W.min; bot.disabled = c < 5; }
    function va() { if (bot.disabled) return; r.txt.escribir = t.value.trim(); sig(); }
  }
  function hablar(i, sig) {
    callar(); if (i === 0) r.txt.hablar = []; if (i >= P.hablar.length) return sig(); var q = P.hablar[i], dijo = ""; est = "quieto";
    var mic = h("button", { c: "bt mic", on: toca }), sale = h("p", { c: "dij sel", role: "status" }); llenar(med, h("div", { c: "pint" }, h("small", null, "Pregunta " + (i + 1) + " de " + P.hablar.length), h("p", { c: "cons" }, q[0]), h("p", { c: "g" }, q[1] + ". Con dos o tres oraciones alcanza."), mic, sale));
    var bot = abajo(h("button", { c: "lk", on: pasa }, "No puedo hablar ahora", tk(CMD)), "Seguir", va, true); teclas = { Escape: salir, " ": toca, Enter: va, saltar: pasa, ArrowUp: function () { decir(q[0]); }, ArrowDown: function () { decir(q[0], true); } }; pinta(); decir(q[0]);
    function pinta() { mic.className = "bt mic" + (est === "graba" ? " gr" : ""); mic.disabled = est === "lee"; llenar(mic, est === "lee" ? "Escuchándote…" : [ic("mic"), est === "graba" ? "Terminé" : dijo ? "Grabar de nuevo" : "Hablar", tk("Espacio")]); bot.disabled = !dijo || est !== "quieto"; }
    function falla(x) { if (!viva) return; est = "quieto"; pinta(); sale.textContent = x.message; }
    function toca() { if (est === "quieto") { callar(); est = "graba"; pinta(); Puente.pedir("grabar", { larga: true, alFinal: function () { if (est === "graba") toca(); } }).catch(falla); } else if (est === "graba") { est = "lee"; pinta(); Puente.pedir("parar").then(function (x) { if (!viva) return; est = "quieto"; dijo = x && x.texto || ""; sale.textContent = dijo ? "Se entendió: " + dijo : "No te escuché. Probá otra vez."; pinta(); }, falla); } }
    function va() { if (bot.disabled) return; r.txt.hablar.push([q[0], dijo]); hablar(i + 1, sig); }
    function pasa() { Puente.pedir("cancelar").catch(function () {}); r.txt.hablar = null; sig(); }
  }
  function corregir() { pts.forEach(function (x) { x.className = "ya"; }); E.pruebas.push(r); cierra(); var s = sumarDia(); guardar(); calificar(r, s); }
}
/** Lo escrito y lo hablado se puntúan acá, de a una cosa por vez: cinco preguntas concretas miden mejor que una nota a ojo. */
var GUIA = {
  escribir: ["Respondí a los tres puntos", "Se entiende sin volver a leerlo", "Los verbos van con su persona: eu fui, você foi", "Las preposiciones van pegadas: no, na, do, ao", "Usé al menos una frase en pasado o en futuro"],
  hablar: ["Contesté las tres preguntas", "Hablé sin pasarme al castellano", "Los verbos van con su persona: eu acordo, a gente acorda", "Se entendió casi todo lo que dije", "Llegué a decir dos o más frases por respuesta"]
};
function calificar(r, s) {
  var P = PRUEBAS[r.k], faltan = ["escribir", "hablar"].filter(function (p) { return r[p] == null && r.txt[p] && r.txt[p].length; }); if (!faltan.length) return resultado(r, s);
  var p = faltan[0], si = [false, false, false, false, false], es = p === "escribir", bot = h("button", { c: "bt", on: listo }), bs = GUIA[p].map(function (t, i) { return h("button", { "aria-pressed": "false", on: function () { marca(i); } }, h("i"), h("span", null, t), tk(i + 1)); });
  function marca(i) { si[i] = !si[i]; bs[i].setAttribute("aria-pressed", String(si[i])); pinta(); }
  function pinta() { llenar(bot, "Poner " + si.filter(Boolean).length * 5 + " de 25", tk("⏎")); }
  function listo() { r[p] = si.filter(Boolean).length * 5; guardar(); calificar(r, s); }
  function claude() { Claude.abrir(es ? Claude.corregir(P.escribir.c + " " + P.escribir.p.join("; ") + ".", r.txt.escribir) : Claude.corregirHabla(r.txt.hablar)); }
  function salir() { teclas = {}; lec.hidden = true; llenar(lec); if (s && s.nueva) festejo(s); else volver(); }
  lec.className = "prueba"; lec.hidden = false; teclas = { Enter: listo, Escape: salir, c: claude }; bs.forEach(function (b, i) { teclas[i + 1] = function () { marca(i); }; }); pinta();
  llenar(lec, h("div", { c: "lt" }, h("button", { c: "salir", "aria-label": "Dejar para después", on: salir }, ic("x")), h("h2", null, es ? "Corregí lo que escribiste" : "Corregí lo que dijiste"), Viaje.ue(Viaje.ropa(E.lugar || 1), false, 92)),
    h("div", { c: "pb" }, h("div", { c: "tx sel" }, es ? [h("small", null, "Lo tuyo"), h("p", null, r.txt.escribir), h("small", { c: "mod" }, "Un modelo, entre muchos posibles"), h("p", { lang: "pt-BR" }, P.escribir.m)] : r.txt.hablar.map(function (x, i) { return [h("small", { c: i ? "mod" : "" }, x[0]), h("p", null, x[1]), h("p", { c: "g" }, "Un modelo: ", P.hablar[i][2])]; })),
      h("div", { c: "pqs" }, h("p", null, "Marcá sólo lo que sea cierto. Cada una vale 5 puntos."), h("div", { c: "gui" }, bs), h("button", { c: "lk", on: claude }, "Pedirle la corrección a Claude", tk("C")))),
    h("div", { c: "lb" }, h("div", null, h("div", { c: "der" }, bot))));
}
function resultado(r, s) {
  var t = notaDe(r), P = PRUEBAS[r.k], v = PARTES.filter(function (p) { return r[p[0]] != null; }).sort(function (a, b) { return r[a[0]] - r[b[0]]; }), falta = ["escribir", "hablar"].some(function (p) { return r[p] == null && r.txt[p] && r.txt[p].length; });
  function cerrar() { callar(); teclas = {}; lec.hidden = true; llenar(lec); if (s && s.nueva) festejo(s); else volver(); }
  lec.className = "final nota"; lec.hidden = false; llenar(lec, h("div", { c: "fin" }, h("h1", null, notaTxt(r)), h("p", null, P.t + (!t.de ? "" : falta || v.length < 4 ? ", con " + v.length + (v.length === 1 ? " parte corregida" : " partes corregidas") : t.n >= 60 ? ", aprobada" : ", todavía no") + "."),
    h("div", { c: "bar" }, PARTES.map(function (p) { var x = r[p[0]]; return h("div", null, h("span", null, p[1]), h("i", null, h("i", { style: "width:" + (x || 0) * 4 + "%" })), h("b", null, x == null ? "sin nota" : x + " de 25"), (r.notas[p[0]] || []).map(function (n) { return h("small", { c: "sel" }, n); })); })),
    v.length && r[v[0][0]] < 20 ? h("p", { c: "g" }, MEJORA[v[0][0]]) : null, h("div", { c: "bts" }, h("button", { c: "bt", on: cerrar }, "Seguir", tk("⏎")), falta ? h("button", { c: "lk", on: function () { calificar(r, s); } }, "Corregir lo que falta", tk("C")) : null)));
  teclas = { Enter: cerrar, Escape: cerrar }; if (falta) teclas.c = function () { calificar(r, s); }; if (t.de === 100 && t.n >= 60) { papelitos(); sonido("fin"); }
}
function empezarPrueba(k) { hacerPrueba(k); }

// ---------- Avance ----------
/** Cuántas palabras recordarías hoy, según la memoria de cada una. */
function sabidas() { var y = Date.now(); return Math.round(recuerdos(function (m) { return m.p && m.s; }).reduce(function (a, m) { return a + N.recuerdo(Math.max(0, y - m.visto) / N.DIA, m.s); }, 0)); }
function vAvance() {
  var n = sabidas(), todas = CURSO.reduce(function (a, u, i) { return a + Ejercicios.todas(u, i + 1).length; }, 0), pct = Math.min(100, n / todas * 100), lk = pruebaLista(), hs = Object.keys(HABS).filter(function (k) { return aciertos(k) !== null; }), fl = floja();
  return h("div", { c: "ancho" }, h("h1", null, "Avance"), h("div", { c: "med" }, h("p", null, h("b", null, n), n === 1 ? " palabra que recordarías hoy" : " palabras que recordarías hoy"), h("div", { c: "esc2" }, h("i", { style: "width:" + pct + "%" }), h("span", { style: "left:50%" }, "la mitad"), h("span", { style: "left:100%" }, "las " + todas + " de la beta")), h("small", null, "Se calcula con lo que acertaste y hace cuánto."), hs.length ? h("small", { style: "display:block;margin-top:10px" }, "Aciertos en lo último: " + hs.map(function (k) { return HABS[k].toLowerCase() + " " + aciertos(k) + "%"; }).join(", ") + "." + (fl ? " Las lecciones te dan más de lo que está flojo: " + HABS[fl].toLowerCase() + "." : "")) : null),
    h("h2", null, "Pruebas"), h("div", { c: "lista" }, PRUEBAS.map(function (P, k) { var r = ultimaPrueba(k), abre = completa(P.n); return h("div", { c: "aj" }, h("div", null, h("b", null, P.t), h("small", null, "Mide " + P.nivel + ". " + (r ? notaTxt(r) + ", el " + r.fecha.split("-").reverse().slice(0, 2).map(Number).join("/") : abre ? "La podés hacer ahora" : "Para cuando pases por " + LUGARES[P.n - 1].n))),
      h("div", { c: "der" }, r ? h("button", { c: "lk", on: function () { resultado(r); } }, "Ver") : null, h("button", { c: "bt" + (k === lk ? "" : " sec"), on: function () { empezarPrueba(k); } }, r ? "Repetir" : "Hacerla"))); })), vPalabras());
}
