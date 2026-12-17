import type { ReadingText } from "./types";

export const da: ReadingText = {
  label: "Sproglig ræsonnement",
  title: "Øvetest i læseforståelse",
  intro:
    "Læs en kort tekst, og afgør så for hvert udsagn: er det sandt, falsk, eller kan du ikke sige det ud fra teksten? Sådan tester evnetest ofte omhyggelig læsning.",
  facts: (p, s) => [
    `${p} korte tekster, ${s} udsagn`,
    "Sandt, Falsk eller Kan ikke afgøres",
    "Hvert svar forklares",
    "Intet login, intet gemmes",
  ],
  timerHint: (m) => `${m} minutter er cirka et minut pr. udsagn.`,
  answersHeading: "De tre svar",
  verdicts: ["Sandt", "Falsk", "Kan ikke afgøres"],
  meanings: [
    "Teksten siger det, eller det følger af det, teksten siger.",
    "Teksten siger noget, der modsiger det.",
    "Teksten giver ikke nok til at afgøre det hverken den ene eller den anden vej.",
  ],
  tipsHeading: "Tips",
  tips: [
    "Gå kun efter teksten, ikke efter hvad du ved, eller hvad der virker sandsynligt.",
    "Læg mærke til små ord: »kun«, »alle«, »de fleste«, »mindst«. Et enkelt ord kan gøre et udsagn falsk.",
    "En årsag eller følge, som teksten ikke nævner, er »Kan ikke afgøres«, også når den lyder rimelig.",
  ],
  statementLabel: "Udsagn",
  question: "Er udsagnet sandt, falsk, eller kan du ikke sige det ud fra teksten?",
  byText: "Pr. tekst",

  passages: {
    ferry: {
      title: "En ny færgekøreplan",
      paragraphs: [
        "Fra 1. marts sejler færgen mellem Lindvik og øen Sorö hvert 40. minut på hverdage i stedet for hver time. Den første afgang fra Lindvik er stadig kl. 6.20. I weekenderne beholder færgen sin køreplan med afgang hver time.",
        "Ændringen følger en undersøgelse, hvor de fleste af øens beboere sagde, at de rejser til arbejde på fastlandet. Billetter købt før 1. marts gælder til udgangen af april. Færgeselskabet har ikke besluttet, om de hyppigere afgange fortsætter efter sommeren.",
      ],
    },
    plants: {
      title: "Planter i mødelokaler",
      paragraphs: [
        "Nordbyte, en softwarevirksomhed med 120 ansatte, satte planter i halvdelen af sine mødelokaler i tre måneder. Derefter vurderede de ansatte hvert lokale, de havde brugt.",
        "Lokalerne med planter fik bedre vurderinger for komfort, men der var ingen forskel på, hvor produktive folk syntes, deres møder var. Virksomhedens facility manager bemærkede, at lokalerne med planter også var dem med vinduer. Nordbyte planlægger nu at sætte planter i de øvrige lokaler næste år.",
      ],
    },
    library: {
      title: "Længere åbningstider på biblioteket",
      paragraphs: [
        "Kallio Bibliotek vil i efteråret afprøve længere åbningstider. Fra september til november holder det åbent til kl. 22.00 om tirsdagen og torsdagen, to timer længere end nu.",
        "Efter kl. 20.00 er der intet personale: de besøgende kommer ind med deres lånerkort og låner bøger i selvbetjeningsautomater. Børn under 15 år må kun blive efter kl. 20.00 sammen med en voksen. Hvis forsøget tiltrækker nok besøgende, vil biblioteket søge midler til at gøre de længere åbningstider permanente.",
      ],
    },
    cycling: {
      title: "En bonus for at cykle på arbejde",
      paragraphs: [
        "Fra i år betaler Vireo en månedlig bonus på 20 euro til ansatte, der cykler på arbejde mindst ti arbejdsdage om måneden. De ansatte registrerer deres ture i virksomhedens rejseapp. Bonussen udbetales ikke for måneder, hvor den ansatte mest arbejder hjemmefra.",
        "I de første tre måneder fik 46 ansatte bonussen mindst én gang. Vireo siger, at ordningen skal forbedre sundheden og mindske udgifterne til bilparkering.",
      ],
    },
    rye: {
      title: "Et nyt rugbrød",
      paragraphs: [
        "Mäkinens Bageri har ændret opskriften på sit rugbrød. Det nye brød har mindre salt: 1,1 gram pr. 100 gram, ned fra 1,4. For at bevare smagen lader bagerne nu dejen hæve længere. Prisen er den samme.",
        "Ved en smagsprøve i butikken foretrak 30 af 50 kunder det nye brød, 12 foretrak det gamle, og 8 kunne ikke smage forskel.",
      ],
    },
    remote: {
      title: "Hjemmearbejde",
      paragraphs: [
        "Hos Pellava må de ansatte arbejde hjemmefra op til tre dage om ugen efter aftale med deres leder. Nyansatte arbejder på kontoret hele deres første måned, så de lærer deres team at kende.",
        "Hvert team mødes på kontoret om onsdagen. Ansatte, der bor mere end 100 kilometer fra kontoret, kan aftale andre ordninger med HR.",
      ],
    },
    lake: {
      title: "Vandkvaliteten i søen",
      paragraphs: [
        "Hver sommer måler frivillige vandet ved seks badestrande rundt om søen Tuuli. I år var vandet klart nok til badning ved alle seks strande i juni. I juli måtte to strande lukkes i en uge på grund af blågrønalger.",
        "Alger vokser hurtigere i varmt vand, og juli var sommerens varmeste måned. Kommunen har bedt borgerne om ikke at gøde plæner tæt på bredden.",
      ],
    },
    train: {
      title: "Togbilletter",
      paragraphs: [
        "Siden maj har rejsende med regionaltoget kun kunnet købe billetter i appen eller i automaten på stationen; der sælges ikke længere billetter om bord. Rejsende over 65 år kan stadig købe billet hos togføreren, hvis de betaler med kort.",
        "En enkeltbillet koster 4,50 euro i appen og 5,00 euro i automaten. Månedskort sælges kun i appen.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Fra 1. marts sejler færgen oftere på hverdage end før.",
      why: "Den sejler hvert 40. minut i stedet for hver time, altså oftere.",
    },
    ferry2: {
      text: "Fra 1. marts sejler færgen hvert 40. minut i weekenderne.",
      why: "I weekenderne beholder færgen sin køreplan med afgang hver time.",
    },
    ferry3: {
      text: "De hyppigere afgange på hverdage stopper efter sommeren.",
      why: "Selskabet har ikke besluttet sig endnu, så teksten kan ikke sige, om de stopper eller fortsætter.",
    },
    ferry4: {
      text: "En billet købt i februar kan stadig bruges i maj.",
      why: "Billetter købt før 1. marts gælder kun til udgangen af april.",
    },
    plants1: {
      text: "De ansatte vurderede lokalerne med planter som mere komfortable.",
      why: "Lokalerne med planter fik bedre vurderinger for komfort.",
    },
    plants2: {
      text: "Møder i lokalerne med planter føltes mere produktive for de ansatte.",
      why: "Der var ingen forskel på, hvor produktive folk syntes, deres møder var.",
    },
    plants3: {
      text: "Planterne er grunden til, at lokalerne fik bedre vurderinger for komfort.",
      why: "Lokalerne med planter havde også vinduer, så teksten kan ikke sige, om det var planterne eller vinduerne, der gjorde forskellen.",
    },
    plants4: {
      text: "Nordbyte har mere end 100 ansatte.",
      why: "Virksomheden har 120 ansatte.",
    },
    library1: {
      text: "Under forsøget lukker biblioteket kl. 22.00 om tirsdagen.",
      why: "Fra september til november holder det åbent til kl. 22.00 om tirsdagen og torsdagen.",
    },
    library2: {
      text: "I dag lukker biblioteket kl. 20.00 om torsdagen.",
      why: "22.00 er to timer senere end nu, så i dag lukker det kl. 20.00.",
    },
    library3: {
      text: "En 14-årig må være alene på biblioteket kl. 21.00 en torsdag i oktober.",
      why: "Børn under 15 år må kun blive efter kl. 20.00 sammen med en voksen.",
    },
    library4: {
      text: "De længere åbningstider bliver permanente.",
      why: "Det afhænger af de besøgende og af midler, som biblioteket vil søge; teksten siger ikke, hvordan det går.",
    },
    cycling1: {
      text: "En ansat, der er på kontoret det meste af en måned og cykler på arbejde tolv dage den måned, får bonussen.",
      why: "Tolv dage er mindst ti, og den ansatte arbejdede ikke mest hjemmefra.",
    },
    cycling2: {
      text: "Bonussen er 20 euro for hver dag, en ansat cykler på arbejde.",
      why: "Bonussen er 20 euro om måneden, ikke om dagen.",
    },
    cycling3: {
      text: "Færre ansatte kører i bil på arbejde, siden ordningen startede.",
      why: "Lavere parkeringsudgifter er et mål med ordningen, men teksten siger intet om, hvorvidt bilkørslen er faldet.",
    },
    cycling4: {
      text: "At mindske udgifterne til bilparkering er et af målene med ordningen.",
      why: "Vireo siger, at ordningen skal mindske udgifterne til bilparkering.",
    },
    rye1: {
      text: "Det nye rugbrød indeholder mindre salt end det gamle.",
      why: "Det har 1,1 gram salt pr. 100 gram, ned fra 1,4.",
    },
    rye2: {
      text: "De fleste kunder ved smagsprøven foretrak det gamle brød.",
      why: "Kun 12 af 50 foretrak det gamle brød; 30 foretrak det nye.",
    },
    rye3: {
      text: "Det nye brød koster mere end det gamle.",
      why: "Prisen er den samme.",
    },
    rye4: {
      text: "Den længere hævning gør brødet sundere.",
      why: "Teksten siger, at den længere hævning bevarer smagen; om sundhed siger den intet.",
    },
    remote1: {
      text: "En nyansat må arbejde hjemmefra i sin anden uge.",
      why: "Nyansatte arbejder på kontoret hele deres første måned.",
    },
    remote2: {
      text: "En ansat, der bor 150 kilometer fra kontoret, må arbejde hjemmefra fire dage om ugen.",
      why: "En sådan ansat kan aftale andre ordninger med HR, men teksten siger ikke, hvad de ordninger kan være.",
    },
    remote3: {
      text: "Teammedlemmerne forventes at være på kontoret om onsdagen.",
      why: "Hvert team mødes på kontoret om onsdagen.",
    },
    remote4: {
      text: "Efter aftale med sin leder må en ansat arbejde hjemmefra tre dage om ugen.",
      why: "De ansatte må arbejde hjemmefra op til tre dage om ugen efter aftale med deres leder.",
    },
    lake1: {
      text: "Alle seks strande var åbne hele juli.",
      why: "To strande var lukket i en uge i juli.",
    },
    lake2: {
      text: "I år var juli varmere end juni.",
      why: "Juli var sommerens varmeste måned, så den var varmere end juni.",
    },
    lake3: {
      text: "Gødning fra plæner forårsagede algerne i juli.",
      why: "Kommunen beder borgerne om ikke at gøde, men teksten siger ikke, hvad der forårsagede årets alger.",
    },
    lake4: {
      text: "Vandet ved strandene måles af frivillige.",
      why: "Hver sommer måler frivillige vandet ved de seks strande.",
    },
    train1: {
      text: "En 70-årig rejsende kan købe billet om bord og betale kontant.",
      why: "Rejsende over 65 år kan kun købe billet hos togføreren, hvis de betaler med kort.",
    },
    train2: {
      text: "En enkeltbillet koster mindre i appen end i automaten.",
      why: "Den koster 4,50 euro i appen og 5,00 euro i automaten.",
    },
    train3: {
      text: "Et månedskort kan købes i automaten på stationen.",
      why: "Månedskort sælges kun i appen.",
    },
    train4: {
      text: "De fleste rejsende køber nu deres billetter i appen.",
      why: "Teksten giver ingen tal for, hvordan de rejsende køber deres billetter.",
    },
  },
};
