import type { ReadingText } from "./types";

export const nb: ReadingText = {
  label: "Verbal resonnering",
  title: "Øvingstest i leseforståelse",
  intro:
    "Les en kort tekst, og avgjør så for hver påstand: er den sann, usann, eller kan du ikke si det ut fra teksten? Slik sjekker evnetester ofte nøyaktig lesing.",
  facts: (p, s) => [
    `${p} korte tekster, ${s} påstander`,
    "Sant, Usant eller Kan ikke avgjøres",
    "Hvert svar forklares",
    "Ingen innlogging, ingenting lagres",
  ],
  timerHint: (m) => `${m} minutter er omtrent ett minutt per påstand.`,
  answersHeading: "De tre svarene",
  verdicts: ["Sant", "Usant", "Kan ikke avgjøres"],
  meanings: [
    "Teksten sier det, eller det følger av det teksten sier.",
    "Teksten sier noe som motsier det.",
    "Teksten gir ikke nok til å avgjøre det verken den ene eller den andre veien.",
  ],
  tipsHeading: "Tips",
  tips: [
    "Gå bare etter teksten, ikke etter det du vet eller det som virker sannsynlig.",
    "Legg merke til små ord: «bare», «alle», «de fleste», «minst». Ett ord kan gjøre en påstand usann.",
    "En årsak eller følge som teksten ikke nevner, er «Kan ikke avgjøres», selv når den høres rimelig ut.",
  ],
  statementLabel: "Påstand",
  question: "Er påstanden sann, usann, eller kan du ikke si det ut fra teksten?",
  byText: "Per tekst",

  passages: {
    ferry: {
      title: "En ny fergerutetabell",
      paragraphs: [
        "Fra 1. mars går fergen mellom Lindvik og øya Sorö hvert 40. minutt på hverdager, i stedet for hver time. Første avgang fra Lindvik er fortsatt kl. 6.20. I helgene beholder fergen rutetabellen med avgang hver time.",
        "Endringen følger en spørreundersøkelse der de fleste øyboerne sa at de reiser til jobb på fastlandet. Billetter kjøpt før 1. mars gjelder til slutten av april. Fergeselskapet har ikke bestemt om de hyppigere avgangene skal fortsette etter sommeren.",
      ],
    },
    plants: {
      title: "Planter i møterom",
      paragraphs: [
        "Nordbyte, et programvareselskap med 120 ansatte, satte planter i halvparten av møterommene sine i tre måneder. Deretter vurderte de ansatte hvert rom de hadde brukt.",
        "Rommene med planter fikk bedre vurderinger for trivsel, men det var ingen forskjell i hvor produktive folk syntes møtene deres var. Selskapets driftssjef påpekte at rommene med planter også var de som hadde vinduer. Nordbyte planlegger nå å sette planter i de øvrige rommene neste år.",
      ],
    },
    library: {
      title: "Lengre åpningstider på biblioteket",
      paragraphs: [
        "Kallio folkebibliotek skal prøve lengre åpningstider i høst. Fra september til november holder det åpent til kl. 22.00 på tirsdager og torsdager, to timer lenger enn i dag.",
        "Etter kl. 20.00 er det ingen ansatte på jobb: besøkende kommer inn med lånekortet sitt og låner bøker i selvbetjeningsautomater. Barn under 15 år får bare være der etter kl. 20.00 sammen med en voksen. Hvis forsøket trekker nok besøkende, vil biblioteket søke om midler for å gjøre de lengre åpningstidene permanente.",
      ],
    },
    cycling: {
      title: "Bonus for å sykle til jobben",
      paragraphs: [
        "Fra og med i år betaler Vireo en månedlig bonus på 20 euro til ansatte som sykler til jobben minst ti arbeidsdager i måneden. De ansatte registrerer turene sine i selskapets reiseapp. Bonusen utbetales ikke for måneder der den ansatte for det meste jobber hjemmefra.",
        "I løpet av de tre første månedene fikk 46 ansatte bonusen minst én gang. Vireo sier at ordningen skal bedre helsen og redusere kostnadene til bilparkering.",
      ],
    },
    rye: {
      title: "Et nytt rugbrød",
      paragraphs: [
        "Mäkinens bakeri har endret oppskriften på rugbrødet sitt. Det nye brødet har mindre salt: 1,1 gram per 100 gram, ned fra 1,4. For å beholde smaken lar bakerne nå deigen heve lenger. Prisen er den samme.",
        "Under en smaksprøving i butikken foretrakk 30 av 50 kunder det nye brødet, 12 foretrakk det gamle, og 8 merket ingen forskjell.",
      ],
    },
    remote: {
      title: "Hjemmekontor",
      paragraphs: [
        "Hos Pellava kan de ansatte jobbe hjemmefra opptil tre dager i uken, etter avtale med lederen sin. Nyansatte jobber på kontoret hele den første måneden, slik at de blir kjent med teamet sitt.",
        "Hvert team møtes på kontoret på onsdager. Ansatte som bor mer enn 100 kilometer fra kontoret, kan avtale andre ordninger med HR.",
      ],
    },
    lake: {
      title: "Vannkvaliteten i innsjøen",
      paragraphs: [
        "Hver sommer måler frivillige vannet ved seks badestrender rundt innsjøen Tuuli. I år var vannet klart nok til bading ved alle de seks strendene i juni. I juli måtte to strender stenges i en uke på grunn av blågrønnalger.",
        "Alger vokser raskere i varmt vann, og juli var sommerens varmeste måned. Kommunen har bedt innbyggerne om ikke å gjødsle plener nær strandkanten.",
      ],
    },
    train: {
      title: "Togbilletter",
      paragraphs: [
        "Siden mai har reisende på regiontoget bare kunnet kjøpe billetter i appen eller i automaten på stasjonen; billetter selges ikke lenger om bord. Reisende over 65 år kan fortsatt kjøpe billett av konduktøren hvis de betaler med kort.",
        "En enkeltbillett koster 4,50 euro i appen og 5,00 euro i automaten. Månedskort selges bare i appen.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Fra 1. mars går fergen oftere på hverdager enn før.",
      why: "Den går hvert 40. minutt i stedet for hver time, altså oftere.",
    },
    ferry2: {
      text: "Fra 1. mars går fergen hvert 40. minutt i helgene.",
      why: "I helgene beholder fergen rutetabellen med avgang hver time.",
    },
    ferry3: {
      text: "De hyppigere avgangene på hverdager avsluttes etter sommeren.",
      why: "Selskapet har ikke bestemt seg ennå, så teksten kan ikke si om de avsluttes eller fortsetter.",
    },
    ferry4: {
      text: "En billett kjøpt i februar kan fortsatt brukes i mai.",
      why: "Billetter kjøpt før 1. mars gjelder bare til slutten av april.",
    },
    plants1: {
      text: "De ansatte vurderte rommene med planter som mer trivelige.",
      why: "Rommene med planter fikk bedre vurderinger for trivsel.",
    },
    plants2: {
      text: "Møter i rommene med planter føltes mer produktive for de ansatte.",
      why: "Det var ingen forskjell i hvor produktive folk syntes møtene deres var.",
    },
    plants3: {
      text: "Plantene er grunnen til at rommene fikk bedre vurderinger for trivsel.",
      why: "Rommene med planter hadde også vinduer, så teksten kan ikke si om det var plantene eller vinduene som utgjorde forskjellen.",
    },
    plants4: {
      text: "Nordbyte har mer enn 100 ansatte.",
      why: "Selskapet har 120 ansatte.",
    },
    library1: {
      text: "Under forsøket stenger biblioteket kl. 22.00 på tirsdager.",
      why: "Fra september til november holder det åpent til kl. 22.00 på tirsdager og torsdager.",
    },
    library2: {
      text: "I dag stenger biblioteket kl. 20.00 på torsdager.",
      why: "22.00 er to timer senere enn i dag, så i dag stenger det kl. 20.00.",
    },
    library3: {
      text: "En 14-åring kan være alene på biblioteket kl. 21.00 en torsdag i oktober.",
      why: "Barn under 15 år får bare være der etter kl. 20.00 sammen med en voksen.",
    },
    library4: {
      text: "De lengre åpningstidene blir permanente.",
      why: "Det avhenger av besøkstallet og av midler biblioteket skal søke om; teksten sier ikke hvordan det går.",
    },
    cycling1: {
      text: "En ansatt som er på kontoret mesteparten av en måned og sykler til jobben tolv dager den måneden, får bonusen.",
      why: "Tolv dager er minst ti, og den ansatte jobbet ikke for det meste hjemmefra.",
    },
    cycling2: {
      text: "Bonusen er 20 euro for hver dag en ansatt sykler til jobben.",
      why: "Bonusen er 20 euro i måneden, ikke per dag.",
    },
    cycling3: {
      text: "Færre ansatte kjører bil til jobben etter at ordningen startet.",
      why: "Lavere parkeringskostnader er et mål med ordningen, men teksten sier ingenting om bilkjøringen har gått ned.",
    },
    cycling4: {
      text: "Å redusere kostnadene til bilparkering er et av målene med ordningen.",
      why: "Vireo sier at ordningen skal redusere kostnadene til bilparkering.",
    },
    rye1: {
      text: "Det nye rugbrødet inneholder mindre salt enn det gamle.",
      why: "Det har 1,1 gram salt per 100 gram, ned fra 1,4.",
    },
    rye2: {
      text: "De fleste kundene på smaksprøvingen foretrakk det gamle brødet.",
      why: "Bare 12 av 50 foretrakk det gamle brødet; 30 foretrakk det nye.",
    },
    rye3: {
      text: "Det nye brødet koster mer enn det gamle.",
      why: "Prisen er den samme.",
    },
    rye4: {
      text: "Den lengre hevingen gjør brødet sunnere.",
      why: "Teksten sier at den lengre hevingen beholder smaken; om helse sier den ingenting.",
    },
    remote1: {
      text: "En nyansatt kan jobbe hjemmefra i sin andre uke.",
      why: "Nyansatte jobber på kontoret hele den første måneden.",
    },
    remote2: {
      text: "En ansatt som bor 150 kilometer fra kontoret, kan jobbe hjemmefra fire dager i uken.",
      why: "En slik ansatt kan avtale andre ordninger med HR, men teksten sier ikke hva slike ordninger kan være.",
    },
    remote3: {
      text: "Teammedlemmene forventes å være på kontoret på onsdager.",
      why: "Hvert team møtes på kontoret på onsdager.",
    },
    remote4: {
      text: "Etter avtale med lederen sin kan en ansatt jobbe hjemmefra tre dager i uken.",
      why: "De ansatte kan jobbe hjemmefra opptil tre dager i uken, etter avtale med lederen sin.",
    },
    lake1: {
      text: "Alle de seks strendene var åpne hele juli.",
      why: "To strender var stengt en uke i juli.",
    },
    lake2: {
      text: "I år var juli varmere enn juni.",
      why: "Juli var sommerens varmeste måned, så den var varmere enn juni.",
    },
    lake3: {
      text: "Gjødsel fra plener forårsaket algene i juli.",
      why: "Kommunen ber innbyggerne om ikke å gjødsle, men teksten sier ikke hva som forårsaket årets alger.",
    },
    lake4: {
      text: "Vannet ved strendene måles av frivillige.",
      why: "Hver sommer måler frivillige vannet ved de seks strendene.",
    },
    train1: {
      text: "En 70 år gammel reisende kan kjøpe billett om bord og betale kontant.",
      why: "Reisende over 65 år kan bare kjøpe billett av konduktøren hvis de betaler med kort.",
    },
    train2: {
      text: "En enkeltbillett koster mindre i appen enn i automaten.",
      why: "Den koster 4,50 euro i appen og 5,00 euro i automaten.",
    },
    train3: {
      text: "Et månedskort kan kjøpes i automaten på stasjonen.",
      why: "Månedskort selges bare i appen.",
    },
    train4: {
      text: "De fleste reisende kjøper nå billettene sine i appen.",
      why: "Teksten gir ingen tall på hvordan de reisende kjøper billettene sine.",
    },
  },
};
