/* What the shared parts of the aptitude tests say (the start row, the timer
   setting, the test with text choices and its results), in every language
   the tests can be taken in. Each part takes `text` and falls back to English. */
import type { Lang } from "@/lib/i18n/lang";

export type UiText = {
  allTests: string;
  startTest: string;
  timerStarts: (minutes: number) => string;

  timer: string;
  useTimer: string;
  minutes: string;
  wholeMinutes: (max: number) => string;
  countsDown: string;
  noTimer: string;

  question: (n: number) => string;
  ofTotal: (total: number) => string;
  timeLeft: string;
  finish: string;
  previous: string;
  showAnswer: string;
  hideAnswer: string;
  skip: string;
  next: string;
  keys: (count: number, lastLetter: string) => string;
  shownDoesntCount: string;
  allQuestions: string;
  questionAria: (n: number, answered: boolean) => string;
  finishTitle: string;
  allAnswered: string;
  /** `left`: the time left as m:ss, or null without a timer. */
  someUnanswered: (unanswered: number, total: number, left: string | null) => string;
  keepGoing: string;
  finishAndSee: string;
  choiceAria: (letter: string, text: string) => string;
  rightAnswer: string;
  yourAnswer: string;
  whyRight: (letter: string, choice: string) => string;

  timeIsUp: string;
  testFinished: string;
  scoreTitle: (right: number, total: number) => string;
  /** `used`: the time taken as m:ss; `minutes`: the timer, or null. */
  summary: (used: string, minutes: number | null, unanswered: number, shown: number) => string;
  takeNew: string;
  setTimer: string;
  changeTimer: string;
  goThrough: string;
  onlyMissed: string;
  nothingMissed: string;
  answerShown: string;
  right: string;
  noAnswer: string;
  wrong: string;
  showText: string;
};

const en: UiText = {
  allTests: "All aptitude tests",
  startTest: "Start the test",
  timerStarts: (m) => `The ${m}-minute timer starts when you press it.`,

  timer: "Timer",
  useTimer: "Use a timer",
  minutes: "minutes",
  wholeMinutes: (max) => `Give the time in whole minutes, from 1 to ${max}.`,
  countsDown: "The timer counts down from this and ends the test at zero.",
  noTimer: "No timer: take as long as you like. The results show how long you took.",

  question: (n) => `Question ${n}`,
  ofTotal: (t) => `of ${t}`,
  timeLeft: "Time left",
  finish: "Finish",
  previous: "Previous",
  showAnswer: "Show answer",
  hideAnswer: "Hide answer",
  skip: "Skip",
  next: "Next",
  keys: (n, last) => `Keys: 1–${n} or A–${last} to choose, ← → to move.`,
  shownDoesntCount: "A question whose answer you look at doesn't count in the score.",
  allQuestions: "All questions",
  questionAria: (n, answered) => `Question ${n}${answered ? ", answered" : ""}`,
  finishTitle: "Finish the test?",
  allAnswered: "You have answered every question. You can't change your answers after this.",
  someUnanswered: (u, t, left) =>
    `${u} of ${t} questions have no answer yet${left === null ? "" : `, and ${left} is left`}. You can't change your answers after this.`,
  keepGoing: "Keep going",
  finishAndSee: "Finish and see results",
  choiceAria: (l, text) => `Choice ${l}: ${text}`,
  rightAnswer: "Right answer",
  yourAnswer: "Your answer",
  whyRight: (l, c) => `Why ${l}, ${c}, is right`,

  timeIsUp: "Time is up",
  testFinished: "Test finished",
  scoreTitle: (r, t) => `${r} of ${t} right`,
  summary: (used, minutes, u, shown) =>
    `In ${used}${minutes === null ? " with no timer" : ` of ${minutes}:00`}. ${u} left unanswered.${
      shown > 0
        ? ` You looked at the answer of ${shown} ${shown === 1 ? "question, which doesn't" : "questions, which don't"} count.`
        : ""
    }`,
  takeNew: "Take a new test",
  setTimer: "Set a timer",
  changeTimer: "Change the timer",
  goThrough: "Go through the questions",
  onlyMissed: "Only the ones I missed",
  nothingMissed: "Nothing missed. Every answer was right.",
  answerShown: "Answer shown",
  right: "Right",
  noAnswer: "No answer",
  wrong: "Wrong",
  showText: "Show the text",
};

const fi: UiText = {
  allTests: "Kaikki soveltuvuustestit",
  startTest: "Aloita testi",
  timerStarts: (m) => `${m} minuutin ajastin käynnistyy, kun painat nappia.`,

  timer: "Ajastin",
  useTimer: "Käytä ajastinta",
  minutes: "minuuttia",
  wholeMinutes: (max) => `Anna aika kokonaisina minuutteina, 1–${max}.`,
  countsDown: "Ajastin laskee alaspäin tästä ja päättää testin nollassa.",
  noTimer:
    "Ei ajastinta: käytä niin paljon aikaa kuin haluat. Tuloksista näet, kauanko siihen meni.",

  question: (n) => `Kysymys ${n}`,
  ofTotal: (t) => `/ ${t}`,
  timeLeft: "Aikaa jäljellä",
  finish: "Lopeta",
  previous: "Edellinen",
  showAnswer: "Näytä vastaus",
  hideAnswer: "Piilota vastaus",
  skip: "Ohita",
  next: "Seuraava",
  keys: (n, last) => `Näppäimet: 1–${n} tai A–${last} valitsee, ← → siirtyy.`,
  shownDoesntCount: "Kysymys, jonka vastauksen katsot, ei lasketa pisteisiin.",
  allQuestions: "Kaikki kysymykset",
  questionAria: (n, answered) => `Kysymys ${n}${answered ? ", vastattu" : ""}`,
  finishTitle: "Lopetetaanko testi?",
  allAnswered: "Olet vastannut jokaiseen kysymykseen. Vastauksia ei voi muuttaa tämän jälkeen.",
  someUnanswered: (u, t, left) =>
    `${u}/${t} kysymykseen ei ole vielä vastattu${left === null ? "" : `, ja aikaa on jäljellä ${left}`}. Vastauksia ei voi muuttaa tämän jälkeen.`,
  keepGoing: "Jatka",
  finishAndSee: "Lopeta ja näytä tulokset",
  choiceAria: (l, text) => `Vaihtoehto ${l}: ${text}`,
  rightAnswer: "Oikea vastaus",
  yourAnswer: "Sinun vastauksesi",
  whyRight: (l, c) => `Miksi ${l}, ${c}, on oikein`,

  timeIsUp: "Aika loppui",
  testFinished: "Testi päättyi",
  scoreTitle: (r, t) => `${r}/${t} oikein`,
  summary: (used, minutes, u, shown) =>
    `Aikaa kului ${used}${minutes === null ? " ilman ajastinta" : ` / ${minutes}:00`}. Vastaamatta ${u}.${
      shown > 0 ? ` Katsoit vastauksen ${shown} kysymykseen; niitä ei lasketa.` : ""
    }`,
  takeNew: "Tee uusi testi",
  setTimer: "Aseta ajastin",
  changeTimer: "Muuta ajastinta",
  goThrough: "Käy kysymykset läpi",
  onlyMissed: "Vain ne, jotka menivät väärin",
  nothingMissed: "Ei virheitä. Jokainen vastaus oli oikein.",
  answerShown: "Vastaus katsottu",
  right: "Oikein",
  noAnswer: "Ei vastausta",
  wrong: "Väärin",
  showText: "Näytä teksti",
};

const sv: UiText = {
  allTests: "Alla begåvningstester",
  startTest: "Starta testet",
  timerStarts: (m) => `Timern på ${m} minuter startar när du trycker.`,

  timer: "Timer",
  useTimer: "Använd timer",
  minutes: "minuter",
  wholeMinutes: (max) => `Ange tiden i hela minuter, från 1 till ${max}.`,
  countsDown: "Timern räknar ned från detta och avslutar testet vid noll.",
  noTimer: "Ingen timer: ta så lång tid du vill. Resultatet visar hur lång tid det tog.",

  question: (n) => `Fråga ${n}`,
  ofTotal: (t) => `av ${t}`,
  timeLeft: "Tid kvar",
  finish: "Avsluta",
  previous: "Föregående",
  showAnswer: "Visa svaret",
  hideAnswer: "Dölj svaret",
  skip: "Hoppa över",
  next: "Nästa",
  keys: (n, last) => `Tangenter: 1–${n} eller A–${last} för att välja, ← → för att flytta.`,
  shownDoesntCount: "En fråga vars svar du tittar på räknas inte i poängen.",
  allQuestions: "Alla frågor",
  questionAria: (n, answered) => `Fråga ${n}${answered ? ", besvarad" : ""}`,
  finishTitle: "Avsluta testet?",
  allAnswered: "Du har besvarat alla frågor. Du kan inte ändra dina svar efter detta.",
  someUnanswered: (u, t, left) =>
    `${u} av ${t} frågor är ännu obesvarade${left === null ? "" : `, och ${left} återstår`}. Du kan inte ändra dina svar efter detta.`,
  keepGoing: "Fortsätt",
  finishAndSee: "Avsluta och se resultatet",
  choiceAria: (l, text) => `Alternativ ${l}: ${text}`,
  rightAnswer: "Rätt svar",
  yourAnswer: "Ditt svar",
  whyRight: (l, c) => `Varför ${l}, ${c}, är rätt`,

  timeIsUp: "Tiden är ute",
  testFinished: "Testet är klart",
  scoreTitle: (r, t) => `${r} av ${t} rätt`,
  summary: (used, minutes, u, shown) =>
    `På ${used}${minutes === null ? " utan timer" : ` av ${minutes}:00`}. ${u} obesvarade.${
      shown > 0
        ? ` Du tittade på svaret till ${shown} ${shown === 1 ? "fråga" : "frågor"}, som inte räknas.`
        : ""
    }`,
  takeNew: "Gör ett nytt test",
  setTimer: "Ställ in en timer",
  changeTimer: "Ändra timern",
  goThrough: "Gå igenom frågorna",
  onlyMissed: "Bara de jag missade",
  nothingMissed: "Inga missar. Alla svar var rätt.",
  answerShown: "Svaret visat",
  right: "Rätt",
  noAnswer: "Inget svar",
  wrong: "Fel",
  showText: "Visa texten",
};

const nb: UiText = {
  allTests: "Alle evnetester",
  startTest: "Start testen",
  timerStarts: (m) => `Tidtakeren på ${m} minutter starter når du trykker.`,

  timer: "Tidtaker",
  useTimer: "Bruk tidtaker",
  minutes: "minutter",
  wholeMinutes: (max) => `Oppgi tiden i hele minutter, fra 1 til ${max}.`,
  countsDown: "Tidtakeren teller ned fra dette og avslutter testen ved null.",
  noTimer: "Ingen tidtaker: bruk så lang tid du vil. Resultatet viser hvor lang tid du brukte.",

  question: (n) => `Spørsmål ${n}`,
  ofTotal: (t) => `av ${t}`,
  timeLeft: "Tid igjen",
  finish: "Avslutt",
  previous: "Forrige",
  showAnswer: "Vis svaret",
  hideAnswer: "Skjul svaret",
  skip: "Hopp over",
  next: "Neste",
  keys: (n, last) => `Taster: 1–${n} eller A–${last} for å velge, ← → for å flytte.`,
  shownDoesntCount: "Et spørsmål der du ser på svaret, teller ikke i poengsummen.",
  allQuestions: "Alle spørsmål",
  questionAria: (n, answered) => `Spørsmål ${n}${answered ? ", besvart" : ""}`,
  finishTitle: "Avslutte testen?",
  allAnswered: "Du har svart på alle spørsmålene. Du kan ikke endre svarene etter dette.",
  someUnanswered: (u, t, left) =>
    `${u} av ${t} spørsmål er ennå ikke besvart${left === null ? "" : `, og ${left} gjenstår`}. Du kan ikke endre svarene etter dette.`,
  keepGoing: "Fortsett",
  finishAndSee: "Avslutt og se resultatet",
  choiceAria: (l, text) => `Alternativ ${l}: ${text}`,
  rightAnswer: "Riktig svar",
  yourAnswer: "Ditt svar",
  whyRight: (l, c) => `Hvorfor ${l}, ${c}, er riktig`,

  timeIsUp: "Tiden er ute",
  testFinished: "Testen er ferdig",
  scoreTitle: (r, t) => `${r} av ${t} riktige`,
  summary: (used, minutes, u, shown) =>
    `På ${used}${minutes === null ? " uten tidtaker" : ` av ${minutes}:00`}. ${u} ubesvart.${
      shown > 0 ? ` Du så på svaret på ${shown} spørsmål, som ikke teller.` : ""
    }`,
  takeNew: "Ta en ny test",
  setTimer: "Still inn tidtaker",
  changeTimer: "Endre tidtakeren",
  goThrough: "Gå gjennom spørsmålene",
  onlyMissed: "Bare de jeg bommet på",
  nothingMissed: "Ingen bom. Alle svarene var riktige.",
  answerShown: "Svaret vist",
  right: "Riktig",
  noAnswer: "Ikke besvart",
  wrong: "Feil",
  showText: "Vis teksten",
};

const da: UiText = {
  allTests: "Alle evnetest",
  startTest: "Start testen",
  timerStarts: (m) => `Timeren på ${m} minutter starter, når du trykker.`,

  timer: "Timer",
  useTimer: "Brug timer",
  minutes: "minutter",
  wholeMinutes: (max) => `Angiv tiden i hele minutter, fra 1 til ${max}.`,
  countsDown: "Timeren tæller ned herfra og afslutter testen ved nul.",
  noTimer: "Ingen timer: brug så lang tid, du vil. Resultatet viser, hvor lang tid du brugte.",

  question: (n) => `Spørgsmål ${n}`,
  ofTotal: (t) => `af ${t}`,
  timeLeft: "Tid tilbage",
  finish: "Afslut",
  previous: "Forrige",
  showAnswer: "Vis svaret",
  hideAnswer: "Skjul svaret",
  skip: "Spring over",
  next: "Næste",
  keys: (n, last) => `Taster: 1–${n} eller A–${last} for at vælge, ← → for at flytte.`,
  shownDoesntCount: "Et spørgsmål, hvis svar du kigger på, tæller ikke med i pointene.",
  allQuestions: "Alle spørgsmål",
  questionAria: (n, answered) => `Spørgsmål ${n}${answered ? ", besvaret" : ""}`,
  finishTitle: "Afslut testen?",
  allAnswered: "Du har besvaret alle spørgsmål. Du kan ikke ændre dine svar efter dette.",
  someUnanswered: (u, t, left) =>
    `${u} af ${t} spørgsmål er endnu ikke besvaret${left === null ? "" : `, og der er ${left} tilbage`}. Du kan ikke ændre dine svar efter dette.`,
  keepGoing: "Fortsæt",
  finishAndSee: "Afslut og se resultatet",
  choiceAria: (l, text) => `Svarmulighed ${l}: ${text}`,
  rightAnswer: "Rigtigt svar",
  yourAnswer: "Dit svar",
  whyRight: (l, c) => `Hvorfor ${l}, ${c}, er rigtigt`,

  timeIsUp: "Tiden er gået",
  testFinished: "Testen er slut",
  scoreTitle: (r, t) => `${r} af ${t} rigtige`,
  summary: (used, minutes, u, shown) =>
    `På ${used}${minutes === null ? " uden timer" : ` af ${minutes}:00`}. ${u} ubesvaret.${
      shown > 0 ? ` Du kiggede på svaret til ${shown} spørgsmål, som ikke tæller med.` : ""
    }`,
  takeNew: "Tag en ny test",
  setTimer: "Indstil en timer",
  changeTimer: "Skift timeren",
  goThrough: "Gennemgå spørgsmålene",
  onlyMissed: "Kun dem, jeg ramte forkert",
  nothingMissed: "Ingen fejl. Alle svar var rigtige.",
  answerShown: "Svaret vist",
  right: "Rigtigt",
  noAnswer: "Intet svar",
  wrong: "Forkert",
  showText: "Vis teksten",
};

const is: UiText = {
  allTests: "Öll hæfnispróf",
  startTest: "Hefja prófið",
  timerStarts: (m) => `${m} mínútna tímamælirinn fer af stað þegar þú ýtir.`,

  timer: "Tímamælir",
  useTimer: "Nota tímamæli",
  minutes: "mínútur",
  wholeMinutes: (max) => `Gefðu tímann upp í heilum mínútum, frá 1 til ${max}.`,
  countsDown: "Tímamælirinn telur niður frá þessu og lýkur prófinu við núll.",
  noTimer:
    "Enginn tímamælir: taktu þann tíma sem þú vilt. Niðurstöðurnar sýna hve langan tíma þú tókst.",

  question: (n) => `Spurning ${n}`,
  ofTotal: (t) => `af ${t}`,
  timeLeft: "Tími eftir",
  finish: "Ljúka",
  previous: "Fyrri",
  showAnswer: "Sýna svar",
  hideAnswer: "Fela svar",
  skip: "Sleppa",
  next: "Næsta",
  keys: (n, last) => `Lyklar: 1–${n} eða A–${last} til að velja, ← → til að fara á milli.`,
  shownDoesntCount: "Spurning sem þú skoðar svarið við telst ekki með í stigunum.",
  allQuestions: "Allar spurningar",
  questionAria: (n, answered) => `Spurning ${n}${answered ? ", svarað" : ""}`,
  finishTitle: "Ljúka prófinu?",
  allAnswered: "Þú hefur svarað öllum spurningunum. Þú getur ekki breytt svörunum eftir þetta.",
  someUnanswered: (u, t, left) =>
    `${u} af ${t} spurningum er enn ósvarað${left === null ? "" : `, og ${left} er eftir`}. Þú getur ekki breytt svörunum eftir þetta.`,
  keepGoing: "Halda áfram",
  finishAndSee: "Ljúka og sjá niðurstöður",
  choiceAria: (l, text) => `Valkostur ${l}: ${text}`,
  rightAnswer: "Rétt svar",
  yourAnswer: "Þitt svar",
  whyRight: (l, c) => `Af hverju ${l}, ${c}, er rétt`,

  timeIsUp: "Tíminn er búinn",
  testFinished: "Prófinu er lokið",
  scoreTitle: (r, t) => `${r} af ${t} rétt`,
  summary: (used, minutes, u, shown) =>
    `Á ${used}${minutes === null ? " án tímamælis" : ` af ${minutes}:00`}. ${u} ósvarað.${
      shown > 0 ? ` Þú skoðaðir svarið við ${shown} spurningum, sem teljast ekki með.` : ""
    }`,
  takeNew: "Taka nýtt próf",
  setTimer: "Stilla tímamæli",
  changeTimer: "Breyta tímamælinum",
  goThrough: "Fara yfir spurningarnar",
  onlyMissed: "Aðeins þær sem ég missti af",
  nothingMissed: "Engar villur. Öll svörin voru rétt.",
  answerShown: "Svar skoðað",
  right: "Rétt",
  noAnswer: "Ekkert svar",
  wrong: "Rangt",
  showText: "Sýna textann",
};

const de: UiText = {
  allTests: "Alle Eignungstests",
  startTest: "Test starten",
  timerStarts: (m) => `Der ${m}-Minuten-Timer startet, wenn du klickst.`,

  timer: "Timer",
  useTimer: "Timer verwenden",
  minutes: "Minuten",
  wholeMinutes: (max) => `Gib die Zeit in ganzen Minuten an, von 1 bis ${max}.`,
  countsDown: "Der Timer zählt von hier herunter und beendet den Test bei null.",
  noTimer:
    "Kein Timer: Nimm dir so viel Zeit, wie du willst. Das Ergebnis zeigt, wie lange du gebraucht hast.",

  question: (n) => `Frage ${n}`,
  ofTotal: (t) => `von ${t}`,
  timeLeft: "Verbleibende Zeit",
  finish: "Beenden",
  previous: "Zurück",
  showAnswer: "Antwort zeigen",
  hideAnswer: "Antwort ausblenden",
  skip: "Überspringen",
  next: "Weiter",
  keys: (n, last) => `Tasten: 1–${n} oder A–${last} zum Wählen, ← → zum Wechseln.`,
  shownDoesntCount: "Eine Frage, deren Antwort du dir ansiehst, zählt nicht zur Punktzahl.",
  allQuestions: "Alle Fragen",
  questionAria: (n, answered) => `Frage ${n}${answered ? ", beantwortet" : ""}`,
  finishTitle: "Test beenden?",
  allAnswered:
    "Du hast alle Fragen beantwortet. Danach kannst du deine Antworten nicht mehr ändern.",
  someUnanswered: (u, t, left) =>
    `${u} von ${t} Fragen sind noch unbeantwortet${left === null ? "" : `, und es bleiben noch ${left}`}. Danach kannst du deine Antworten nicht mehr ändern.`,
  keepGoing: "Weitermachen",
  finishAndSee: "Beenden und Ergebnis sehen",
  choiceAria: (l, text) => `Antwort ${l}: ${text}`,
  rightAnswer: "Richtige Antwort",
  yourAnswer: "Deine Antwort",
  whyRight: (l, c) => `Warum ${l}, ${c}, richtig ist`,

  timeIsUp: "Die Zeit ist um",
  testFinished: "Test beendet",
  scoreTitle: (r, t) => `${r} von ${t} richtig`,
  summary: (used, minutes, u, shown) =>
    `In ${used}${minutes === null ? " ohne Timer" : ` von ${minutes}:00`}. ${u} unbeantwortet.${
      shown > 0
        ? ` Du hast dir die Antwort auf ${shown} ${shown === 1 ? "Frage" : "Fragen"} angesehen, die nicht zählen.`
        : ""
    }`,
  takeNew: "Neuen Test machen",
  setTimer: "Timer einstellen",
  changeTimer: "Timer ändern",
  goThrough: "Fragen durchgehen",
  onlyMissed: "Nur die falsch beantworteten",
  nothingMissed: "Keine Fehler. Alle Antworten waren richtig.",
  answerShown: "Antwort angesehen",
  right: "Richtig",
  noAnswer: "Keine Antwort",
  wrong: "Falsch",
  showText: "Text zeigen",
};

const es: UiText = {
  allTests: "Todas las pruebas de aptitud",
  startTest: "Empezar la prueba",
  timerStarts: (m) => `El temporizador de ${m} minutos empieza al pulsar.`,

  timer: "Temporizador",
  useTimer: "Usar temporizador",
  minutes: "minutos",
  wholeMinutes: (max) => `Indica el tiempo en minutos enteros, de 1 a ${max}.`,
  countsDown: "El temporizador cuenta hacia atrás desde aquí y termina la prueba al llegar a cero.",
  noTimer:
    "Sin temporizador: tómate el tiempo que quieras. Los resultados muestran cuánto tardaste.",

  question: (n) => `Pregunta ${n}`,
  ofTotal: (t) => `de ${t}`,
  timeLeft: "Tiempo restante",
  finish: "Terminar",
  previous: "Anterior",
  showAnswer: "Ver respuesta",
  hideAnswer: "Ocultar respuesta",
  skip: "Saltar",
  next: "Siguiente",
  keys: (n, last) => `Teclas: 1–${n} o A–${last} para elegir, ← → para moverte.`,
  shownDoesntCount: "Una pregunta cuya respuesta miras no cuenta en la puntuación.",
  allQuestions: "Todas las preguntas",
  questionAria: (n, answered) => `Pregunta ${n}${answered ? ", respondida" : ""}`,
  finishTitle: "¿Terminar la prueba?",
  allAnswered: "Has respondido todas las preguntas. Después no podrás cambiar tus respuestas.",
  someUnanswered: (u, t, left) =>
    `${u} de ${t} preguntas aún no tienen respuesta${left === null ? "" : `, y quedan ${left}`}. Después no podrás cambiar tus respuestas.`,
  keepGoing: "Seguir",
  finishAndSee: "Terminar y ver resultados",
  choiceAria: (l, text) => `Opción ${l}: ${text}`,
  rightAnswer: "Respuesta correcta",
  yourAnswer: "Tu respuesta",
  whyRight: (l, c) => `Por qué ${l}, ${c}, es correcta`,

  timeIsUp: "Se acabó el tiempo",
  testFinished: "Prueba terminada",
  scoreTitle: (r, t) => `${r} de ${t} correctas`,
  summary: (used, minutes, u, shown) =>
    `En ${used}${minutes === null ? " sin temporizador" : ` de ${minutes}:00`}. ${u} sin responder.${
      shown > 0
        ? ` Miraste la respuesta de ${shown} ${shown === 1 ? "pregunta, que no cuenta" : "preguntas, que no cuentan"}.`
        : ""
    }`,
  takeNew: "Hacer una prueba nueva",
  setTimer: "Poner temporizador",
  changeTimer: "Cambiar el temporizador",
  goThrough: "Revisar las preguntas",
  onlyMissed: "Solo las que fallé",
  nothingMissed: "Ningún fallo. Todas las respuestas eran correctas.",
  answerShown: "Respuesta vista",
  right: "Correcta",
  noAnswer: "Sin respuesta",
  wrong: "Incorrecta",
  showText: "Ver el texto",
};

const fr: UiText = {
  allTests: "Tous les tests d'aptitude",
  startTest: "Commencer le test",
  timerStarts: (m) => `Le minuteur de ${m} minutes démarre quand vous cliquez.`,

  timer: "Minuteur",
  useTimer: "Utiliser un minuteur",
  minutes: "minutes",
  wholeMinutes: (max) => `Indiquez le temps en minutes entières, de 1 à ${max}.`,
  countsDown: "Le minuteur décompte à partir de là et termine le test à zéro.",
  noTimer:
    "Pas de minuteur : prenez le temps qu'il vous faut. Les résultats indiquent le temps passé.",

  question: (n) => `Question ${n}`,
  ofTotal: (t) => `sur ${t}`,
  timeLeft: "Temps restant",
  finish: "Terminer",
  previous: "Précédente",
  showAnswer: "Voir la réponse",
  hideAnswer: "Masquer la réponse",
  skip: "Passer",
  next: "Suivante",
  keys: (n, last) => `Touches : 1–${n} ou A–${last} pour choisir, ← → pour naviguer.`,
  shownDoesntCount: "Une question dont vous regardez la réponse ne compte pas dans le score.",
  allQuestions: "Toutes les questions",
  questionAria: (n, answered) => `Question ${n}${answered ? ", répondue" : ""}`,
  finishTitle: "Terminer le test ?",
  allAnswered:
    "Vous avez répondu à toutes les questions. Vous ne pourrez plus modifier vos réponses ensuite.",
  someUnanswered: (u, t, left) =>
    `${u} question${u === 1 ? "" : "s"} sur ${t} ${u === 1 ? "n'a" : "n'ont"} pas encore de réponse${left === null ? "" : `, et il reste ${left}`}. Vous ne pourrez plus modifier vos réponses ensuite.`,
  keepGoing: "Continuer",
  finishAndSee: "Terminer et voir les résultats",
  choiceAria: (l, text) => `Choix ${l} : ${text}`,
  rightAnswer: "Bonne réponse",
  yourAnswer: "Votre réponse",
  whyRight: (l, c) => `Pourquoi ${l}, ${c}, est la bonne réponse`,

  timeIsUp: "Le temps est écoulé",
  testFinished: "Test terminé",
  scoreTitle: (r, t) => `${r} sur ${t} justes`,
  summary: (used, minutes, u, shown) =>
    `En ${used}${minutes === null ? " sans minuteur" : ` sur ${minutes}:00`}. ${u} sans réponse.${
      shown > 0
        ? ` Vous avez regardé la réponse de ${shown} question${shown === 1 ? ", qui ne compte" : "s, qui ne comptent"} pas.`
        : ""
    }`,
  takeNew: "Faire un nouveau test",
  setTimer: "Régler un minuteur",
  changeTimer: "Changer le minuteur",
  goThrough: "Revoir les questions",
  onlyMissed: "Seulement celles que j'ai manquées",
  nothingMissed: "Aucune erreur. Toutes les réponses étaient justes.",
  answerShown: "Réponse vue",
  right: "Juste",
  noAnswer: "Sans réponse",
  wrong: "Faux",
  showText: "Voir le texte",
};

export const UI_TEXT: Record<Lang, UiText> = { en, fi, sv, nb, da, is, de, es, fr };
export const UI_EN = en;
