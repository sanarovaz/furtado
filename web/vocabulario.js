// Vocabulario: lo que suma cada unidad además de sus doce palabras. Se reparte en las lecciones de la unidad.
// Un renglón por palabra: portugués | español | ejemplo con la palabra entre asteriscos | traducción | emoji.
var VOCAB = [
`eu|yo|*Eu* sou a Ana.|Yo soy Ana.
você|vos|*Você* é o Pedro?|¿Vos sos Pedro?
eu sou|yo soy|*Eu sou* argentino.|Yo soy argentino.
você é|vos sos|*Você é* da Argentina?|¿Vos sos de Argentina?
eu estou|yo estoy|*Eu estou* bem.|Yo estoy bien.
você está|vos estás|*Você está* cansado.|Vos estás cansado.
onde|dónde|*Onde* está o Pedro?|¿Dónde está Pedro?
como|cómo|*Como* você está?|¿Cómo estás?
quem|quién|*Quem* é você?|¿Quién sos?
o que|qué|*O que* é isso?|¿Qué es eso?
aqui|acá|A Ana está *aqui*.|Ana está acá.
também|también|Eu *também* estou cansado.|Yo también estoy cansado.
mas|pero|Estou cansado, *mas* estou bem.|Estoy cansado, pero estoy bien.
muito|muy, mucho|O Pedro está *muito* cansado.|Pedro está muy cansado.
falar|hablar|Eu *falo* espanhol.|Hablo castellano.|🗣️
morar|vivir en un lugar|Eu *moro* em Buenos Aires.|Vivo en Buenos Aires.
o português|el portugués|Eu falo um pouco de *português*.|Hablo un poco de portugués.
o espanhol|el castellano|Você fala *espanhol*?|¿Hablás castellano?
boa tarde|buenas tardes|*Boa tarde*, Ana!|¡Buenas tardes, Ana!|🌤️
o sobrenome|el apellido|Meu *sobrenome* é Silva.|Mi apellido es Silva.
prazer|mucho gusto|*Prazer*, Pedro!|¡Mucho gusto, Pedro!|🤝
até logo|hasta luego|Tchau, *até logo*!|¡Chau, hasta luego!
bem-vindo|bienvenido|*Bem-vindo* ao Brasil!|¡Bienvenido a Brasil!
novo|nuevo|Eu sou *novo* aqui.|Soy nuevo acá.|✨
certo|correcto|Isso está *certo*.|Eso está bien.|✔️
errado|equivocado, mal|Não, isso está *errado*.|No, eso está mal.|✖️
valeu|gracias, entre amigos|*Valeu*, Pedro!|¡Gracias, Pedro!|🤙`,
`ele|él|*Ele* é meu amigo.|Él es mi amigo.
ela|ella|*Ela* está feliz.|Ella está feliz.
nós|nosotros|*Nós* somos da Argentina.|Nosotros somos de Argentina.
a gente|nosotros, al hablar|*A gente* fala espanhol.|Nosotros hablamos castellano.
eles|ellos|*Eles* são amigos.|Ellos son amigos.
vocês|ustedes|*Vocês* são irmãos?|¿Ustedes son hermanos?
a família|la familia|Minha *família* é da Argentina.|Mi familia es de Argentina.|👨‍👩‍👧
o pai|el padre|Meu *pai* é médico.|Mi padre es médico.
a mãe|la madre|Minha *mãe* é professora.|Mi madre es profesora.
os pais|los padres|Meus *pais* moram aqui.|Mis padres viven acá.
o avô|el abuelo|Meu *avô* é muito alto.|Mi abuelo es muy alto.|👴
a avó|la abuela|Minha *avó* é legal.|Mi abuela es buena onda.|👵
a filha|la hija|Ela é *filha* da Ana.|Ella es hija de Ana.
o marido|el marido|O *marido* da Ana é o Pedro.|El marido de Ana es Pedro.
o namorado|el novio|Ele é meu *namorado*.|Él es mi novio.|💑
o vizinho|el vecino|Meu *vizinho* fala muito.|Mi vecino habla mucho.
o menino|el nene|O *menino* é filho do Pedro.|El nene es hijo de Pedro.|👦
o cachorro|el perro|O *cachorro* é pequeno.|El perro es chico.|🐶
o gato|el gato|O *gato* está aqui.|El gato está acá.|🐱
o professor|el profesor|O *professor* é novo.|El profesor es nuevo.|👨‍🏫
o médico|el médico|O *médico* está aqui.|El médico está acá.|👨‍⚕️
ter|tener|Eu *tenho* um irmão.|Tengo un hermano.
quantos anos|cuántos años|*Quantos anos* você tem?|¿Cuántos años tenés?|🎂
pequeno|chico|O menino é *pequeno*.|El nene es chico.
jovem|joven|Ela é *jovem*.|Ella es joven.
velho|viejo|Meu gato é *velho*.|Mi gato es viejo.
esquisito|raro|Ele é legal, mas *esquisito*.|Él es buena onda, pero raro.|🤨
casado|casado|A Ana é *casada*.|Ana es casada.|💍`,
`querer|querer|Você *quer* pão?|¿Querés pan?
gostar|gustar|Eles *gostam* de carne.|A ellos les gusta la carne.
o café da manhã|el desayuno|O *café da manhã* está na mesa.|El desayuno está en la mesa.
almoçar|almorzar|Eu *almoço* com a Ana.|Almuerzo con Ana.
jantar|cenar|A gente *janta* em casa.|Cenamos en casa.
o suco|el jugo|Eu quero um *suco*.|Quiero un jugo.|🧃
o queijo|el queso|Eu gosto de *queijo*.|Me gusta el queso.|🧀
o ovo|el huevo|Ela come um *ovo*.|Ella come un huevo.|🥚
o peixe|el pescado|O *peixe* está muito bom.|El pescado está muy bueno.|🐟
o açúcar|el azúcar|Café sem *açúcar*, por favor.|Café sin azúcar, por favor.
o sal|la sal|O *sal* está na mesa.|La sal está en la mesa.|🧂
a sobremesa|el postre|A *sobremesa* é fruta.|El postre es fruta.|🍮
a mesa|la mesa|O pão está na *mesa*.|El pan está en la mesa.
o copo|el vaso|Um *copo* de água, por favor.|Un vaso de agua, por favor.
a xícara|la taza|Eu quero uma *xícara* de café.|Quiero una taza de café.
o garfo|el tenedor|O *garfo* está na mesa.|El tenedor está en la mesa.|🍴
o garçom|el mozo|O *garçom* é muito legal.|El mozo es muy buena onda.|🤵
o restaurante|el restaurante|O *restaurante* é novo.|El restaurante es nuevo.
a geladeira|la heladera|A cerveja está na *geladeira*.|La cerveza está en la heladera.
a conta|la cuenta|O garçom está com a *conta*.|El mozo tiene la cuenta.
gostoso|rico, sabroso|O feijão está *gostoso*.|Los porotos están ricos.|😋
quente|caliente|O café está *quente*.|El café está caliente.|♨️
frio|frío|O suco está *frio*.|El jugo está frío.|🧊
a fome|el hambre|Eu estou com *fome*.|Tengo hambre.
a sede|la sed|Ela está com *sede*.|Ella tiene sed.
com|con|Café *com* leite, por favor.|Café con leche, por favor.
sem|sin|Ele come *sem* sal.|Él come sin sal.
quanto custa|cuánto cuesta|*Quanto custa* o almoço?|¿Cuánto cuesta el almuerzo?|💰`,
`a cidade|la ciudad|A *cidade* é muito bonita.|La ciudad es muy linda.|🏙️
o bairro|el barrio|Eu gosto do meu *bairro*.|Me gusta mi barrio.
a esquina|la esquina|O banco fica na *esquina*.|El banco queda en la esquina.
à direita|a la derecha|O hotel fica *à direita*.|El hotel queda a la derecha.|➡️
à esquerda|a la izquierda|A farmácia fica *à esquerda*.|La farmacia queda a la izquierda.|⬅️
em frente|derecho, adelante|Você vai *em frente*.|Vas derecho.|⬆️
ao lado|al lado|O hotel fica *ao lado* do banco.|El hotel queda al lado del banco.
o centro|el centro|O *centro* fica longe.|El centro queda lejos.
a estação|la estación|A *estação* fica na praça.|La estación queda en la plaza.
o aeroporto|el aeropuerto|O *aeroporto* é longe daqui.|El aeropuerto es lejos de acá.|✈️
a rodoviária|la terminal de micros|A gente vai à *rodoviária*.|Vamos a la terminal.
o trem|el tren|O *trem* não vai à praia.|El tren no va a la playa.|🚆
o carro|el auto|Ela vai de *carro*.|Ella va en auto.|🚗
a bicicleta|la bicicleta|Eu vou de *bicicleta*.|Voy en bicicleta.|🚲
a passagem|el pasaje, el boleto|Quanto custa a *passagem*?|¿Cuánto cuesta el pasaje?|🎫
a ponte|el puente|A *ponte* é muito velha.|El puente es muy viejo.|🌉
a igreja|la iglesia|A *igreja* fica na praça.|La iglesia queda en la plaza.|⛪
a loja|el negocio|Tem uma *loja* na esquina.|Hay un negocio en la esquina.
a viagem|el viaje|A *viagem* é longa.|El viaje es largo.|🧳
o morro|el cerro|A igreja fica no *morro*.|La iglesia queda en el cerro.|⛰️
aberto|abierto|O banco está *aberto*?|¿El banco está abierto?
fechado|cerrado|A loja está *fechada*.|El negocio está cerrado.|🔒
cheio|lleno|O ônibus está *cheio*.|El colectivo está lleno.
virar|doblar|Você *vira* na esquina.|Doblás en la esquina.|↪️
pegar|tomar, agarrar|A gente *pega* o metrô no centro.|Tomamos el subte en el centro.
chegar|llegar|O ônibus *chega* agora.|El colectivo llega ahora.
sair|salir|O trem *sai* da estação.|El tren sale de la estación.
hoje|hoy|*Hoje* o banco está fechado.|Hoy el banco está cerrado.
agora|ahora|Eu vou *agora*.|Voy ahora.`,
`a terça-feira|el martes|Eu trabalho na *terça-feira*.|Trabajo el martes.
a quarta-feira|el miércoles|A aula é na *quarta-feira*.|La clase es el miércoles.
a quinta-feira|el jueves|Na *quinta-feira* eu estudo.|El jueves estudio.
a sexta-feira|el viernes|A prova é na *sexta-feira*.|El examen es el viernes.
o sábado|el sábado|No *sábado* a gente janta fora.|El sábado cenamos afuera.
o domingo|el domingo|No *domingo* eu acordo tarde.|El domingo me despierto tarde.
a manhã|la mañana|Eu estudo de *manhã*.|Estudio a la mañana.
a noite|la noche|Ela trabalha de *noite*.|Ella trabaja de noche.
amanhã|mañana, el día que viene|*Amanhã* eu vou à praia.|Mañana voy a la playa.
às vezes|a veces|*Às vezes* eu almoço no escritório.|A veces almuerzo en la oficina.
nunca|nunca|Ele *nunca* acorda cedo.|Él nunca se despierta temprano.
todo dia|todos los días|Eu estudo *todo dia*.|Estudio todos los días.|📆
a aula|la clase|Hoje não tem *aula*.|Hoy no hay clase.
a prova|el examen|Eu tenho uma *prova* amanhã.|Tengo un examen mañana.|📝
o trabalho|el trabajo|Eu vou ao *trabalho* de metrô.|Voy al trabajo en subte.
o computador|la computadora|O *computador* está na mesa.|La computadora está en la mesa.|💻
o celular|el celular|Onde está meu *celular*?|¿Dónde está mi celular?|📱
a casa|la casa|A *casa* fica perto do trabalho.|La casa queda cerca del trabajo.|🏠
o quarto|la habitación|O *quarto* é pequeno.|La habitación es chica.
tomar banho|bañarse|Eu vou *tomar banho*.|Me voy a bañar.|🚿
fazer|hacer|O que você *faz* no domingo?|¿Qué hacés el domingo?
começar|empezar|A reunião *começa* agora.|La reunión empieza ahora.
terminar|terminar|A aula *termina* às dez.|La clase termina a las diez.|🏁
esperar|esperar|Ela está *esperando* o ônibus.|Ella está esperando el colectivo.
ajudar|ayudar|Você vai *ajudar* a Ana?|¿Vas a ayudar a Ana?
a chuva|la lluvia|Eu não gosto de *chuva*.|No me gusta la lluvia.|☔
depois|después|A gente vai jantar *depois*.|Vamos a cenar después.
antes|antes|Eu tomo café *antes* do trabalho.|Tomo café antes del trabajo.`,
`o presente|el regalo|O *presente* é da minha avó.|El regalo es de mi abuela.|🎁
o show|el recital|O *show* começou tarde.|El recital empezó tarde.
todo mundo|todo el mundo|*Todo mundo* cantou.|Todo el mundo cantó.
a semana passada|la semana pasada|Eu cheguei na *semana passada*.|Llegué la semana pasada.
o mês|el mes|Ela viajou este *mês*.|Ella viajó este mes.|🗓️
já|ya|Eu *já* almocei.|Ya almorcé.
ainda|todavía|Eu *ainda* não comi.|Todavía no comí.
a roupa|la ropa|Eu comprei *roupa* nova.|Compré ropa nueva.|👕
o sapato|el zapato|Este *sapato* é caro.|Este zapato es caro.|👞
o dinheiro|la plata|Eu gastei muito *dinheiro*.|Gasté mucha plata.|💵
barato|barato|O hotel foi *barato*.|El hotel fue barato.
caro|caro|O presente foi muito *caro*.|El regalo fue muy caro.
a lembrança|el recuerdo|Ela comprou uma *lembrança* de Salvador.|Ella compró un recuerdo de Salvador.
o passeio|el paseo|O *passeio* foi muito bom.|El paseo fue muy bueno.
viajar|viajar|Eles *viajaram* ontem.|Ellos viajaron ayer.
esquecer|olvidarse|Eu *esqueci* o nome dela.|Me olvidé el nombre de ella.
perder|perder|Eu *perdi* o celular na praia.|Perdí el celular en la playa.
achar|encontrar|Ela *achou* meu celular.|Ella encontró mi celular.|🔎
engraçado|gracioso|O Pedro é muito *engraçado*.|Pedro es muy gracioso.|😂
a saudade|lo que se siente al extrañar|Eu estou com *saudade* da minha irmã.|Extraño a mi hermana.|🥹
brincar|jugar|As crianças *brincaram* na praia.|Los nenes jugaron en la playa.|🪁
nadar|nadar|A gente *nadou* no mar.|Nadamos en el mar.|🏊
o tambor|el tambor|O menino tocou o *tambor*.|El nene tocó el tambor.|🥁
tocar|tocar|Ele *tocou* uma música bonita.|Él tocó una canción linda.
a areia|la arena|A *areia* está quente.|La arena está caliente.
o sol|el sol|Ontem teve muito *sol*.|Ayer hubo mucho sol.|🌞
cansativo|que cansa|A viagem foi *cansativa*.|El viaje fue cansador.
tirar uma foto|sacar una foto|Você pode *tirar uma foto*?|¿Podés sacar una foto?`
].map(function (t) { return t.trim().split("\n").map(function (l) { var p = l.split("|"); return [p[0], p[1], p[4] || "", p[2], p[3]]; }); });
// Ejemplos para las palabras de curso.js que no salen en ninguna frase de su unidad.
`boa noite|*Boa noite*, até amanhã!|¡Buenas noches, hasta mañana!
tchau|*Tchau*, Pedro!|¡Chau, Pedro!
desculpa|*Desculpa*, eu não falo português.|Perdón, no hablo portugués.
a irmã|Minha *irmã* é alta.|Mi hermana es alta.
o filho|Meu *filho* está cansado.|Mi hijo está cansado.
bonito|O gato é *bonito*.|El gato es lindo.
legal|O Pedro é muito *legal*.|Pedro es muy buena onda.
a água|Eu quero *água*, por favor.|Quiero agua, por favor.
a cerveja|A *cerveja* está fria.|La cerveza está fría.
o fim de semana|O *fim de semana* começa hoje.|El fin de semana empieza hoy.
cedo|Eu acordo *cedo*.|Me despierto temprano.
tarde|Ele almoça *tarde*.|Él almuerza tarde.
sempre|A gente *sempre* janta em casa.|Siempre cenamos en casa.
a música|A *música* é bonita.|La música es linda.
cantar|Ela *cantou* na festa.|Ella cantó en la fiesta.
o ano|Este *ano* eu fui ao Brasil.|Este año fui a Brasil.`.split("\n").forEach(function (l) { var p = l.split("|"); CURSO.forEach(function (u) { u.w.forEach(function (w) { if (w[0] === p[0] && !w[3]) { w[2] = w[2] || ""; w[3] = p[1]; w[4] = p[2]; } }); }); });
if (typeof module !== "undefined") module.exports = { VOCAB: VOCAB };
