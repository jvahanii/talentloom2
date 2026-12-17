import type { ReadingText } from "./types";

export const de: ReadingText = {
  label: "Sprachliches Denken",
  title: "Übungstest Leseverständnis",
  intro:
    "Lies einen kurzen Text und entscheide dann bei jeder Aussage: Ist sie wahr, falsch, oder lässt sich das aus dem Text nicht sagen? So prüfen Eignungstests oft genaues Lesen.",
  facts: (p, s) => [
    `${p} kurze Texte, ${s} Aussagen`,
    "Wahr, Falsch oder Nicht entscheidbar",
    "Jede Antwort erklärt",
    "Keine Anmeldung, nichts wird gespeichert",
  ],
  timerHint: (m) => `${m} Minuten sind etwa eine Minute pro Aussage.`,
  answersHeading: "Die drei Antworten",
  verdicts: ["Wahr", "Falsch", "Nicht entscheidbar"],
  meanings: [
    "Der Text sagt es, oder es folgt aus dem, was der Text sagt.",
    "Der Text sagt etwas, das ihr widerspricht.",
    "Der Text gibt nicht genug her, um es in die eine oder andere Richtung zu entscheiden.",
  ],
  tipsHeading: "Tipps",
  tips: [
    "Halte dich nur an den Text, nicht an das, was du weißt oder was wahrscheinlich klingt.",
    "Achte auf kleine Wörter: „nur“, „alle“, „die meisten“, „mindestens“. Ein Wort kann eine Aussage falsch machen.",
    "Ein Grund oder eine Folge, die der Text nicht nennt, ist „Nicht entscheidbar“, auch wenn sie plausibel klingt.",
  ],
  statementLabel: "Aussage",
  question: "Ist die Aussage wahr, falsch, oder lässt sich das aus dem Text nicht sagen?",
  byText: "Nach Text",

  passages: {
    ferry: {
      title: "Ein neuer Fährfahrplan",
      paragraphs: [
        "Ab dem 1. März fährt die Fähre zwischen Lindvik und der Insel Sorö werktags alle 40 Minuten statt einmal pro Stunde. Die erste Abfahrt in Lindvik ist weiterhin um 6:20 Uhr. Am Wochenende behält die Fähre ihren Stundentakt bei.",
        "Die Änderung folgt auf eine Umfrage, in der die meisten Inselbewohner angaben, zur Arbeit aufs Festland zu fahren. Vor dem 1. März gekaufte Fahrkarten bleiben bis Ende April gültig. Die Fährgesellschaft hat noch nicht entschieden, ob der dichtere Takt nach dem Sommer bleibt.",
      ],
    },
    plants: {
      title: "Pflanzen in Besprechungsräumen",
      paragraphs: [
        "Nordbyte, ein Softwareunternehmen mit 120 Beschäftigten, stellte drei Monate lang Pflanzen in die Hälfte seiner Besprechungsräume. Danach bewerteten die Beschäftigten jeden Raum, den sie genutzt hatten.",
        "Die Räume mit Pflanzen erhielten bessere Bewertungen für Behaglichkeit, aber es gab keinen Unterschied darin, wie produktiv die Leute ihre Besprechungen fanden. Der Facility Manager des Unternehmens wies darauf hin, dass die Räume mit Pflanzen auch die mit Fenstern waren. Nordbyte will nun im nächsten Jahr auch die übrigen Räume mit Pflanzen ausstatten.",
      ],
    },
    library: {
      title: "Längere Öffnungszeiten der Bibliothek",
      paragraphs: [
        "Die Stadtbibliothek Kallio testet in diesem Herbst längere Öffnungszeiten. Von September bis November bleibt sie dienstags und donnerstags bis 22:00 Uhr geöffnet, zwei Stunden länger als bisher.",
        "Nach 20:00 Uhr ist kein Personal im Dienst: Besucher kommen mit ihrem Bibliotheksausweis hinein und leihen Bücher an Selbstbedienungsautomaten aus. Kinder unter 15 Jahren dürfen nach 20:00 Uhr nur mit einem Erwachsenen bleiben. Wenn der Versuch genug Besucher anzieht, beantragt die Bibliothek Mittel, um die längeren Öffnungszeiten dauerhaft einzuführen.",
      ],
    },
    cycling: {
      title: "Ein Bonus fürs Radfahren zur Arbeit",
      paragraphs: [
        "Ab diesem Jahr zahlt Vireo Beschäftigten, die an mindestens zehn Arbeitstagen im Monat mit dem Rad zur Arbeit kommen, einen monatlichen Bonus von 20 Euro. Die Beschäftigten erfassen ihre Fahrten in der Reise-App des Unternehmens. Für Monate, in denen jemand überwiegend von zu Hause arbeitet, wird der Bonus nicht gezahlt.",
        "In den ersten drei Monaten erhielten 46 Beschäftigte den Bonus mindestens einmal. Laut Vireo soll das Programm die Gesundheit fördern und die Kosten für Autostellplätze senken.",
      ],
    },
    rye: {
      title: "Ein neues Roggenbrot",
      paragraphs: [
        "Die Bäckerei Mäkinen hat das Rezept ihres Roggenbrots geändert. Das neue Brot enthält weniger Salz: 1,1 Gramm pro 100 Gramm statt bisher 1,4. Damit der Geschmack erhalten bleibt, lassen die Bäcker den Teig jetzt länger gehen. Der Preis bleibt gleich.",
        "Bei einer Verkostung im Laden bevorzugten 30 von 50 Kunden das neue Brot, 12 das alte, und 8 konnten keinen Unterschied feststellen.",
      ],
    },
    remote: {
      title: "Arbeiten von zu Hause",
      paragraphs: [
        "Bei Pellava dürfen die Beschäftigten nach Absprache mit ihrer Führungskraft bis zu drei Tage pro Woche von zu Hause arbeiten. Neue Beschäftigte arbeiten ihren gesamten ersten Monat im Büro, damit sie ihr Team kennenlernen.",
        "Jedes Team trifft sich mittwochs im Büro. Beschäftigte, die mehr als 100 Kilometer vom Büro entfernt wohnen, können mit der Personalabteilung andere Regelungen vereinbaren.",
      ],
    },
    lake: {
      title: "Die Wasserqualität im See",
      paragraphs: [
        "Jeden Sommer messen Freiwillige das Wasser an sechs Badestellen rund um den Tuuli-See. In diesem Jahr war das Wasser im Juni an allen sechs Stellen klar genug zum Baden. Im Juli mussten zwei Badestellen wegen Blaualgen eine Woche lang geschlossen werden.",
        "Algen wachsen in warmem Wasser schneller, und der Juli war der wärmste Monat des Sommers. Die Stadt hat die Anwohner gebeten, Rasenflächen in Ufernähe nicht zu düngen.",
      ],
    },
    train: {
      title: "Zugfahrkarten",
      paragraphs: [
        "Seit Mai können Reisende im Regionalzug Fahrkarten nur noch in der App oder am Automaten im Bahnhof kaufen; im Zug werden keine Fahrkarten mehr verkauft. Reisende über 65 können weiterhin beim Zugbegleiter eine Fahrkarte kaufen, wenn sie mit Karte zahlen.",
        "Eine Einzelfahrkarte kostet in der App 4,50 Euro und am Automaten 5,00 Euro. Monatskarten gibt es nur in der App.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Ab dem 1. März fährt die Fähre werktags häufiger als vorher.",
      why: "Sie fährt alle 40 Minuten statt einmal pro Stunde, also häufiger.",
    },
    ferry2: {
      text: "Ab dem 1. März fährt die Fähre am Wochenende alle 40 Minuten.",
      why: "Am Wochenende behält die Fähre ihren Stundentakt bei.",
    },
    ferry3: {
      text: "Der dichtere Takt an Werktagen endet nach dem Sommer.",
      why: "Die Gesellschaft hat noch nicht entschieden, also lässt der Text nicht erkennen, ob er endet oder bleibt.",
    },
    ferry4: {
      text: "Eine im Februar gekaufte Fahrkarte kann man im Mai noch benutzen.",
      why: "Vor dem 1. März gekaufte Fahrkarten gelten nur bis Ende April.",
    },
    plants1: {
      text: "Die Beschäftigten fanden die Räume mit Pflanzen behaglicher.",
      why: "Die Räume mit Pflanzen erhielten bessere Bewertungen für Behaglichkeit.",
    },
    plants2: {
      text: "Besprechungen in den Räumen mit Pflanzen kamen den Beschäftigten produktiver vor.",
      why: "Es gab keinen Unterschied darin, wie produktiv die Leute ihre Besprechungen fanden.",
    },
    plants3: {
      text: "Die Pflanzen sind der Grund, warum die Räume als behaglicher bewertet wurden.",
      why: "Die Räume mit Pflanzen hatten auch Fenster, also lässt der Text nicht erkennen, ob die Pflanzen oder die Fenster den Unterschied machten.",
    },
    plants4: {
      text: "Nordbyte hat mehr als 100 Beschäftigte.",
      why: "Das Unternehmen hat 120 Beschäftigte.",
    },
    library1: {
      text: "Während des Versuchs schließt die Bibliothek dienstags um 22:00 Uhr.",
      why: "Von September bis November ist sie dienstags und donnerstags bis 22:00 Uhr geöffnet.",
    },
    library2: {
      text: "Derzeit schließt die Bibliothek donnerstags um 20:00 Uhr.",
      why: "22:00 Uhr ist zwei Stunden später als bisher, also schließt sie derzeit um 20:00 Uhr.",
    },
    library3: {
      text: "Ein 14-Jähriger darf an einem Donnerstag im Oktober um 21:00 Uhr allein in der Bibliothek sein.",
      why: "Kinder unter 15 Jahren dürfen nach 20:00 Uhr nur mit einem Erwachsenen bleiben.",
    },
    library4: {
      text: "Die längeren Öffnungszeiten werden dauerhaft eingeführt.",
      why: "Das hängt von den Besucherzahlen und von Mitteln ab, die die Bibliothek beantragen will; der Text sagt nicht, wie es ausgeht.",
    },
    cycling1: {
      text: "Wer einen Monat überwiegend im Büro arbeitet und in diesem Monat an zwölf Tagen mit dem Rad kommt, erhält den Bonus.",
      why: "Zwölf Tage sind mindestens zehn, und die Person hat nicht überwiegend von zu Hause gearbeitet.",
    },
    cycling2: {
      text: "Der Bonus beträgt 20 Euro für jeden Tag, an dem jemand mit dem Rad zur Arbeit kommt.",
      why: "Der Bonus beträgt 20 Euro im Monat, nicht pro Tag.",
    },
    cycling3: {
      text: "Seit Beginn des Programms fahren weniger Beschäftigte mit dem Auto zur Arbeit.",
      why: "Niedrigere Stellplatzkosten sind ein Ziel des Programms, aber der Text sagt nichts darüber, ob weniger Auto gefahren wird.",
    },
    cycling4: {
      text: "Die Kosten für Autostellplätze zu senken ist eines der Ziele des Programms.",
      why: "Laut Vireo soll das Programm die Kosten für Autostellplätze senken.",
    },
    rye1: {
      text: "Das neue Roggenbrot enthält weniger Salz als das alte.",
      why: "Es enthält 1,1 Gramm Salz pro 100 Gramm statt bisher 1,4.",
    },
    rye2: {
      text: "Die meisten Kunden bei der Verkostung bevorzugten das alte Brot.",
      why: "Nur 12 von 50 bevorzugten das alte Brot; 30 bevorzugten das neue.",
    },
    rye3: {
      text: "Das neue Brot kostet mehr als das alte.",
      why: "Der Preis bleibt gleich.",
    },
    rye4: {
      text: "Die längere Teigführung macht das Brot gesünder.",
      why: "Laut Text erhält das längere Gehenlassen den Geschmack; über Gesundheit sagt er nichts.",
    },
    remote1: {
      text: "Neue Beschäftigte dürfen in ihrer zweiten Woche von zu Hause arbeiten.",
      why: "Neue Beschäftigte arbeiten ihren gesamten ersten Monat im Büro.",
    },
    remote2: {
      text: "Wer 150 Kilometer vom Büro entfernt wohnt, darf vier Tage pro Woche von zu Hause arbeiten.",
      why: "Solche Beschäftigten können mit der Personalabteilung andere Regelungen vereinbaren, aber der Text sagt nicht, wie diese aussehen können.",
    },
    remote3: {
      text: "Von den Teammitgliedern wird erwartet, dass sie mittwochs im Büro sind.",
      why: "Jedes Team trifft sich mittwochs im Büro.",
    },
    remote4: {
      text: "Mit Zustimmung der Führungskraft dürfen Beschäftigte drei Tage pro Woche von zu Hause arbeiten.",
      why: "Die Beschäftigten dürfen nach Absprache mit ihrer Führungskraft bis zu drei Tage pro Woche von zu Hause arbeiten.",
    },
    lake1: {
      text: "Alle sechs Badestellen waren den ganzen Juli geöffnet.",
      why: "Zwei Badestellen waren im Juli eine Woche lang geschlossen.",
    },
    lake2: {
      text: "In diesem Jahr war der Juli wärmer als der Juni.",
      why: "Der Juli war der wärmste Monat des Sommers, also war er wärmer als der Juni.",
    },
    lake3: {
      text: "Dünger von Rasenflächen hat die Algen im Juli verursacht.",
      why: "Die Stadt bittet die Anwohner, nicht zu düngen, aber der Text sagt nicht, was die diesjährigen Algen verursacht hat.",
    },
    lake4: {
      text: "Das Wasser an den Badestellen wird von Freiwilligen gemessen.",
      why: "Jeden Sommer messen Freiwillige das Wasser an den sechs Badestellen.",
    },
    train1: {
      text: "Ein 70-jähriger Reisender kann im Zug eine Fahrkarte kaufen und bar bezahlen.",
      why: "Reisende über 65 können beim Zugbegleiter nur kaufen, wenn sie mit Karte zahlen.",
    },
    train2: {
      text: "Eine Einzelfahrkarte ist in der App günstiger als am Automaten.",
      why: "Sie kostet in der App 4,50 Euro und am Automaten 5,00 Euro.",
    },
    train3: {
      text: "Eine Monatskarte kann man am Automaten im Bahnhof kaufen.",
      why: "Monatskarten gibt es nur in der App.",
    },
    train4: {
      text: "Die meisten Reisenden kaufen ihre Fahrkarten inzwischen in der App.",
      why: "Der Text nennt keine Zahlen dazu, wie die Reisenden ihre Fahrkarten kaufen.",
    },
  },
};
