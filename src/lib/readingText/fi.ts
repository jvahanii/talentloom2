import type { ReadingText } from "./types";

export const fi: ReadingText = {
  label: "Kielellinen päättely",
  title: "Luetun ymmärtämisen harjoitustesti",
  intro:
    "Lue lyhyt teksti ja päätä sitten jokaisesta väittämästä: onko se tosi, epätosi vai eikö sitä voi sanoa tekstin perusteella? Näin soveltuvuustestit usein mittaavat huolellista lukemista.",
  facts: (p, s) => [
    `${p} lyhyttä tekstiä, ${s} väittämää`,
    "Tosi, Epätosi tai Ei voi sanoa",
    "Jokainen vastaus selitetään",
    "Ei kirjautumista, mitään ei tallenneta",
  ],
  timerHint: (m) => `${m} minuuttia on noin minuutti väittämää kohden.`,
  answersHeading: "Kolme vastausta",
  verdicts: ["Tosi", "Epätosi", "Ei voi sanoa"],
  meanings: [
    "Teksti sanoo niin, tai se seuraa siitä, mitä teksti sanoo.",
    "Teksti sanoo jotain, mikä on ristiriidassa sen kanssa.",
    "Tekstissä ei ole tarpeeksi tietoa kumpaankaan suuntaan.",
  ],
  tipsHeading: "Vinkkejä",
  tips: [
    "Mene vain tekstin mukaan, älä sen mukaan, mitä tiedät tai mikä tuntuu todennäköiseltä.",
    "Tarkkaile pieniä sanoja: ”vain”, ”kaikki”, ”useimmat”, ”vähintään”. Yksi sana voi tehdä väittämästä epätoden.",
    "Syy tai seuraus, jota teksti ei kerro, on ”Ei voi sanoa”, vaikka se kuulostaisi uskottavalta.",
  ],
  statementLabel: "Väittämä",
  question: "Onko väittämä tosi, epätosi vai eikö sitä voi sanoa tekstin perusteella?",
  byText: "Teksteittäin",

  passages: {
    ferry: {
      title: "Uusi lauttaaikataulu",
      paragraphs: [
        "Lindvikin ja Sorön saaren välinen lautta kulkee 1. maaliskuuta alkaen arkisin 40 minuutin välein entisen tunnin sijaan. Ensimmäinen lähtö Lindvikistä on edelleen klo 6.20. Viikonloppuisin lautta kulkee yhä tunnin välein.",
        "Muutos perustuu kyselyyn, jossa useimmat saaren asukkaat kertoivat käyvänsä töissä mantereella. Ennen 1. maaliskuuta ostetut liput ovat voimassa huhtikuun loppuun asti. Lauttayhtiö ei ole päättänyt, jatkuuko tiheämpi vuoroväli kesän jälkeen.",
      ],
    },
    plants: {
      title: "Kasvit neuvotteluhuoneissa",
      paragraphs: [
        "Nordbyte, 120 työntekijän ohjelmistoyritys, sijoitti kasveja puoleen neuvotteluhuoneistaan kolmeksi kuukaudeksi. Sen jälkeen työntekijät arvioivat jokaisen käyttämänsä huoneen.",
        "Huoneet, joissa oli kasveja, saivat paremmat arviot viihtyisyydestä, mutta siinä, kuinka tuottaviksi ihmiset kokivat kokouksensa, ei ollut eroa. Yrityksen kiinteistöpäällikkö huomautti, että kasveilla varustetuissa huoneissa olivat myös ikkunat. Nordbyte aikoo tuoda kasveja muihinkin huoneisiin ensi vuonna.",
      ],
    },
    library: {
      title: "Kirjasto auki pidempään",
      paragraphs: [
        "Kallion kaupunginkirjasto kokeilee tänä syksynä pidempiä aukioloaikoja. Syyskuusta marraskuuhun se on auki tiistaisin ja torstaisin klo 22.00 asti, kaksi tuntia nykyistä pidempään.",
        "Klo 20.00 jälkeen paikalla ei ole henkilökuntaa: kävijät pääsevät sisään kirjastokortillaan ja lainaavat kirjoja lainausautomaateista. Alle 15-vuotiaat saavat jäädä klo 20.00 jälkeen vain aikuisen kanssa. Jos kokeilu houkuttelee tarpeeksi kävijöitä, kirjasto hakee rahoitusta pidempien aukioloaikojen vakinaistamiseen.",
      ],
    },
    cycling: {
      title: "Bonus pyöräilystä töihin",
      paragraphs: [
        "Vireo maksaa tästä vuodesta alkaen 20 euron kuukausibonuksen työntekijöille, jotka pyöräilevät töihin vähintään kymmenenä työpäivänä kuukaudessa. Työntekijät kirjaavat matkansa yrityksen matkasovellukseen. Bonusta ei makseta kuukausilta, joina työntekijä tekee töitä enimmäkseen kotoa.",
        "Kolmen ensimmäisen kuukauden aikana 46 työntekijää sai bonuksen ainakin kerran. Vireon mukaan järjestelyn tarkoitus on parantaa terveyttä ja vähentää pysäköintikuluja.",
      ],
    },
    rye: {
      title: "Uusi ruisleipä",
      paragraphs: [
        "Mäkisen leipomo on muuttanut ruisleipänsä reseptiä. Uudessa leivässä on vähemmän suolaa: 1,1 grammaa 100 grammassa, kun aiemmin sitä oli 1,4. Maun säilyttämiseksi leipurit antavat nyt taikinan kohota pidempään. Hinta pysyy samana.",
        "Myymälän maistatuksessa 30 asiakasta 50:stä piti enemmän uudesta leivästä, 12 vanhasta, ja 8 ei huomannut eroa.",
      ],
    },
    remote: {
      title: "Etätyö",
      paragraphs: [
        "Pellavassa työntekijät saavat tehdä etätöitä enintään kolmena päivänä viikossa esihenkilön kanssa sovitusti. Uudet työntekijät ovat koko ensimmäisen kuukautensa toimistolla, jotta he oppivat tuntemaan tiiminsä.",
        "Jokainen tiimi kokoontuu toimistolla keskiviikkoisin. Yli 100 kilometrin päässä toimistosta asuvat työntekijät voivat sopia HR:n kanssa muista järjestelyistä.",
      ],
    },
    lake: {
      title: "Järven veden laatu",
      paragraphs: [
        "Vapaaehtoiset mittaavat joka kesä veden kuudella uimarannalla Tuulijärven ympärillä. Tänä vuonna vesi oli kesäkuussa uimakelpoista kaikilla kuudella rannalla. Heinäkuussa kaksi rantaa jouduttiin sulkemaan viikoksi sinilevän takia.",
        "Levät lisääntyvät nopeammin lämpimässä vedessä, ja heinäkuu oli kesän lämpimin kuukausi. Kaupunki on pyytänyt asukkaita olemaan käyttämättä lannoitteita rannan lähellä olevilla nurmikoilla.",
      ],
    },
    train: {
      title: "Junaliput",
      paragraphs: [
        "Toukokuusta lähtien taajamajunan matkustajat ovat voineet ostaa lippuja vain sovelluksesta tai aseman lippuautomaatista; junassa lippuja ei enää myydä. Yli 65-vuotiaat voivat yhä ostaa lipun konduktööriltä, jos he maksavat kortilla.",
        "Kertalippu maksaa sovelluksessa 4,50 euroa ja automaatista 5,00 euroa. Kuukausilippuja myydään vain sovelluksessa.",
      ],
    },
  },

  statements: {
    ferry1: {
      text: "Lautta kulkee 1. maaliskuuta alkaen arkisin useammin kuin ennen.",
      why: "Se kulkee 40 minuutin välein tunnin sijaan, eli useammin.",
    },
    ferry2: {
      text: "Lautta kulkee 1. maaliskuuta alkaen viikonloppuisin 40 minuutin välein.",
      why: "Viikonloppuisin lautta kulkee yhä tunnin välein.",
    },
    ferry3: {
      text: "Arkipäivien tiheämpi vuoroväli päättyy kesän jälkeen.",
      why: "Yhtiö ei ole vielä päättänyt asiasta, joten tekstistä ei voi päätellä, päättyykö vai jatkuuko se.",
    },
    ferry4: {
      text: "Helmikuussa ostettua lippua voi vielä käyttää toukokuussa.",
      why: "Ennen 1. maaliskuuta ostetut liput ovat voimassa vain huhtikuun loppuun.",
    },
    plants1: {
      text: "Työntekijät arvioivat huoneet, joissa oli kasveja, viihtyisämmiksi.",
      why: "Huoneet, joissa oli kasveja, saivat paremmat arviot viihtyisyydestä.",
    },
    plants2: {
      text: "Kokoukset huoneissa, joissa oli kasveja, tuntuivat työntekijöistä tuottavammilta.",
      why: "Siinä, kuinka tuottaviksi ihmiset kokivat kokouksensa, ei ollut eroa.",
    },
    plants3: {
      text: "Kasvit ovat syy siihen, että huoneet arvioitiin viihtyisämmiksi.",
      why: "Huoneissa, joissa oli kasveja, oli myös ikkunat, joten tekstistä ei voi päätellä, tekivätkö eron kasvit vai ikkunat.",
    },
    plants4: {
      text: "Nordbytella on yli 100 työntekijää.",
      why: "Yrityksessä on 120 työntekijää.",
    },
    library1: {
      text: "Kokeilun aikana kirjasto sulkeutuu tiistaisin klo 22.00.",
      why: "Syyskuusta marraskuuhun se on auki tiistaisin ja torstaisin klo 22.00 asti.",
    },
    library2: {
      text: "Nykyään kirjasto sulkeutuu torstaisin klo 20.00.",
      why: "22.00 on kaksi tuntia nykyistä myöhemmin, joten nyt se sulkeutuu klo 20.00.",
    },
    library3: {
      text: "14-vuotias saa olla kirjastossa yksin klo 21.00 eräänä lokakuun torstaina.",
      why: "Alle 15-vuotiaat saavat jäädä klo 20.00 jälkeen vain aikuisen kanssa.",
    },
    library4: {
      text: "Pidemmistä aukioloajoista tulee pysyviä.",
      why: "Se riippuu kävijöistä ja rahoituksesta, jota kirjasto aikoo hakea; teksti ei kerro, miten käy.",
    },
    cycling1: {
      text: "Työntekijä, joka on toimistolla suurimman osan kuukaudesta ja pyöräilee töihin kahtenatoista päivänä sen aikana, saa bonuksen.",
      why: "Kaksitoista päivää on vähintään kymmenen, eikä työntekijä tehnyt töitä enimmäkseen kotoa.",
    },
    cycling2: {
      text: "Bonus on 20 euroa jokaiselta päivältä, jona työntekijä pyöräilee töihin.",
      why: "Bonus on 20 euroa kuukaudessa, ei päivässä.",
    },
    cycling3: {
      text: "Järjestelyn alettua harvempi työntekijä ajaa autolla töihin.",
      why: "Pysäköintikulujen pienentäminen on järjestelyn tavoite, mutta teksti ei kerro, onko autoilu vähentynyt.",
    },
    cycling4: {
      text: "Pysäköintikulujen vähentäminen on yksi järjestelyn tavoitteista.",
      why: "Vireon mukaan järjestelyn tarkoitus on vähentää pysäköintikuluja.",
    },
    rye1: {
      text: "Uudessa ruisleivässä on vähemmän suolaa kuin vanhassa.",
      why: "Siinä on 1,1 grammaa suolaa 100 grammassa, kun aiemmin oli 1,4.",
    },
    rye2: {
      text: "Suurin osa maistatuksen asiakkaista piti enemmän vanhasta leivästä.",
      why: "Vain 12 asiakasta 50:stä piti enemmän vanhasta leivästä; 30 piti enemmän uudesta.",
    },
    rye3: {
      text: "Uusi leipä maksaa enemmän kuin vanha.",
      why: "Hinta pysyy samana.",
    },
    rye4: {
      text: "Pidempi kohotus tekee leivästä terveellisemmän.",
      why: "Tekstin mukaan pidempi kohotus säilyttää maun; terveellisyydestä se ei kerro mitään.",
    },
    remote1: {
      text: "Uusi työntekijä saa tehdä etätöitä toisella työviikollaan.",
      why: "Uudet työntekijät ovat koko ensimmäisen kuukautensa toimistolla.",
    },
    remote2: {
      text: "Työntekijä, joka asuu 150 kilometrin päässä toimistosta, saa tehdä etätöitä neljänä päivänä viikossa.",
      why: "Tällainen työntekijä voi sopia HR:n kanssa muista järjestelyistä, mutta teksti ei kerro, millaisia ne voivat olla.",
    },
    remote3: {
      text: "Tiimin jäsenten odotetaan olevan toimistolla keskiviikkoisin.",
      why: "Jokainen tiimi kokoontuu toimistolla keskiviikkoisin.",
    },
    remote4: {
      text: "Esihenkilön kanssa sovittuaan työntekijä saa tehdä etätöitä kolmena päivänä viikossa.",
      why: "Työntekijät saavat tehdä etätöitä enintään kolmena päivänä viikossa esihenkilön kanssa sovitusti.",
    },
    lake1: {
      text: "Kaikki kuusi rantaa olivat auki koko heinäkuun.",
      why: "Kaksi rantaa oli suljettuna viikon heinäkuussa.",
    },
    lake2: {
      text: "Tänä vuonna heinäkuu oli lämpimämpi kuin kesäkuu.",
      why: "Heinäkuu oli kesän lämpimin kuukausi, joten se oli kesäkuuta lämpimämpi.",
    },
    lake3: {
      text: "Nurmikoiden lannoitteet aiheuttivat heinäkuun sinilevän.",
      why: "Kaupunki pyytää asukkaita olemaan käyttämättä lannoitteita, mutta teksti ei kerro, mikä tämän vuoden sinilevän aiheutti.",
    },
    lake4: {
      text: "Rantojen veden mittaavat vapaaehtoiset.",
      why: "Vapaaehtoiset mittaavat joka kesä veden kuudella rannalla.",
    },
    train1: {
      text: "70-vuotias matkustaja voi ostaa lipun junassa ja maksaa käteisellä.",
      why: "Yli 65-vuotiaat voivat ostaa lipun konduktööriltä vain, jos he maksavat kortilla.",
    },
    train2: {
      text: "Kertalippu on sovelluksessa halvempi kuin automaatista.",
      why: "Se maksaa sovelluksessa 4,50 euroa ja automaatista 5,00 euroa.",
    },
    train3: {
      text: "Kuukausilipun voi ostaa aseman automaatista.",
      why: "Kuukausilippuja myydään vain sovelluksessa.",
    },
    train4: {
      text: "Suurin osa matkustajista ostaa nykyään lippunsa sovelluksesta.",
      why: "Teksti ei kerro lukuja siitä, miten matkustajat ostavat lippunsa.",
    },
  },
};
