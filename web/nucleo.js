// Lógica sin interfaz: memoria, corrección, fluidez y reparto del tiempo. Se prueba aparte.
(function (root) {
  "use strict";
  var DIA = 86400000;

  // ---------- Memoria: FSRS-5 ----------
  var W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
  var DECAY = -0.5, FACTOR = 19 / 81;
  function lim(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function recuerdo(dias, s) { return Math.pow(1 + FACTOR * dias / s, DECAY); }
  function dif0(g) { return lim(W[4] - Math.exp(W[5] * (g - 1)) + 1, 1, 10); }
  function intervalo(s, meta) { return lim(Math.round(s / FACTOR * (Math.pow(meta || 0.9, 1 / DECAY) - 1)), 1, 365); }

  /** Devuelve la tarjeta tras calificarla: 1 otra vez, 2 difícil, 3 bien, 3.5 bien y rápido, 4 fácil. */
  function repasar(c, g, ahora, meta) {
    var n = {}; for (var k in c) n[k] = c[k];
    if (!c.s) { n.s = lim(W[g - 1], 0.1, 36500); n.d = dif0(g); }
    else {
      var dias = Math.max(0, (ahora - c.visto) / DIA);
      if (dias < 1) n.s = lim(c.s * Math.exp(W[17] * (g - 3 + W[18])), 0.1, 36500);
      else {
        var r = recuerdo(dias, c.s);
        if (g === 1) n.s = lim(Math.min(c.s, W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r))), 0.1, 36500);
        else n.s = lim(c.s * (1 + Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : g > 3 ? Math.sqrt(W[16]) : 1)), 0.1, 36500);
      }
      var d1 = c.d - W[6] * (g - 3) * (10 - c.d) / 9;
      n.d = lim(W[7] * dif0(4) + (1 - W[7]) * d1, 1, 10);
    }
    n.visto = ahora; n.n = (c.n || 0) + 1; n.fallas = (c.fallas || 0) + (g === 1 ? 1 : 0);
    n.vence = g === 1 ? ahora + 10 * 60000 : inicioDelDia(ahora) + intervalo(n.s, meta) * DIA;
    return n;
  }
  function inicioDelDia(t) { var d = new Date(t); d.setHours(4, 0, 0, 0); if (d.getTime() > t) d.setDate(d.getDate() - 1); return d.getTime(); }
  function vencidas(cartas, ahora) {
    return cartas.filter(function (c) { return c.vence <= ahora; }).sort(function (a, b) {
      return recuerdo((ahora - a.visto) / DIA, a.s || 0.1) - recuerdo((ahora - b.visto) / DIA, b.s || 0.1);
    });
  }

  // ---------- Corrección de respuestas ----------
  var NUM = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze"];
  /** Lo que se dice de una manera y se escribe de otra vale igual. */
  var IGUAL = { "tá": "está", "tô": "estou", "tão": "estão", pra: "para", pro: "para o", "cê": "você", "né": "não é" };
  function palabras(t) {
    return String(t || "").normalize("NFC").toLowerCase().replace(/r\$\s*(\d+)/g, "$1 reais").replace(/\b(\d{1,2})\b/g, function (m, d) { return NUM[+d] || m; })
      .replace(/\b(segunda|ter[cç]a|quarta|quinta|sexta)\s+feira/g, "$1feira").replace(/([a-zà-öø-ÿ])[-–]([a-zà-öø-ÿ])/g, "$1$2").replace(/[^a-z0-9à-öø-ÿ\s]/g, " ").split(/\s+/).filter(Boolean).map(function (w) { return IGUAL[w] || w; }).join(" ").split(" ").filter(Boolean);
  }
  /** Las mismas palabras tal como se escriben, para mostrar. */
  function visibles(t, ps) {
    var v = String(t || "").normalize("NFC").replace(/[^A-Za-z0-9À-ÖØ-öø-ÿ\s-]/g, " ").split(/\s+/).filter(function (w) { return /[^-]/.test(w); });
    return v.length === ps.length ? v : ps;
  }
  function pelada(w) { return w.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  /** «Eu» se puede callar, y «nós» al principio también: el verbo ya lo dice. */
  function sinPronombre(v) { var s = v.replace(/^(\s*)(eu|nós)\s+/i, "$1").replace(/([\s,])eu\s+/gi, "$1"); return s !== v && palabras(s).length > 1 ? s : null; }
  function alinear(x, y, vx, vy) {
    var n = x.length, m = y.length, t = [], i, j;
    for (i = 0; i <= n; i++) { t.push([]); for (j = 0; j <= m; j++) t[i][j] = i === 0 ? j : j === 0 ? i : 0; }
    for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) t[i][j] = Math.min(t[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1), t[i - 1][j] + 1, t[i][j - 1] + 1);
    var out = []; i = n; j = m;
    while (i || j) {
      if (i && j && t[i][j] === t[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)) { out.unshift({ dijo: vx[i - 1], va: vy[j - 1], ok: x[i - 1] === y[j - 1] }); i--; j--; }
      else if (i && t[i][j] === t[i - 1][j] + 1) { out.unshift({ dijo: vx[i - 1], va: null, ok: false }); i--; }
      else { out.unshift({ dijo: null, va: vy[j - 1], ok: false }); j--; }
    }
    return { costo: t[n][m], pasos: out };
  }
  /** Compara con todas las respuestas válidas y se queda con la más cercana. */
  function comparar(dada, validas) {
    var x = palabras(dada), vx = visibles(dada, x), mejor = null;
    validas = validas.concat(validas.map(sinPronombre).filter(Boolean));
    validas.forEach(function (v) {
      var y = palabras(v), vy = visibles(v, y), a = alinear(x, y, vx, vy); a.valida = v;
      // El dictado a veces parte o junta: «segunda feira» vale como «segunda-feira».
      if (a.costo && x.join("") === y.join("")) { a.costo = 0; a.pasos = vy.map(function (w) { return { dijo: w, va: w, ok: true }; }); }
      if (!mejor || a.costo < mejor.costo) mejor = a;
    });
    var casi = mejor.costo > 0 && validas.some(function (v) { return x.map(pelada).join(" ") === palabras(v).map(pelada).join(" "); });
    return { ok: mejor.costo === 0, acento: casi, vacia: !x.length, costo: mejor.costo, pasos: mejor.pasos, valida: mejor.valida };
  }

  /** Para lo dicho en voz alta: el dictado se equivoca, así que alcanza con acercarse. */
  function seEntendio(c) { return c.ok || c.acento || (!c.vacia && c.costo <= Math.max(1, Math.floor(palabras(c.valida).length * 0.3))); }

  var api = { DIA: DIA, repasar: repasar, recuerdo: recuerdo, vencidas: vencidas, inicioDelDia: inicioDelDia, palabras: palabras, comparar: comparar, seEntendio: seEntendio };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Nucleo = api;
})(typeof window !== "undefined" ? window : this);
