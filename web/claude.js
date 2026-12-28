// Lo que Gossen le pide a Claude por dentro, acá se abre en claude.ai con el pedido ya escrito: usa la cuenta de cada uno y no hace falta ninguna clave.
var Claude = (function () {
  var QUIEN = "Hablo castellano rioplatense y estoy aprendiendo portugués de Brasil. Explicame en español rioplatense, corto y concreto.";
  /** El pedido va en el enlace, y además queda copiado por si hay que pegarlo a mano. */
  function abrir(t) { if (navigator.clipboard) navigator.clipboard.writeText(t).catch(function () {}); window.open("https://claude.ai/new?q=" + encodeURIComponent(t), "_blank", "noopener"); }
  function nivel() { var u = Math.min(CURSO.length, E.lugar || 1); return "Vi " + (u === 1 ? "la primera unidad" : "las primeras " + u + " unidades") + " de un curso inicial: " + CURSO.slice(0, u).map(function (x) { return x.t.toLowerCase(); }).join(", ") + "."; }
  function explicar(e, dijo) { return QUIEN + "\n\nMe equivoqué en un ejercicio. Decime por qué en pocas oraciones, con la regla y un ejemplo más.\nConsigna: " + (e.src || e.es) + "\nRespuesta correcta: " + (e.frase || e.clave) + "\nLo que puse: " + dijo; }
  function corregir(consigna, texto) { return QUIEN + "\n" + nivel() + "\n\nCorregime este texto cambiando sólo lo que está mal, y después marcame hasta tres errores que me convenga mirar, con la regla. Si algo es correcto pero suena a castellano, avisame.\nConsigna: " + consigna + "\nMi texto: " + texto; }
  function corregirHabla(rs) { return QUIEN + "\n" + nivel() + "\n\nEstas son respuestas que dije en voz alta, pasadas a texto por un programa: no mires puntuación ni palabras que parezcan mal transcriptas. Corregime lo importante.\n" + rs.map(function (x) { return "Pregunta: " + x[0] + "\nRespuesta: " + x[1]; }).join("\n"); }
  function charla(s) { return "Quiero practicar portugués de Brasil con vos. " + nivel() + "\n\nActuá de " + s.rol + ". " + s.situacion + " Hablá sólo en portugués de Brasil, natural y sencillo, con una o dos oraciones por turno, y terminá casi siempre con algo que me haga hablar. Si cometo un error importante, después de tu turno poné entre paréntesis cómo se dice bien y por qué, en español rioplatense. Empezá vos con: «" + s.inicio[0] + "»"; }
  return { abrir: abrir, explicar: explicar, corregir: corregir, corregirHabla: corregirHabla, charla: charla };
})();
var SITUACIONES = [
  { t: "Conocer a alguien", n: 1, d: "Te cruzás con alguien en un hostel de Foz", rol: "Rafa, un brasileño simpático que está en el mismo hostel que yo", situacion: "Nos acabamos de conocer.", inicio: ["Oi! Tudo bem? Eu sou o Rafa. E você?"] },
  { t: "La familia", n: 2, d: "Una amiga nueva te pregunta por los tuyos", rol: "Lu, una amiga curiosa", situacion: "Estamos mirando fotos de mi familia.", inicio: ["Que foto bonita! Quem é essa mulher?"] },
  { t: "En la padaria", n: 3, d: "Pedís el desayuno en San Pablo", rol: "mozo de una padaria de San Pablo", situacion: "Entro a desayunar.", inicio: ["Bom dia! O que você vai querer?"] },
  { t: "Llegar a la playa", n: 4, d: "Estás perdido en Río", rol: "un vecino de Río, amable y charlatán", situacion: "Te pregunto cómo llegar a la playa.", inicio: ["Oi! Você está procurando alguma coisa?"] },
  { t: "Café en un congreso", n: 5, d: "Una economista te pregunta qué investigás", rol: "Helena, una economista simpática que trabaja en Brasilia", situacion: "Nos conocemos en la pausa de un congreso de economía. Preguntame qué estudio, qué investigo y qué voy a hacer después, con vocabulario sencillo.", inicio: ["Oi! Você também veio para o congresso? O que você estuda?"] },
  { t: "Contar el viaje", n: 6, d: "Volviste de Salvador y un amigo quiere saber todo", rol: "Beto, un amigo que quiere saberlo todo", situacion: "Volví ayer de un viaje a Salvador.", inicio: ["E aí, você voltou! Como foi a viagem?"] },
  { t: "Charla libre", n: 1, d: "De lo que quieras", rol: "un amigo brasileño con quien se puede hablar de cualquier cosa", situacion: "Es una charla relajada.", inicio: ["Oi! Como foi o seu dia?"] }
];
