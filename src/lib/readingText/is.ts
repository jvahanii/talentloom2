import type { ReadingText } from "./types";

export const is: ReadingText = {
  label: "Málleg rökhugsun",
  title: "Æfingapróf í lesskilningi",
  intro:
    "Lestu stuttan texta og ákveddu svo um hverja fullyrðingu: er hún sönn, ósönn, eða er ekki hægt að segja það út frá textanum? Þannig kanna hæfnispróf oft nákvæman lestur.",
  facts: (p, s) => [
    `${p} stuttir textar, ${s} fullyrðingar`,
    "Satt, Ósatt eða Ekki hægt að segja",
    "Hvert svar útskýrt",
    "Engin innskráning, ekkert vistað",
  ],
  timerHint: (m) => `${m} mínútur eru um ein mínúta á hverja fullyrðingu.`,
  answersHeading: "Svörin þrjú",
  verdicts: ["Satt", "Ósatt", "Ekki hægt að segja"],
  meanings: [
    "Textinn segir það, eða það leiðir af því sem textinn segir.",
    "Textinn segir eitthvað sem stangast á við það.",
    "Textinn gefur ekki nóg til að skera úr um það á hvorn veginn sem er.",
  ],
  tipsHeading: "Ráð",
  tips: [
    "Farðu eingöngu eftir textanum, ekki eftir því sem þú veist eða því sem virðist líklegt.",
    "Taktu eftir litlum orðum: „aðeins“, „allir“, „flestir“, „að minnsta kosti“. Eitt orð getur gert fullyrðingu ósanna.",
    "Orsök eða afleiðing sem textinn nefnir ekki er „Ekki hægt að segja“, jafnvel þótt hún hljómi trúverðug.",
  ],
  statementLabel: "Fullyrðing",
  question: "Er fullyrðingin sönn, ósönn, eða er ekki hægt að segja það út frá textanum?",
  byText: "Eftir texta",

  passages: {
    ferry: {
      title: "Ný tímaáætlun ferjunnar",
      paragraphs: [
        "Frá 1. mars siglir ferjan milli Lindvik og eyjunnar Sorö á 40 mínútna fresti á virkum dögum í stað þess að sigla á klukkutíma fresti. Fyrsta brottför frá Lindvik er áfram kl. 6.20. Um helgar heldur ferjan áætlun sinni með brottför á klukkutíma fresti.",
        "Breytingin kemur í kjölfar könnunar þar sem flestir íbúar eyjunnar sögðust fara til vinnu á meginlandinu. Miðar sem keyptir voru fyrir 1. mars gilda til loka apríl. Ferjufélagið hefur ekki ákveðið hvort tíðari ferðirnar haldi áfram eftir sumarið.",
      ],
    },
    plants: {
      title: "Plöntur í fundarherbergjum",
      paragraphs: [
        "Nordbyte, hugbúnaðarfyrirtæki með 120 starfsmenn, setti plöntur í helming fundarherbergja sinna í þrjá mánuði. Síðan gáfu starfsmenn hverju herbergi sem þeir höfðu notað einkunn.",
        "Herbergin með plöntum fengu hærri einkunn fyrir þægindi, en enginn munur var á því hversu árangursríka fólki fannst fundirnir sínir vera. Rekstrarstjóri fyrirtækisins benti á að herbergin með plöntum voru líka þau sem höfðu glugga. Nordbyte ætlar nú að setja plöntur í hin herbergin á næsta ári.",
      ],
    },
    library: {
      title: "Lengri opnunartími bókasafnsins",
      paragraphs: [
        "Almenningsbókasafnið í Kallio ætlar að prófa lengri opnunartíma í haust. Frá september til nóvember verður það opið til kl. 22.00 á þriðjudögum og fimmtudögum, tveimur tímum lengur en nú.",
        "Eftir kl. 20.00 er ekkert starfsfólk á vakt: gestir komast inn með bókasafnskortinu sínu og fá bækur lánaðar í sjálfsafgreiðsluvélum. Börn yngri en 15 ára mega aðeins vera eftir kl. 20.00 í fylgd fullorðins. Ef tilraunin dregur að nógu marga gesti mun bókasafnið sækja um fjármagn til að gera lengri opnunartímann varanlegan.",
      ],
    },
    cycling: {
      title: "Bónus fyrir að hjóla í vinnuna",
      paragraphs: [
        "Frá og með þessu ári greiðir Vireo 20 evra mánaðarlegan bónus þeim starfsmönnum sem hjóla í vinnuna að minnsta kosti tíu vinnudaga í mánuði. Starfsmenn skrá ferðir sínar í ferðaapp fyrirtækisins. Bónusinn er ekki greiddur fyrir mánuði þar sem starfsmaður vinnur að mestu heima.",
        "Á fyrstu þremur mánuðunum fengu 46 starfsmenn bónusinn að minnsta kosti einu sinni. Vireo segir að kerfinu sé ætlað að bæta heilsu og draga úr kostnaði við bílastæði.",
      ],
    },
    rye: {
      title: "Nýtt rúgbrauð",
      paragraphs: [
        "Bakarí Mäkinens hefur breytt uppskriftinni að rúgbrauðinu sínu. Nýja brauðið inniheldur minna salt: 1,1 gramm í hverjum 100 grömmum, niður úr 1,4. Til að halda bragðinu láta bakararnir deigið nú hefast lengur. Verðið er óbreytt.",
        "Í smakki í búðinni völdu 30 af 50 viðskiptavinum nýja brauðið, 12 völdu það gamla og 8 fundu engan mun.",
      ],
    },
    remote: {
      title: "Fjarvinna",
      paragraphs: [
        "Hjá Pellava mega starfsmenn vinna heima allt að þrjá daga í viku, samkvæmt samkomulagi við yfirmann sinn. Nýir starfsmenn vinna á skrifstofunni allan fyrsta mánuðinn til að kynnast teyminu sínu.",
        "Hvert teymi hittist á skrifstofunni á miðvikudögum. Starfsmenn sem búa meira en 100 kílómetra frá skrifstofunni geta samið um annað fyrirkomulag við mannauðsdeildina.",
      ],
    },
    lake: {
      title: "Vatnsgæði í vatninu",
      paragraphs: [
        "Á hverju sumri mæla sjálfboðaliðar vatnið við sex baðstrendur umhverfis Tuuli-vatn. Í ár var vatnið nógu tært til sunds við allar sex strendurnar í júní. Í júlí þurfti að loka tveimur ströndum í viku vegna blágrænþörunga.",
        "Þörungar vaxa hraðar í volgu vatni og júlí var hlýjasti mánuður sumarsins. Bærinn hefur beðið íbúa að bera ekki áburð á grasflatir nálægt vatnsbakkanum.",
      ],
    },
    train: {
      title: "Lestarmiðar",
      paragraphs: [
        "Síðan í maí hafa farþegar svæðislestarinnar aðeins getað keypt miða í appinu eða í sjálfsalanum á stöðinni; miðar eru ekki lengur seldir um borð. Farþegar eldri en 65 ára geta enn keypt miða hjá lestarverðinum ef þeir greiða með korti.",
        "Stakur miði kostar 4,50 evrur í appinu og 5,00 evrur í sjálfsalanum. Mánaðarkort eru aðeins seld í appinu.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Frá 1. mars siglir ferjan oftar á virkum dögum en áður.",
      why: "Hún siglir á 40 mínútna fresti í stað klukkutíma fresti, þ.e. oftar.",
    },
    ferry2: {
      text: "Frá 1. mars siglir ferjan á 40 mínútna fresti um helgar.",
      why: "Um helgar heldur ferjan áætlun sinni með brottför á klukkutíma fresti.",
    },
    ferry3: {
      text: "Tíðari ferðirnar á virkum dögum hætta eftir sumarið.",
      why: "Félagið hefur ekki enn ákveðið það, svo textinn getur ekki sagt hvort þær hætta eða halda áfram.",
    },
    ferry4: {
      text: "Miða sem keyptur var í febrúar má enn nota í maí.",
      why: "Miðar sem keyptir voru fyrir 1. mars gilda aðeins til loka apríl.",
    },
    plants1: {
      text: "Starfsmenn töldu herbergin með plöntum þægilegri.",
      why: "Herbergin með plöntum fengu hærri einkunn fyrir þægindi.",
    },
    plants2: {
      text: "Starfsmönnum fannst fundir í herbergjunum með plöntum árangursríkari.",
      why: "Enginn munur var á því hversu árangursríka fólki fannst fundirnir sínir vera.",
    },
    plants3: {
      text: "Plönturnar eru ástæða þess að herbergin fengu hærri einkunn fyrir þægindi.",
      why: "Herbergin með plöntum höfðu líka glugga, svo textinn getur ekki sagt hvort plönturnar eða gluggarnir skiptu máli.",
    },
    plants4: {
      text: "Hjá Nordbyte starfa fleiri en 100 manns.",
      why: "Fyrirtækið er með 120 starfsmenn.",
    },
    library1: {
      text: "Á meðan tilraunin stendur lokar bókasafnið kl. 22.00 á þriðjudögum.",
      why: "Frá september til nóvember er það opið til kl. 22.00 á þriðjudögum og fimmtudögum.",
    },
    library2: {
      text: "Nú lokar bókasafnið kl. 20.00 á fimmtudögum.",
      why: "22.00 er tveimur tímum síðar en nú, svo nú lokar það kl. 20.00.",
    },
    library3: {
      text: "14 ára barn má vera eitt á bókasafninu kl. 21.00 á fimmtudegi í október.",
      why: "Börn yngri en 15 ára mega aðeins vera eftir kl. 20.00 í fylgd fullorðins.",
    },
    library4: {
      text: "Lengri opnunartíminn verður varanlegur.",
      why: "Það veltur á gestafjölda og fjármagni sem bókasafnið ætlar að sækja um; textinn segir ekki hvernig fer.",
    },
    cycling1: {
      text: "Starfsmaður sem er á skrifstofunni mestan hluta mánaðar og hjólar í vinnuna tólf daga þann mánuð fær bónusinn.",
      why: "Tólf dagar eru að minnsta kosti tíu og starfsmaðurinn vann ekki að mestu heima.",
    },
    cycling2: {
      text: "Bónusinn er 20 evrur fyrir hvern dag sem starfsmaður hjólar í vinnuna.",
      why: "Bónusinn er 20 evrur á mánuði, ekki á dag.",
    },
    cycling3: {
      text: "Færri starfsmenn aka í vinnuna síðan kerfið hófst.",
      why: "Lægri kostnaður við bílastæði er markmið kerfisins, en textinn segir ekkert um hvort akstur hafi minnkað.",
    },
    cycling4: {
      text: "Að draga úr kostnaði við bílastæði er eitt af markmiðum kerfisins.",
      why: "Vireo segir að kerfinu sé ætlað að draga úr kostnaði við bílastæði.",
    },
    rye1: {
      text: "Nýja rúgbrauðið inniheldur minna salt en það gamla.",
      why: "Það inniheldur 1,1 gramm af salti í hverjum 100 grömmum, niður úr 1,4.",
    },
    rye2: {
      text: "Flestir viðskiptavinirnir í smakkinu völdu gamla brauðið.",
      why: "Aðeins 12 af 50 völdu gamla brauðið; 30 völdu það nýja.",
    },
    rye3: {
      text: "Nýja brauðið kostar meira en það gamla.",
      why: "Verðið er óbreytt.",
    },
    rye4: {
      text: "Lengri hefun gerir brauðið hollara.",
      why: "Textinn segir að lengri hefun haldi bragðinu; um hollustu segir hann ekkert.",
    },
    remote1: {
      text: "Nýr starfsmaður má vinna heima í annarri viku sinni.",
      why: "Nýir starfsmenn vinna á skrifstofunni allan fyrsta mánuðinn.",
    },
    remote2: {
      text: "Starfsmaður sem býr 150 kílómetra frá skrifstofunni má vinna heima fjóra daga í viku.",
      why: "Slíkur starfsmaður getur samið um annað fyrirkomulag við mannauðsdeildina, en textinn segir ekki hvert það fyrirkomulag getur verið.",
    },
    remote3: {
      text: "Ætlast er til að liðsmenn teymis séu á skrifstofunni á miðvikudögum.",
      why: "Hvert teymi hittist á skrifstofunni á miðvikudögum.",
    },
    remote4: {
      text: "Með samþykki yfirmanns síns má starfsmaður vinna heima þrjá daga í viku.",
      why: "Starfsmenn mega vinna heima allt að þrjá daga í viku, samkvæmt samkomulagi við yfirmann sinn.",
    },
    lake1: {
      text: "Allar sex strendurnar voru opnar allan júlí.",
      why: "Tveimur ströndum var lokað í viku í júlí.",
    },
    lake2: {
      text: "Í ár var júlí hlýrri en júní.",
      why: "Júlí var hlýjasti mánuður sumarsins, svo hann var hlýrri en júní.",
    },
    lake3: {
      text: "Áburður af grasflötum olli þörungunum í júlí.",
      why: "Bærinn biður íbúa að bera ekki á áburð, en textinn segir ekki hvað olli þörungunum í ár.",
    },
    lake4: {
      text: "Sjálfboðaliðar mæla vatnið við strendurnar.",
      why: "Á hverju sumri mæla sjálfboðaliðar vatnið við strendurnar sex.",
    },
    train1: {
      text: "70 ára farþegi getur keypt miða um borð og greitt með reiðufé.",
      why: "Farþegar eldri en 65 ára geta aðeins keypt miða hjá lestarverðinum ef þeir greiða með korti.",
    },
    train2: {
      text: "Stakur miði er ódýrari í appinu en í sjálfsalanum.",
      why: "Hann kostar 4,50 evrur í appinu og 5,00 evrur í sjálfsalanum.",
    },
    train3: {
      text: "Mánaðarkort má kaupa í sjálfsalanum á stöðinni.",
      why: "Mánaðarkort eru aðeins seld í appinu.",
    },
    train4: {
      text: "Flestir farþegar kaupa nú miðana sína í appinu.",
      why: "Textinn gefur engar tölur um hvernig farþegar kaupa miðana sína.",
    },
  },
};
