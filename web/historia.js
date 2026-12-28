// La pantalla de lectura: el capítulo de cada ciudad, renglón por renglón, con audio. Cualquier palabra se puede tocar.
var Historia = (function () {
  /** La palabra tal como la enseña el curso, si está; si no, la del relato. */
  function ficha(k, g) { for (var i = 0; i < CURSO.length; i++) { var w = CURSO[i].w.concat(CURSO[i].x ? [CURSO[i].x.w] : [], VOCAB[i]).filter(function (x) { return x[0] === k; })[0]; if (w) return { es: w[1], u: i + 1 }; } return { es: g[2] || g[0], u: 0 }; }
  /** op.alSalir: qué hacer al cerrar o al terminar. */
  function abrir(n, op) {
    op = op || {}; var c = Viaje.ciudadDe(n), H = HISTORIAS[c - 1], P = POS.ciudades[c - 1], k = -1, voz = elenco(H.l.map(function (l) { return l[0]; })), hojas = [], sel = null, viva = true;
    var medio = h("div", { c: "hl" }), dice = h("div", { c: "gls", role: "status" }), av = h("i"), bt = h("button", { c: "bt", on: sigue }), tr = h("button", { c: "lk", on: traduce }, "Traducir", tk("T"));
    lec.className = "hist"; lec.hidden = false;
    llenar(lec, h("div", { c: "hi" + (P.txt === "#FFFFFF" || Viaje.oscuro() ? " noche" : ""), style: "background:" + Viaje.cielo(P) }, h("small", null, "Capítulo " + c + ", en " + LUGARES[c - 1].n), h("h1", { c: H.t.split(" ").some(function (w) { return w.length > 11; }) ? "lar" : "" }, H.t), h("p", null, H.te), Viaje.foto("c" + c, "hc")), h("button", { c: "salir", "aria-label": "Salir", on: salir }, ic("x")),
      h("div", { c: "ht" }, h("div", { c: "hb" }, av), medio, h("div", { c: "lb" }, h("div", null, dice, h("div", { c: "der" }, tr, bt)))));
    teclas = { Enter: sigue, Escape: salir, t: traduce, s: function () { if (sel) suma(sel); }, ArrowUp: function () { repite(); }, ArrowDown: function () { repite(true); }, ArrowRight: function () { mueve(1); }, ArrowLeft: function () { mueve(-1); } };
    llenar(dice, h("span", { c: "pis" }, "Tocá una palabra para ver qué quiere decir", tactil ? null : [", o usá ", tk("←"), tk("→")])); sigue();
    function cierra() { viva = false; callar(); teclas = {}; lec.hidden = true; llenar(lec); }
    function salir() { cierra(); (op.alSalir || volver)(); }
    function repite(lento) { decir(H.l[k][1], lento, voz[H.l[k][0]]); }
    function sigue() {
      if (k === H.l.length - 1) return preguntas(); k++; var l = H.l[k], ps = [], de = h("p", { c: "sel" }), es = h("small", { hidden: true }, l[2]);
      l[1].split(LETRAS).forEach(function (t, i) { if (i % 2) { var s = h("span", { c: "pa", on: function () { elige(s, true); } }, t); s.ini = i === 1; ps.push(s); de.append(s); } else de.append(t); });
      var hj = { es: es, ps: ps, el: h("div", { c: "rl" + (l[0] === "Narrador" ? " nar" : l[0] === "Ã" ? " yo" : "") }, l[0] === "Narrador" ? null : h("b", null, l[0]), de, es) }; hojas.push(hj); medio.append(hj.el); hj.el.scrollIntoView({ block: "end", behavior: "smooth" });
      av.style.width = (k + 1) / H.l.length * 100 + "%"; llenar(bt, k === H.l.length - 1 ? "Ver si entendí" : "Seguir", tk("⏎")); if (sel) { sel.classList.remove("on"); sel = null; llenar(dice); } repite();
    }
    function traduce() { var x = hojas[k].es; x.hidden = !x.hidden; hojas[k].el.scrollIntoView({ block: "end" }); }
    function mueve(d) { var ps = hojas[k].ps, i = ps.indexOf(sel); elige(ps[i < 0 ? d > 0 ? 0 : ps.length - 1 : Math.max(0, Math.min(ps.length - 1, i + d))], false); }
    function elige(s, toco) {
      if (sel) sel.classList.remove("on"); sel = s; s.classList.add("on"); var w = s.textContent, g = glosa(w, s.ini); if (toco && g && g[1] && !E.mem[g[1]]) return suma(s); pinta(w, g); if (toco) decir(w);
    }
    function pinta(w, g) {
      var ya = g && g[1] && E.mem[g[1]];
      llenar(dice, h("b", null, w), g ? h("span", null, g[0], g[1] && g[1].toLowerCase() !== w.toLowerCase() ? h("small", null, articulo(g[1])) : null) : h("span", null, "Es un nombre"), ya ? h("span", { c: "pis" }, "En tu repaso") : g && g[1] ? h("button", { c: "lk", on: function () { suma(sel); } }, "Sumar al repaso", tk("S")) : null);
    }
    function suma(s) {
      var w = s.textContent, g = glosa(w, s.ini); if (!g || !g[1]) return; var nueva = !E.mem[g[1]];
      if (nueva) { var f = ficha(g[1], g), y = Date.now(); E.mem[g[1]] = { de: g[1], es: f.es, u: f.u || c, p: 1, creado: y, s: 0.4, d: 6, visto: y, vence: y, n: 0 }; guardar(); } pinta(w, g); decir(w);
      if (nueva) dice.append(h("button", { c: "lk", on: function () { delete E.mem[g[1]]; guardar(); pinta(w, g); } }, "Quitar"));
    }
    function preguntas() {
      cierra(); var cortas = Ejercicios.mezclar(H.l.filter(function (l) { var p = l[1].split(" ").length; return p > 3 && p < 9; })).slice(0, 2), ej = H.q.map(Ejercicios.pregunta);
      if (E.ajustes.escuchar && cortas[0]) ej.push(Object.assign(Ejercicios.dictado([cortas[0][1], cortas[0][2]]), { sola: true })); if (E.ajustes.hablar && cortas[1]) ej.push(Object.assign(Ejercicios.hablar([cortas[1][1], cortas[1][2]]), { sola: true }));
      correrLeccion({ ejercicios: ej, n: n, alSalir: op.alSalir || volver, alFinal: function (r) {
        var ya = E.historias[c]; E.historias[c] = 1; var s = sumarDia(); guardar(); fin(r, s, 0, { t: ya ? "Capítulo releído" : "Capítulo " + c + " terminado", p: ["La ã se lleva ", h("b", null, H.ue[0]), ", " + H.ue[1] + "."], cerrar: op.alSalir });
      } });
    }
  }
  return { abrir: abrir };
})();

/** La lista de capítulos y las palabras que la ã fue juntando. */
function vHistorias() {
  var lei = HISTORIAS.filter(function (x, i) { return E.historias[i + 1]; });
  return h("div", { c: "ancho" }, h("h1", null, "Historias"), h("p", null, "La ã busca su palabra por todo Brasil. En cada ciudad hay un capítulo, escrito con lo que ya viste."),
    lei.length ? h("div", { c: "ues2", "aria-label": "Palabras de la ã" }, lei.map(function (x) { return h("button", { on: function () { decir(x.ue[0]); }, title: x.ue[1] }, x.ue[0]); })) : null,
    h("div", { c: "lista" }, HISTORIAS.map(function (x, i) { var n = i + 1, abre = completa(n); return h("button", { c: "uni" + (abre ? "" : " no"), disabled: !abre, on: function () { Historia.abrir(n); } }, h("b", null, n), h("span", null, h("b", null, x.t), h("small", null, abre ? x.te + ", en " + LUGARES[i].n : "Cuando llegues a " + LUGARES[i].n)), E.historias[n] ? h("span", { c: "ley" }, ic("ok")) : null); })));
}
