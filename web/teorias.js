// La pantalla de teoría: un punto por vez, con sus ejemplos y una pregunta para probar si se entendió.
function teoDe(n) { return TEORIA[n - 1] || null; }
var Teoria = (function () {
  /** op: punto, fin (qué hacer al terminar; si falta, sólo se cierra), boton. */
  function abrir(n, op) {
    op = op || {}; var T = teoDe(n), k = op.punto || 0, antes = teclas, foc = document.activeElement, L = LUGARES[Viaje.ciudadDe(n) - 1]; if (!T || !teo.hidden) return; callar(); if (foc && foc.blur) foc.blur();
    function cerrar(sigue) { callar(); teo.hidden = true; llenar(teo); teclas = antes; if (sigue && op.fin) op.fin(); else if (foc && foc.isConnected && /^(INPUT|TEXTAREA)$/.test(foc.tagName)) foc.focus(); }
    function va(i) { if (i < 0) return; if (i >= T.p.length) return cerrar(true); k = i; pintar(); }
    function pintar() {
      var p = T.p[k], prox = 0, largo = p.tab && p.tab.length > 5, ult = k === T.p.length - 1; callar();
      teclas = { Escape: function () { cerrar(false); }, Enter: baja, ArrowRight: function () { if (!ult) va(k + 1); }, ArrowLeft: function () { va(k - 1); } };
      // Si queda algo abajo sin ver, Enter primero baja.
      function baja() { var m = teo.querySelector(".tm"); if (m.scrollHeight - m.clientHeight - m.scrollTop > 30) m.scrollTop = m.scrollHeight; else va(k + 1); }
      var ejs = p.ej.map(function (e) { var b = h("button", { c: "ejm", tabindex: "-1", on: function () { decir(e[0]); } }, ic("voz"), h("span", null, h("b", null, e[0]), h("small", null, e[1]))); return b; });
      if (ejs.length) { teclas.ArrowUp = function () { ejs.forEach(function (b, i) { b.classList.toggle("on", i === prox); }); decir(p.ej[prox][0]); prox = (prox + 1) % ejs.length; }; teclas.ArrowDown = function () { decir(p.ej[(prox + ejs.length - 1) % ejs.length][0], true); }; }
      llenar(teo, h("div", { c: "lt" }, h("button", { c: "salir", "aria-label": "Cerrar", on: function () { cerrar(false); } }, ic("x")), h("h2", null, "Teoría: " + minus(unidad(n).t)), Viaje.ue(Viaje.ciudadDe(n), false, 92)),
        h("div", { c: "tm" }, h("article", null, h("h1", null, p.t), h("div", { c: "dos" }, h("div", null, p.x.map(function (x) { return h("p", { c: "sel" }, rico(x)); }), p.ojo ? h("p", { c: "ojo sel" }, rico(p.ojo)) : null, largo ? oir() : null),
          h("div", null, p.tab ? tabla(p.tab) : null, largo ? null : oir())), p.q ? pregunta(p.q) : null)),
        h("div", { c: "lb" }, h("div", null, h("div", { c: "pts" }, T.p.map(function (x, i) { return h("button", { "aria-label": x.t, title: x.t, tabindex: "-1", "aria-current": i === k ? "step" : null, on: function () { va(i); } }); })), h("span", { c: "pis" }, tk("←"), tk("→"), " pasar ", ejs.length ? [tk("↑"), " escuchar"] : null), h("div", { c: "der" }, h("button", { c: "bt", on: baja }, ult ? op.boton || "Listo" : "Seguir", tk("⏎"))))));
      teo.querySelector(".tm").scrollTop = 0;
      function oir() { return ejs.length ? h("div", { c: "ejs" }, ejs) : null; }
    }
    function tabla(f) { var c = f[0].some(Boolean); return h("table", null, c ? h("thead", null, h("tr", null, f[0].map(function (x) { return h("th", null, rico(x)); }))) : null, h("tbody", null, f.slice(1).map(function (r) { return h("tr", null, r.map(function (x) { return h("td", null, rico(x)); })); }))); }
    function pregunta(q) {
      var p = q[0].split("___"), u = h("u", null, "\u00a0"), av = h("p", { c: "sel" }), ops = Ejercicios.mezclar(q[2].split("|").concat(q[1])), hecho = false;
      var bs = ops.map(function (o, i) { teclas[i + 1] = toca; function toca() { if (hecho) return; hecho = true; u.textContent = q[1]; var ok = o === q[1]; bs.forEach(function (b, j) { b.disabled = true; if (ops[j] === q[1]) b.classList.add("bien"); else if (j === i) b.classList.add("mal"); }); llenar(av, h("b", null, ok ? "Eso. " : "No. "), q[4]); sonido(ok ? "bien" : "mal"); if (/[a-zà-ÿ]{3}/.test(q[0])) decir(q[0].replace("___", q[1])); av.scrollIntoView({ block: "nearest" }); } return h("button", { c: "op", tabindex: "-1", on: toca }, h("kbd", null, i + 1), o); });
      return h("div", { c: "prb" }, h("h3", null, "Probá: " + q[3]), h("div", { c: "prf" }, h("p", null, p[0], u, p[1]), h("div", { c: "ops fil" }, bs)), av);
    }
    teo.hidden = false; pintar();
  }
  return { abrir: abrir };
})();
