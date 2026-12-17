import type { ReadingText } from "./types";

export const sv: ReadingText = {
  label: "Verbalt resonemang",
  title: "Övningstest i läsförståelse",
  intro:
    "Läs en kort text och avgör sedan för varje påstående: är det sant, falskt, eller går det inte att säga utifrån texten? Så kontrollerar begåvningstester ofta noggrann läsning.",
  facts: (p, s) => [
    `${p} korta texter, ${s} påståenden`,
    "Sant, Falskt eller Kan inte avgöras",
    "Varje svar förklaras",
    "Ingen inloggning, inget sparas",
  ],
  timerHint: (m) => `${m} minuter är ungefär en minut per påstående.`,
  answersHeading: "De tre svaren",
  verdicts: ["Sant", "Falskt", "Kan inte avgöras"],
  meanings: [
    "Texten säger det, eller så följer det av det som texten säger.",
    "Texten säger något som motsäger det.",
    "Texten ger inte tillräckligt för att avgöra det åt något håll.",
  ],
  tipsHeading: "Tips",
  tips: [
    "Gå bara efter texten, inte efter vad du vet eller vad som verkar troligt.",
    "Lägg märke till små ord: ”bara”, ”alla”, ”de flesta”, ”minst”. Ett enda ord kan göra ett påstående falskt.",
    "En orsak eller följd som texten inte anger är ”Kan inte avgöras”, även när den låter rimlig.",
  ],
  statementLabel: "Påstående",
  question: "Är påståendet sant, falskt, eller går det inte att säga utifrån texten?",
  byText: "Per text",

  passages: {
    ferry: {
      title: "En ny färjetidtabell",
      paragraphs: [
        "Från den 1 mars går färjan mellan Lindvik och ön Sorö var 40:e minut på vardagar i stället för en gång i timmen. Den första avgången från Lindvik är fortfarande kl. 6.20. På helgerna behåller färjan sin tidtabell med en avgång i timmen.",
        "Ändringen följer på en enkät där de flesta öbor uppgav att de reser till arbetet på fastlandet. Biljetter som köpts före den 1 mars gäller till slutet av april. Rederiet har inte bestämt om den tätare trafiken fortsätter efter sommaren.",
      ],
    },
    plants: {
      title: "Växter i mötesrum",
      paragraphs: [
        "Nordbyte, ett mjukvaruföretag med 120 anställda, ställde växter i hälften av sina mötesrum under tre månader. Sedan betygsatte de anställda varje rum de hade använt.",
        "Rummen med växter fick högre betyg för trivsel, men det fanns ingen skillnad i hur produktiva folk tyckte att deras möten var. Företagets fastighetsansvarige påpekade att rummen med växter också var de som hade fönster. Nordbyte planerar nu att ställa växter i de övriga rummen nästa år.",
      ],
    },
    library: {
      title: "Längre öppettider på biblioteket",
      paragraphs: [
        "Stadsbiblioteket i Kallio ska i höst prova längre öppettider. Från september till november håller det öppet till kl. 22.00 på tisdagar och torsdagar, två timmar längre än i dag.",
        "Efter kl. 20.00 finns ingen personal på plats: besökarna kommer in med sitt bibliotekskort och lånar böcker i självbetjäningsautomater. Barn under 15 år får stanna efter kl. 20.00 bara tillsammans med en vuxen. Om försöket lockar tillräckligt många besökare ska biblioteket söka pengar för att göra de längre öppettiderna permanenta.",
      ],
    },
    cycling: {
      title: "En bonus för att cykla till jobbet",
      paragraphs: [
        "Från och med i år betalar Vireo en månadsbonus på 20 euro till anställda som cyklar till jobbet minst tio arbetsdagar i månaden. De anställda registrerar sina resor i företagets reseapp. Bonusen betalas inte för månader då den anställda mest arbetar hemifrån.",
        "Under de tre första månaderna fick 46 anställda bonusen minst en gång. Vireo säger att systemet ska förbättra hälsan och minska kostnaderna för bilparkering.",
      ],
    },
    rye: {
      title: "Ett nytt rågbröd",
      paragraphs: [
        "Mäkinens bageri har ändrat receptet på sitt rågbröd. Det nya brödet innehåller mindre salt: 1,1 gram per 100 gram, ned från 1,4. För att behålla smaken låter bagarna nu degen jäsa längre. Priset är detsamma.",
        "Vid en provsmakning i butiken föredrog 30 av 50 kunder det nya brödet, 12 föredrog det gamla och 8 kunde inte känna någon skillnad.",
      ],
    },
    remote: {
      title: "Distansarbete",
      paragraphs: [
        "På Pellava får de anställda arbeta hemifrån upp till tre dagar i veckan, enligt överenskommelse med sin chef. Nyanställda arbetar på kontoret hela sin första månad så att de lär känna sitt team.",
        "Varje team träffas på kontoret på onsdagar. Anställda som bor mer än 100 kilometer från kontoret kan komma överens med HR om andra lösningar.",
      ],
    },
    lake: {
      title: "Vattenkvaliteten i sjön",
      paragraphs: [
        "Varje sommar mäter frivilliga vattnet vid sex badstränder runt sjön Tuuli. I år var vattnet tillräckligt klart för bad vid alla sex stränderna i juni. I juli fick två stränder stängas en vecka på grund av blågröna alger.",
        "Alger växer snabbare i varmt vatten, och juli var sommarens varmaste månad. Kommunen har bett invånarna att inte gödsla gräsmattor nära stranden.",
      ],
    },
    train: {
      title: "Tågbiljetter",
      paragraphs: [
        "Sedan maj kan resenärer på regiontåget köpa biljetter bara i appen eller i automaten på stationen; biljetter säljs inte längre ombord. Resenärer över 65 år kan fortfarande köpa biljett av konduktören om de betalar med kort.",
        "En enkelbiljett kostar 4,50 euro i appen och 5,00 euro i automaten. Månadskort säljs bara i appen.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Från den 1 mars går färjan oftare på vardagar än tidigare.",
      why: "Den går var 40:e minut i stället för en gång i timmen, alltså oftare.",
    },
    ferry2: {
      text: "Från den 1 mars går färjan var 40:e minut på helgerna.",
      why: "På helgerna behåller färjan sin tidtabell med en avgång i timmen.",
    },
    ferry3: {
      text: "Den tätare vardagstrafiken upphör efter sommaren.",
      why: "Rederiet har inte bestämt sig än, så texten kan inte säga om den upphör eller fortsätter.",
    },
    ferry4: {
      text: "En biljett som köpts i februari kan fortfarande användas i maj.",
      why: "Biljetter som köpts före den 1 mars gäller bara till slutet av april.",
    },
    plants1: {
      text: "De anställda bedömde rummen med växter som trivsammare.",
      why: "Rummen med växter fick högre betyg för trivsel.",
    },
    plants2: {
      text: "Möten i rummen med växter kändes mer produktiva för de anställda.",
      why: "Det fanns ingen skillnad i hur produktiva folk tyckte att deras möten var.",
    },
    plants3: {
      text: "Växterna är orsaken till att rummen fick högre betyg för trivsel.",
      why: "Rummen med växter hade också fönster, så texten kan inte säga om det var växterna eller fönstren som gjorde skillnaden.",
    },
    plants4: {
      text: "Nordbyte har fler än 100 anställda.",
      why: "Företaget har 120 anställda.",
    },
    library1: {
      text: "Under försöket stänger biblioteket kl. 22.00 på tisdagar.",
      why: "Från september till november håller det öppet till kl. 22.00 på tisdagar och torsdagar.",
    },
    library2: {
      text: "I dag stänger biblioteket kl. 20.00 på torsdagar.",
      why: "22.00 är två timmar senare än i dag, så i dag stänger det kl. 20.00.",
    },
    library3: {
      text: "En 14-åring får vara ensam på biblioteket kl. 21.00 en torsdag i oktober.",
      why: "Barn under 15 år får stanna efter kl. 20.00 bara tillsammans med en vuxen.",
    },
    library4: {
      text: "De längre öppettiderna blir permanenta.",
      why: "Det beror på besökarna och på pengar som biblioteket ska söka; texten säger inte hur det går.",
    },
    cycling1: {
      text: "En anställd som arbetar på kontoret större delen av en månad och cyklar till jobbet tolv dagar den månaden får bonusen.",
      why: "Tolv dagar är minst tio, och den anställda arbetade inte mest hemifrån.",
    },
    cycling2: {
      text: "Bonusen är 20 euro för varje dag som en anställd cyklar till jobbet.",
      why: "Bonusen är 20 euro i månaden, inte per dag.",
    },
    cycling3: {
      text: "Färre anställda kör bil till jobbet sedan systemet infördes.",
      why: "Lägre parkeringskostnader är ett mål med systemet, men texten säger inget om huruvida bilkörningen har minskat.",
    },
    cycling4: {
      text: "Att minska kostnaderna för bilparkering är ett av målen med systemet.",
      why: "Vireo säger att systemet ska minska kostnaderna för bilparkering.",
    },
    rye1: {
      text: "Det nya rågbrödet innehåller mindre salt än det gamla.",
      why: "Det innehåller 1,1 gram salt per 100 gram, ned från 1,4.",
    },
    rye2: {
      text: "De flesta kunderna vid provsmakningen föredrog det gamla brödet.",
      why: "Bara 12 av 50 föredrog det gamla brödet; 30 föredrog det nya.",
    },
    rye3: {
      text: "Det nya brödet kostar mer än det gamla.",
      why: "Priset är detsamma.",
    },
    rye4: {
      text: "Den längre jäsningen gör brödet nyttigare.",
      why: "Texten säger att den längre jäsningen behåller smaken; om hälsa säger den ingenting.",
    },
    remote1: {
      text: "En nyanställd får arbeta hemifrån under sin andra vecka.",
      why: "Nyanställda arbetar på kontoret hela sin första månad.",
    },
    remote2: {
      text: "En anställd som bor 150 kilometer från kontoret får arbeta hemifrån fyra dagar i veckan.",
      why: "En sådan anställd kan komma överens med HR om andra lösningar, men texten säger inte vilka lösningar det kan vara.",
    },
    remote3: {
      text: "Teammedlemmarna förväntas vara på kontoret på onsdagar.",
      why: "Varje team träffas på kontoret på onsdagar.",
    },
    remote4: {
      text: "Med sin chefs godkännande får en anställd arbeta hemifrån tre dagar i veckan.",
      why: "De anställda får arbeta hemifrån upp till tre dagar i veckan, enligt överenskommelse med sin chef.",
    },
    lake1: {
      text: "Alla sex stränderna var öppna hela juli.",
      why: "Två stränder var stängda en vecka i juli.",
    },
    lake2: {
      text: "I år var juli varmare än juni.",
      why: "Juli var sommarens varmaste månad, så den var varmare än juni.",
    },
    lake3: {
      text: "Gödsel från gräsmattor orsakade algerna i juli.",
      why: "Kommunen ber invånarna att inte gödsla, men texten säger inte vad som orsakade årets alger.",
    },
    lake4: {
      text: "Vattnet vid stränderna mäts av frivilliga.",
      why: "Varje sommar mäter frivilliga vattnet vid de sex stränderna.",
    },
    train1: {
      text: "En 70-årig resenär kan köpa biljett ombord och betala kontant.",
      why: "Resenärer över 65 år kan köpa biljett av konduktören bara om de betalar med kort.",
    },
    train2: {
      text: "En enkelbiljett kostar mindre i appen än i automaten.",
      why: "Den kostar 4,50 euro i appen och 5,00 euro i automaten.",
    },
    train3: {
      text: "Ett månadskort kan köpas i automaten på stationen.",
      why: "Månadskort säljs bara i appen.",
    },
    train4: {
      text: "De flesta resenärer köper numera sina biljetter i appen.",
      why: "Texten ger inga siffror om hur resenärerna köper sina biljetter.",
    },
  },
};
