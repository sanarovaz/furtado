// El viaje: el mapa que se pinta, el tramo de cada lección y las ciudades. Las imágenes salen de dibujos/dibujar.py.
var Viaje = (function () {
  /** De noche se usa el otro juego de dibujos. */
  function oscuro() { return document.body.classList.contains("noc"); }
  function cielo(P) { return oscuro() ? P.cieloN : P.cielo; }
  function foto(n, c, st) { var i = h("img", { src: "mundo/" + (oscuro() ? "noche/" : "") + n + ".webp", c: c, style: st, alt: "", draggable: "false" }); return i; }
  var HAY = LUGARES.length;
  /** Terminada la última unidad, el bondinho se queda en su ciudad. */
  function ciudadDe(n) { return Math.min(HAY, Math.max(1, n)); }
  /** La ã viaja con lo que se trajo de la última ciudad. */
  function ropa(n) { return n > 1 ? Math.min(HAY, n - 1) : 0; }
  function ue(c, mal, alto) { return foto("u" + c + (mal ? "x" : ""), "ue", alto ? "height:" + alto + "px" : null); }
  function tren(c) { var u = ue(c), m = ue(c, true); m.classList.add("mal"); return h("div", { c: "tren" }, h("div", { c: "ues" }, u, m), foto("tren", "loc")); }

  /** El paisaje de arriba en la lección: se pinta hasta donde llega el tren. */
  function tira(n) {
    var c = ciudadDe(n), t = tren(ropa(n)), pint = foto("t" + c, "pin"), el = h("div", { c: "tira", role: "progressbar", "aria-label": "Avance de la lección" }, h("div", { c: "placa" }, foto("t" + c + "b"), pint, t)), idas = 0;
    function avanzar(a) {
      var x = 600 + 1000 * Math.min(1, a); el.setAttribute("aria-valuenow", Math.round(a * 100)); pint.style.clipPath = "inset(0 " + (100 - x / 20) + "% 0 0)"; t.style.left = "calc(var(--u) * " + (x - 274.7) + ")";
      if (idas++) { t.classList.add("anda"); clearTimeout(t.quieto); t.quieto = setTimeout(function () { t.classList.remove("anda"); }, 900); }
    }
    function animo(ok, salta) { el.classList.toggle("mal", !ok); if (salta) { t.classList.remove("salta"); void t.offsetWidth; t.classList.add("salta"); } }
    return { el: el, avanzar: avanzar, animo: animo };
  }

  var CARTEL = { 1: [-46, 10], 2: [-66, 8], 3: [-52, -30], 4: [30, 16], 5: [56, 8], 6: [-12, 18] };
  /** op: lugar, avance (de 0 a 1 en la unidad actual), olvido(n) de 0 a 1, nueva (ciudad recién pintada), elegida, alElegir. */
  function mapa(op) {
    var act = op.lugar, c = ciudadDe(act), fin = act > HAY, el = h("div", { c: "mapa" }, foto("mapa"));
    // Los parches van de Salvador para atrás: cada uno supone en blanco a los que siguen.
    var PA = oscuro() ? POS.parchesN : POS.parches; PA.map(function (p, i) { return i; }).reverse().forEach(function (i) {
      var p = PA[i], n = i + 1, falta = !fin && n >= act, o = n === op.nueva ? 1 : falta ? 1 : Math.min(0.72, op.olvido(n));
      if (!o) return; var im = foto("m" + n, "par", "left:" + p[0] + "%;top:" + p[1] + "%;width:" + p[2] + "%;opacity:" + o); el.append(im);
      if (n === op.nueva) setTimeout(function () { im.style.opacity = 0; }, 350);
    });
    POS.est.forEach(function (e, i) {
      var n = i + 1, ya = fin || n < act, k = CARTEL[n] || [0, 16], cl = "est" + (n === c && !fin ? " va" : ya ? " ya" : "") + (n === op.elegida ? " sel" : "");
      el.append(h("button", { c: cl, style: "left:" + e[0] + "%;top:" + e[1] + "%", "aria-label": LUGARES[i].n, on: function () { op.alElegir(n); } }, h("span", { style: "transform:translate(calc(-50% + " + k[0] + "px)," + k[1] + "px)" }, LUGARES[i].n)));
      var m = POS.mon[i]; el.append(h("button", { c: "zona", tabindex: "-1", "aria-hidden": "true", style: "left:" + m[0] + "%;top:" + m[1] + "%", on: function () { op.alElegir(n); } }));
    });
    var p = c === 1 ? POS.est[0] : POS.tramos[c - 2][Math.round((fin ? 1 : op.avance) * (POS.tramos[c - 2].length - 1))], t = tren(ropa(act)); t.style.left = p[0] + "%"; t.style.top = p[1] + "%"; el.append(t);
    // Los nombres que quedarían debajo del tren no se muestran.
    requestAnimationFrame(function () { var a = t.getBoundingClientRect(); el.querySelectorAll(".est.ya:not(.sel) span").forEach(function (s) { var b = s.getBoundingClientRect(); if (b.right > a.left && b.left < a.right && b.bottom > a.top - a.height * 0.5 && b.top < a.bottom) s.classList.add("tapa"); }); });
    return el;
  }

  /** La ciudad en grande. Si recién llegás, se pinta delante tuyo. */
  function ciudad(n, op) {
    op = op || {}; var c = ciudadDe(n), L = LUGARES[c - 1], P = POS.ciudades[c - 1], pint = foto("c" + c, "pin"), esc = h("div", { c: "esc" }, foto("c" + c + "b"), pint), nota = h("p", { c: "g" }, op.llega ? op.llega : "Tocá las cosas para escuchar cómo se dicen.");
    P.l.forEach(function (l, i) {
      var es = L.c[i][1], b = h("button", { c: "gl", style: "left:" + l[1] + "%;top:" + l[2] + "%;transition-delay:" + (op.llega ? 1.5 + i * 0.12 : 0) + "s", on: function () { decir(l[0]); b.classList.add("visto"); b.blur(); } }, h("b", null, articulo(l[0]), h("kbd", null, i + 1)), h("small", null, es)); esc.append(b);
    });
    var el = h("div", { c: "ciu" + (P.txt === "#FFFFFF" || oscuro() ? " noche" : ""), style: "background:" + cielo(P) }, esc,
      h("div", { c: "ciut" }, h("small", null, op.llega ? "Llegaste a" : "Estás en"), h("h1", { c: ancho(L.n) }, L.n), h("button", { c: "sal", on: function () { decir(L.s[0]); } }, ic("voz"), h("span", null, h("b", null, L.s[0]), h("small", null, L.s[1]))), nota),
      h("div", { c: "dato" }, h("p", { c: "sel" }, L.d), h("button", { on: function () { decir(L.de[0]); } }, ic("voz"), h("span", null, h("b", null, articulo(L.de[0])), h("small", null, L.de[1])))),
      h("div", { c: "ciub" }, op.botones));
    if (op.llega && !matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("llega"); pint.style.clipPath = "circle(0% at " + P.ojo[0] + "% " + P.ojo[1] + "%)"; setTimeout(function () { el.classList.remove("llega"); pint.style.clipPath = "circle(130% at " + P.ojo[0] + "% " + P.ojo[1] + "%)"; }, 450); }
    return el;
  }
  /** Los nombres largos van con letra más chica. */
  function ancho(t) { var m = Math.max.apply(null, t.split(" ").map(function (w) { return w.length; })); return m > 9 ? "xla" : t.length > 9 ? "lar" : t.length > 6 ? "med" : ""; }
  return { ancho: ancho, tira: tira, mapa: mapa, ciudad: ciudad, ue: ue, ropa: ropa, ciudadDe: ciudadDe, foto: foto, oscuro: oscuro, cielo: cielo };
})();
