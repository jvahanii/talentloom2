import type { ReadingText } from "./types";

export const es: ReadingText = {
  label: "Razonamiento verbal",
  title: "Prueba de práctica de comprensión lectora",
  intro:
    "Lee un texto breve y decide sobre cada afirmación: ¿es verdadera, falsa o no se puede saber por el texto? Así comprueban a menudo las pruebas de aptitud la lectura atenta.",
  facts: (p, s) => [
    `${p} textos breves, ${s} afirmaciones`,
    "Verdadero, Falso o No se puede saber",
    "Cada respuesta explicada",
    "Sin registro, no se guarda nada",
  ],
  timerHint: (m) => `${m} minutos es aproximadamente un minuto por afirmación.`,
  answersHeading: "Las tres respuestas",
  verdicts: ["Verdadero", "Falso", "No se puede saber"],
  meanings: [
    "El texto lo dice, o se deduce de lo que dice el texto.",
    "El texto dice algo que la contradice.",
    "El texto no da lo suficiente para decidirlo en un sentido u otro.",
  ],
  tipsHeading: "Consejos",
  tips: [
    "Guíate solo por el texto, no por lo que sabes ni por lo que parece probable.",
    "Fíjate en las palabras pequeñas: «solo», «todos», «la mayoría», «al menos». Una palabra puede volver falsa una afirmación.",
    "Una causa o una consecuencia que el texto no menciona es «No se puede saber», aunque suene razonable.",
  ],
  statementLabel: "Afirmación",
  question: "¿La afirmación es verdadera, falsa o no se puede saber por el texto?",
  byText: "Por texto",

  passages: {
    ferry: {
      title: "Un nuevo horario del ferri",
      paragraphs: [
        "A partir del 1 de marzo, el ferri entre Lindvik y la isla de Sorö sale cada 40 minutos los días laborables, en lugar de cada hora. La primera salida desde Lindvik sigue siendo a las 6:20. Los fines de semana el ferri mantiene su horario de una salida por hora.",
        "El cambio responde a una encuesta en la que la mayoría de los residentes de la isla dijeron que van a trabajar a tierra firme. Los billetes comprados antes del 1 de marzo siguen siendo válidos hasta finales de abril. La naviera no ha decidido si el servicio más frecuente continuará después del verano.",
      ],
    },
    plants: {
      title: "Plantas en las salas de reuniones",
      paragraphs: [
        "Nordbyte, una empresa de software con 120 empleados, puso plantas en la mitad de sus salas de reuniones durante tres meses. Después, los empleados valoraron cada sala que habían usado.",
        "Las salas con plantas recibieron mejores valoraciones de comodidad, pero no hubo diferencia en lo productivas que la gente sentía sus reuniones. El responsable de instalaciones de la empresa señaló que las salas con plantas eran también las que tenían ventanas. Nordbyte planea ahora poner plantas en el resto de las salas el año que viene.",
      ],
    },
    library: {
      title: "La biblioteca abre más horas",
      paragraphs: [
        "La biblioteca pública de Kallio probará este otoño un horario más largo. De septiembre a noviembre abrirá hasta las 22:00 los martes y los jueves, dos horas más que ahora.",
        "Después de las 20:00 no habrá personal: los visitantes entrarán con su carné de biblioteca y tomarán libros en préstamo en máquinas de autoservicio. Los menores de 15 años solo podrán quedarse después de las 20:00 con un adulto. Si la prueba atrae a suficientes visitantes, la biblioteca solicitará financiación para que el horario más largo sea permanente.",
      ],
    },
    cycling: {
      title: "Una prima por ir al trabajo en bicicleta",
      paragraphs: [
        "Desde este año, Vireo paga una prima mensual de 20 euros a los empleados que van al trabajo en bicicleta al menos diez días laborables al mes. Los empleados registran sus trayectos en la aplicación de viajes de la empresa. La prima no se paga en los meses en que el empleado trabaja sobre todo desde casa.",
        "En los tres primeros meses, 46 empleados recibieron la prima al menos una vez. Vireo dice que el plan busca mejorar la salud y reducir el coste del aparcamiento.",
      ],
    },
    rye: {
      title: "Un nuevo pan de centeno",
      paragraphs: [
        "La panadería Mäkinen ha cambiado la receta de su pan de centeno. El nuevo pan lleva menos sal: 1,1 gramos por cada 100 gramos, frente a 1,4 antes. Para mantener el sabor, los panaderos dejan ahora fermentar la masa más tiempo. El precio sigue siendo el mismo.",
        "En una cata en la tienda, 30 de 50 clientes prefirieron el pan nuevo, 12 prefirieron el antiguo y 8 no notaron la diferencia.",
      ],
    },
    remote: {
      title: "Teletrabajo",
      paragraphs: [
        "En Pellava, los empleados pueden trabajar desde casa hasta tres días por semana, según lo acordado con su responsable. Los nuevos empleados trabajan en la oficina todo su primer mes para conocer a su equipo.",
        "Todos los equipos se reúnen en la oficina los miércoles. Los empleados que viven a más de 100 kilómetros de la oficina pueden acordar otras condiciones con Recursos Humanos.",
      ],
    },
    lake: {
      title: "La calidad del agua del lago",
      paragraphs: [
        "Cada verano, voluntarios miden el agua en seis playas alrededor del lago Tuuli. Este año, en junio, el agua estaba lo bastante limpia para bañarse en las seis playas. En julio hubo que cerrar dos playas durante una semana por las cianobacterias.",
        "Las algas crecen más rápido en agua cálida, y julio fue el mes más caluroso del verano. El ayuntamiento ha pedido a los vecinos que no abonen el césped cerca de la orilla.",
      ],
    },
    train: {
      title: "Billetes de tren",
      paragraphs: [
        "Desde mayo, los viajeros del tren regional solo pueden comprar billetes en la aplicación o en la máquina de la estación; ya no se venden billetes a bordo. Los viajeros mayores de 65 años todavía pueden comprar el billete al revisor si pagan con tarjeta.",
        "Un billete sencillo cuesta 4,50 euros en la aplicación y 5,00 euros en la máquina. Los abonos mensuales solo se venden en la aplicación.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "A partir del 1 de marzo, el ferri sale más a menudo los días laborables que antes.",
      why: "Sale cada 40 minutos en lugar de cada hora, es decir, más a menudo.",
    },
    ferry2: {
      text: "A partir del 1 de marzo, el ferri sale cada 40 minutos los fines de semana.",
      why: "Los fines de semana el ferri mantiene su horario de una salida por hora.",
    },
    ferry3: {
      text: "El servicio más frecuente de los días laborables terminará después del verano.",
      why: "La naviera aún no lo ha decidido, así que el texto no permite saber si terminará o continuará.",
    },
    ferry4: {
      text: "Un billete comprado en febrero todavía se puede usar en mayo.",
      why: "Los billetes comprados antes del 1 de marzo solo son válidos hasta finales de abril.",
    },
    plants1: {
      text: "Los empleados valoraron las salas con plantas como más cómodas.",
      why: "Las salas con plantas recibieron mejores valoraciones de comodidad.",
    },
    plants2: {
      text: "A los empleados las reuniones en las salas con plantas les parecieron más productivas.",
      why: "No hubo diferencia en lo productivas que la gente sentía sus reuniones.",
    },
    plants3: {
      text: "Las plantas son la razón por la que las salas se valoraron como más cómodas.",
      why: "Las salas con plantas también tenían ventanas, así que el texto no permite saber si la diferencia la hicieron las plantas o las ventanas.",
    },
    plants4: {
      text: "Nordbyte tiene más de 100 empleados.",
      why: "La empresa tiene 120 empleados.",
    },
    library1: {
      text: "Durante la prueba, la biblioteca cierra a las 22:00 los martes.",
      why: "De septiembre a noviembre abre hasta las 22:00 los martes y los jueves.",
    },
    library2: {
      text: "Actualmente la biblioteca cierra a las 20:00 los jueves.",
      why: "Las 22:00 son dos horas más tarde que ahora, así que ahora cierra a las 20:00.",
    },
    library3: {
      text: "Un chico de 14 años puede estar solo en la biblioteca a las 21:00 un jueves de octubre.",
      why: "Los menores de 15 años solo pueden quedarse después de las 20:00 con un adulto.",
    },
    library4: {
      text: "El horario más largo será permanente.",
      why: "Depende de los visitantes y de la financiación que la biblioteca solicitará; el texto no dice cómo acabará.",
    },
    cycling1: {
      text: "Un empleado que trabaja en la oficina la mayor parte de un mes y va en bicicleta doce días ese mes recibe la prima.",
      why: "Doce días son al menos diez, y el empleado no trabajó sobre todo desde casa.",
    },
    cycling2: {
      text: "La prima es de 20 euros por cada día que un empleado va al trabajo en bicicleta.",
      why: "La prima es de 20 euros al mes, no al día.",
    },
    cycling3: {
      text: "Desde que empezó el plan, menos empleados van al trabajo en coche.",
      why: "Reducir el coste del aparcamiento es un objetivo del plan, pero el texto no dice si se usa menos el coche.",
    },
    cycling4: {
      text: "Reducir el coste del aparcamiento es uno de los objetivos del plan.",
      why: "Vireo dice que el plan busca reducir el coste del aparcamiento.",
    },
    rye1: {
      text: "El nuevo pan de centeno contiene menos sal que el antiguo.",
      why: "Tiene 1,1 gramos de sal por cada 100 gramos, frente a 1,4 antes.",
    },
    rye2: {
      text: "La mayoría de los clientes de la cata prefirió el pan antiguo.",
      why: "Solo 12 de 50 prefirieron el pan antiguo; 30 prefirieron el nuevo.",
    },
    rye3: {
      text: "El pan nuevo cuesta más que el antiguo.",
      why: "El precio sigue siendo el mismo.",
    },
    rye4: {
      text: "La fermentación más larga hace que el pan sea más sano.",
      why: "El texto dice que la fermentación más larga mantiene el sabor; sobre la salud no dice nada.",
    },
    remote1: {
      text: "Un empleado nuevo puede trabajar desde casa en su segunda semana.",
      why: "Los nuevos empleados trabajan en la oficina todo su primer mes.",
    },
    remote2: {
      text: "Un empleado que vive a 150 kilómetros de la oficina puede trabajar desde casa cuatro días por semana.",
      why: "Ese empleado puede acordar otras condiciones con Recursos Humanos, pero el texto no dice cuáles pueden ser.",
    },
    remote3: {
      text: "Se espera que los miembros de los equipos estén en la oficina los miércoles.",
      why: "Todos los equipos se reúnen en la oficina los miércoles.",
    },
    remote4: {
      text: "Con el acuerdo de su responsable, un empleado puede trabajar desde casa tres días por semana.",
      why: "Los empleados pueden trabajar desde casa hasta tres días por semana, según lo acordado con su responsable.",
    },
    lake1: {
      text: "Las seis playas estuvieron abiertas todo julio.",
      why: "Dos playas estuvieron cerradas una semana en julio.",
    },
    lake2: {
      text: "Este año julio fue más caluroso que junio.",
      why: "Julio fue el mes más caluroso del verano, así que fue más caluroso que junio.",
    },
    lake3: {
      text: "El abono del césped causó las algas de julio.",
      why: "El ayuntamiento pide a los vecinos que no abonen, pero el texto no dice qué causó las algas de este año.",
    },
    lake4: {
      text: "El agua de las playas la miden voluntarios.",
      why: "Cada verano, voluntarios miden el agua en las seis playas.",
    },
    train1: {
      text: "Un viajero de 70 años puede comprar el billete a bordo y pagar en efectivo.",
      why: "Los viajeros mayores de 65 años solo pueden comprar al revisor si pagan con tarjeta.",
    },
    train2: {
      text: "Un billete sencillo cuesta menos en la aplicación que en la máquina.",
      why: "Cuesta 4,50 euros en la aplicación y 5,00 euros en la máquina.",
    },
    train3: {
      text: "Un abono mensual se puede comprar en la máquina de la estación.",
      why: "Los abonos mensuales solo se venden en la aplicación.",
    },
    train4: {
      text: "La mayoría de los viajeros compra ahora sus billetes en la aplicación.",
      why: "El texto no da cifras sobre cómo compran los viajeros sus billetes.",
    },
  },
};
