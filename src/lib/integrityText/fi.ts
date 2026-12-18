import type { IntegrityText } from "./types";

export const fi: IntegrityText = {
  legend: "Huijauksenesto ja luotettavuus",
  turnOn: "Ota huijauksenesto käyttöön",
  turnOnHelp: (visual) =>
    `Suositellaan rekrytointien arviointeihin. Piilottaa ”Näytä vastaus” -toiminnon, peittää näkymän, jos huomio siirtyy pois ikkunasta, estää kopioinnin ja hiiren oikean painikkeen${visual ? ", piirtää tehtävät suojatulle pohjalle" : ""} ja kokoaa lopuksi luotettavuusraportin.`,
  mouseOnly: "Vain hiiri tai kosketus (näppäinoikotiet pois)",
  mouseOnlyHelp:
    "Hankaloittaa pikanäppäimillä toimivien apuvälineiden käyttöä. Poista valinta, jos tarvitset näppäimistöä saavutettavuuden vuoksi.",
  fullscreen: "Pyydä koko näytön tila",
  fullscreenHelp:
    "Siirtyy koko näytön tilaan alussa ja kirjaa poistumiset toiseen ikkunaan tai jaettuun näyttöön.",
  camera: (sec) => `Paikallinen kameratarkistus (selaimessa, noin ${sec} s välein)`,
  cameraHelp:
    "Toimii paikallisesti selaimessasi MediaPipen avulla (vain kuva, ei ääntä). Tarkistaa kasvojen määrän (0 tai vähintään 2), näkyykö puhelin, onko pää käännetty pois ja onko linssi peitetty. Kuvat eivät koskaan lähde laitteeltasi: kunnossa olevat kuvat hylätään heti, ja vain merkityt otokset näkyvät hetken raportissa.",
  testCamera: "Kokeile kameraa",
  stopPreview: "Lopeta esikatselu",
  noWebcamApi: "Tämä selain ei tue verkkokameraa.",
  allowCamera: "Kameran käyttö estettiin. Salli kamera selaimen osoiterivin kautta.",
  cannotOpenCamera: "Verkkokameraa ei saatu auki. Tarkista, ettei mikään muu sovellus käytä sitä.",
  cameraReady:
    "Kamera on valmis. Varmista, että kasvosi ovat hyvin valaistut ja näkyvissä. Esikatselu sulkeutuu, kun aloitat testin.",
  askingPermission: "Pyydetään lupaa kameraan…",
  previewAria: "Verkkokameran esikatselu",

  active: "Huijauksenesto päällä",
  mouseOnlyBadge: "Vain hiiri tai kosketus",
  startingCamera: "Käynnistetään kameraa…",
  loadingModels: "Ladataan paikallisia kuvantunnistusmalleja…",
  cameraOn: (n, flagged) =>
    `Kamera päällä · ${n} ${n === 1 ? "tarkistus" : "tarkistusta"}${flagged > 0 ? ` (${flagged} merkitty)` : ""}`,
  cameraDenied: "Kameran käyttö estetty",
  cameraDisconnected: "Kamera irtosi",
  cameraUnavailable: "Kamera ei käytettävissä",
  eventsLogged: (n) =>
    n === 0 ? "Ei merkintöjä" : `${n} ${n === 1 ? "tapahtuma" : "tapahtumaa"} kirjattu`,
  hideCamera: "Piilota kamera",
  showCamera: "Näytä kamera",
  retryCamera: "Yritä kameraa uudelleen",
  enterFullscreen: "Koko näyttö",
  monitoringOn: "Paikallinen kameravalvonta päällä (vain selaimessa)",
  monitoringOnHelp:
    "Kuvat tarkistetaan laitteellasi eikä niitä lähetetä minnekään. Vain merkityt otokset näkyvät hetken lopun raportissa.",
  noteMouseOnly:
    "Huijauksenesto: vain hiiri tai kosketus. Huomion siirtymiset ja estetyt pikanäppäimet kirjataan.",
  noteActive: "Huijauksenesto päällä. Huomion siirtymiset ja estetyt pikanäppäimet kirjataan.",
  paused: "Testi tauolla, näkymä peitetty",
  fullscreenExitedTitle: "Koko näytön tilasta poistuttiin",
  focusLeftTitle: "Huomio siirtyi pois testi-ikkunasta",
  fullscreenExitedHelp:
    "Poistuminen koko näytön tilasta kirjataan luotettavuusraporttiin. Palaa koko näyttöön jatkaaksesi.",
  focusLeftHelp:
    "Välilehden vaihto, toisen sovelluksen avaaminen tai klikkaus testi-ikkunan ulkopuolelle kirjataan luotettavuusraporttiin. Pysy tässä ikkunassa, kunnes olet valmis.",
  returnToFullscreen: "Palaa koko näyttöön",
  resume: "Jatka testiä",
  continueAnyway: "Jatka silti",

  awayNotice: (what, sec) => `${what} (${sec} s) – kirjattu`,
  fullscreenExitNotice: "Koko näytön tilasta poistuttiin – kirjattu raporttiin",
  copyBlocked: "Kopiointi on estetty huijauksenestotilassa.",
  cutBlocked: "Leikkaaminen on estetty huijauksenestotilassa.",
  pasteBlocked: "Liittäminen on estetty huijauksenestotilassa.",
  menuBlocked: "Hiiren oikean painikkeen valikko on estetty huijauksenestotilassa.",
  screenshotNotice: (keys) => `Kuvakaappauksen pikanäppäin (${keys}) havaittiin ja kirjattiin.`,
  devtoolsBlocked: "Kehittäjätyökalujen pikanäppäimet on estetty huijauksenestotilassa.",
  shortcutsBlocked: "Kopioinnin, tulostuksen ja kaiken valinnan pikanäppäimet on estetty.",
  cameraNotice: (finding) => `Kameratarkistus: ${finding}`,
  cameraEnded: "Kamerakuva katkesi ennen testin loppua",
  cameraEndedNotice: "Kamera irtosi – kirjattu luotettavuusraporttiin.",
  cameraCheckFailed: "Kameratarkistusta ei voitu tehdä tällä laitteella.",
  modelsFailed: "Kuvantunnistusmalleja ei saatu ladattua tähän selaimeen.",
  cameraDeniedRetry: "Kameran käyttö estettiin. Salli kamera tai yritä uudelleen.",
  noWebcam: "Verkkokameraa ei löytynyt, tai jokin toinen sovellus käyttää sitä.",

  tagPhone: "Puhelin",
  tagPeople: (n) => `${n} henkilöä`,
  tagCovered: "Kamera peitetty/pimeä",
  tagNobody: "Ketään ei näy",
  tagNoPicture: "Ei kamerakuvaa",
  tagLookingAway: "Pää käännetty pois",
  lensCovered: "Kameran linssi näyttää peitetyltä tai kuva on liian pimeä.",
  phoneSeen: (p) => `Kuvassa näkyy puhelin (varmuus ${p} %)`,
  peopleSeen: (n) => `Kuvassa näkyy ${n} henkilöä`,
  nobodySeen: "Kuvassa ei näy ketään",
  noPicture: "Kamera ei lähettänyt uutta kuvaa (pois päältä, suljettu tai jäätynyt).",
  headDown: "Pää on painunut alas, pois näytöltä",
  phoneInView: (s) => `Puhelin näkyvissä noin ${s} s`,
  lookedDown: (s) => `Katsoi alas noin ${s} s, ehkä puhelinta tai muistiinpanoja`,
  tagLookingDown: "Katse alhaalla",
  lasted: (f, s) => `${f} (noin ${s} s)`,
  totalTime: (d) => `Yhteensä noin ${d}.`,
  headSideways: "Pää on kääntynyt sivulle, pois näytöltä",
  allClear: "Yksi henkilö katsoo näyttöä (tarkistettu selaimessa).",

  microphone: "Kuuntele muita ääniä (mikrofoni, tällä laitteella)",
  microphoneHelp:
    "Selain kuuntelee mikrofonia puheen ja useamman kuin yhden äänen varalta. Ääntä ei tallenneta, säilytetä eikä lähetetä: raporttiin menee vain se, milloin ääniä kuului. Videon tai radion ääni kuulostaa sille samalta kuin ihmisen, ja kaksi korkeudeltaan hyvin lähellä olevaa ääntä voi mennä yhdeksi.",
  startingMicrophone: "Käynnistetään mikrofonia…",
  microphoneOn: (f) => `Mikrofoni päällä${f > 0 ? ` · useita ääniä kuultu ${f}×` : ""}`,
  microphoneDenied: "Mikrofonin käyttö estetty",
  microphoneDisconnected: "Mikrofoni irrotettu",
  microphoneUnavailable: "Mikrofoni ei ole käytettävissä",
  retryMicrophone: "Yritä mikrofonia uudelleen",
  askingMicrophone: "Pyydetään lupaa mikrofoniin…",
  microphoneReady: "Mikrofoni on sallittu. Sitä kuunnellaan vain testin aikana.",
  voicesNotice: "Kuului useampi kuin yksi ääni – kirjattu luotettavuusraporttiin.",
  microphoneEnded: "Mikrofoni lakkasi toimimasta ennen testin loppua",
  microphoneEndedNotice: "Mikrofoni irtosi – kirjattu luotettavuusraporttiin.",
  microphoneDeniedRetry: "Mikrofonin käyttö estettiin. Salli mikrofoni tai yritä uudelleen.",
  noMicrophone: "Mikrofonia ei löytynyt, tai jokin toinen sovellus käyttää sitä.",
  voicesHeard: (n) => `Kuului ${n} eri ääntä`,
  voiceEpisode: (v, sec) => `${v} eri ääntä noin ${sec} s ajan`,
  voicesTitle: (n) => `Kuului useampi kuin yksi ääni (${n}×)`,
  voicesDetail:
    "Mikrofoni kuuli testin aikana puhetta selvästi eri äänillä. Kyse voi olla auttajasta, puhelusta tai taustalla soivasta videosta tai radiosta: kysy asiasta ennen johtopäätöksiä.",
  talkingTitle: (d) => `Puhetta kuului yhteensä noin ${d}`,
  talkingDetail:
    "Pelkkä puhe ei todista mitään: moni lukee tai ajattelee ääneen. Ei vaikuta pisteisiin.",
  microphoneStoppedTitle: "Mikrofoni katkesi kesken testin",
  microphoneStoppedDetail:
    "Mikrofoni lakkasi toimimasta testin aikana, joten ääniä ei sen jälkeen kuunneltu.",
  microphoneNotAllowedTitle: "Mikrofoni ei saanut lupaa",
  microphoneNotAllowedDetail:
    "Mikrofonitarkistus oli päällä, mutta selain ei saanut käyttää mikrofonia, joten ääniä ei kuunneltu.",
  talkingHeard: "Puhetta kuultu",
  voiceLog: (n) => `Kuullut äänet (${n})`,
  textMicrophone: (talk, eps) =>
    `Mikrofoni: puhetta ${talk}, useampi ääni ${eps}× (kuunneltu paikallisesti selaimessa, ääntä ei tallennettu eikä lähetetty)`,
  textVoiceLog: "Useampi kuin yksi ääni (ääntä ei säilytetty):",

  events: {
    tab_switch: "Vaihtoi selaimen välilehteä",
    window_blur: "Huomio siirtyi pois testi-ikkunasta",
    fullscreen_exit: "Poistui koko näytön tilasta",
    copy_attempt: "Kopiointiyritys estetty",
    cut_attempt: "Leikkausyritys estetty",
    paste_attempt: "Liittämisyritys estetty",
    context_menu: "Hiiren oikean painikkeen valikko estetty",
    screenshot_shortcut: "Kuvakaappauksen pikanäppäin havaittu",
    devtools_shortcut: "Kehittäjätyökalujen pikanäppäin havaittu",
    keyboard_blocked: "Pikanäppäin ohitettu (vain hiiri)",
    automation_detected: "Selaimen automaatio havaittu",
    camera_phone_detected: "Kameratarkistus: puhelin tai kamera näkyvissä",
    camera_multiple_people: "Kameratarkistus: kuvassa useita henkilöitä",
    camera_no_person: "Kameratarkistus: kuvassa ei ketään",
    camera_blocked: "Kameratarkistus: linssi peitetty tai pimeä",
    camera_looking_away: "Kameratarkistus: pää käännetty pois näytöltä",
    camera_stream_stopped: "Kamera irtosi testin aikana",
    voice_several: "Mikrofoni: useampi kuin yksi ääni",
    microphone_stopped: "Mikrofoni irtosi testin aikana",
  },
  verdicts: {
    high: "Luotettava suoritus",
    medium: "Tarkistusta suositellaan",
    low: "Merkitty – varmista keskustelussa",
  },
  severities: { info: "TIEDOKSI", warning: "VAROITUS", critical: "VAKAVA" },
  summaryClean: "Suorituksessa ei havaittu mitään poikkeavaa.",
  summaryHigh:
    "Joitain pieniä tapahtumia kirjattiin, mutta selviä merkkejä ulkopuolisesta avusta ei ole.",
  summaryMedium:
    "Huomion siirtymisiä, pikanäppäimiä tai kamerahavaintoja kirjattiin. Käy aikajana läpi ennen kuin luotat tulokseen.",
  summaryLow:
    "Useita luotettavuuteen vaikuttavia merkkejä havaittiin. Suosittelemme haastattelussa 3–5 minuutin tarkistustehtävää.",
  focusLossTitle: (n) => `Poistui testi-ikkunasta ${n} ${n === 1 ? "kerran" : "kertaa"}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Aikaa testi-ikkunan ulkopuolella yhteensä ${away} (`}välilehden vaihtoja ${tabs}, ikkunasta poistumisia ${blurs}${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Kuvakaappauksen pikanäppäin havaittu (${n}×)`,
  screenshotDetail:
    "Testin aikana painettiin kuvakaappauksen näppäinyhdistelmää (esimerkiksi PrintScreen tai Kuvankaappaustyökalu).",
  devtoolsTitle: (n) => `Kehittäjätyökalujen pikanäppäin havaittu (${n}×)`,
  devtoolsDetail:
    "Testin aikana painettiin selaimen tarkastustyökalun tai lähdekoodinäkymän pikanäppäintä.",
  clipboardTitle: (n) =>
    `${n} ${n === 1 ? "estetty leikepöytä- tai valikkoyritys" : "estettyä leikepöytä- tai valikkoyritystä"}`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Kopiointi/leikkaus: ${copyCut}, liittäminen: ${paste}, hiiren oikea painike: ${menu}.`,
  fullscreenTitle: (n) => `Poistui koko näytön tilasta ${n} ${n === 1 ? "kerran" : "kertaa"}`,
  fullscreenDetail:
    "Koko näytön tilasta poistuminen voi tarkoittaa siirtymistä toiseen sovellukseen tai jaettuun näyttöön.",
  automationTitle: "Selaimen automaatio havaittu",
  automationDetail:
    "Selain ilmoitti olevansa automaation (WebDriver) ohjaama. Varmista tulos erillisessä keskustelussa.",
  awayThenRightTitle: (n) => `Vastasi oikein ikkunasta poistumisen jälkeen ${n} kysymykseen`,
  awayThenRightDetail: (list) => `Kysymykset: ${list}.`,
  awayItem: (label, away) => `${label} (poissa ${away})`,
  motionlessTitle: (n) => `Pitkiä liikkumattomia taukoja ennen ${n} oikeaa vastausta`,
  motionlessDetail:
    "Toistuvat yli 14 sekunnin tauot lähes ilman hiiren tai kosketuksen liikettä ennen vaikeiden tehtävien ratkaisua voivat viitata toisen laitteen käyttöön. Harkitse lyhyttä tarkistusta keskustelussa.",
  tooFastTitle: (n) => `${n} oikeaa vastausta alle 1,5 sekunnissa`,
  tooFastDetail:
    "Useita oikeita vastauksia nopeammin kuin tehtävän ehtii tavallisesti edes katsoa.",
  phoneTitle: (n) => `Puhelin tai kamera näkyi kamerakuvassa (${n}×)`,
  phoneDetail:
    "Säännöllinen kuva-analyysi havaitsi testin aikana puhelimen, kameran tai muun laitteen. Varmista aina lyhyessä keskustelussa.",
  peopleTitle: (n) => `Kamerakuvassa useita henkilöitä (${n}×)`,
  peopleDetail:
    "Kamerakuvassa näkyi testin aikana useampi kuin yksi henkilö. Selvitä, auttoiko joku vai kulkiko joku vain ohi.",
  coveredTitle: (n) => `Verkkokamera peitetty, pimeä tai ilman kuvaa (${n}×)`,
  coveredDetail:
    "Kamera oli peitetty, täysin pimeä tai ei lähettänyt uutta kuvaa yhdessä tai useammassa tarkistuksessa.",
  nobodyTitle: (n) => `Kamerakuvassa ei näkynyt ketään (${n}×)`,
  nobodyDetail: "Testin tekijä ei näkynyt kameran edessä yhdessä tai useammassa tarkistuksessa.",
  lookingAwayTitle: (n) => `Pää käännetty pois näytöltä (${n}×)`,
  lookingAwayDetail:
    "Kasvojen tunnistus havaitsi pään kääntyneen sivulle tai painuneen alas. Satunnaiset vilkaisut ovat normaaleja, mutta toistuvat käännökset voivat viitata toiseen näyttöön tai puhelimeen.",
  cameraStoppedTitle: "Kamerakuva katkesi kesken testin",
  cameraStoppedDetail: "Kameran käyttö päättyi ennen kuin testi oli valmis.",
  slowedTitle: (s) => `Kameratarkistus harveni: enintään ${s} s tarkistusten välillä`,
  slowedDetail: (d) =>
    `Kone oli kuormittunut, joten kameraa tarkistettiin harvemmin kuin 2 s välein yhteensä ${d} testin aikana. Lyhyet hetket ovat voineet jäädä huomaamatta.`,
  cameraNotAllowedTitle: "Kameralle ei annettu lupaa",
  cameraNotAllowedDetail:
    "Kameratarkistus oli valittuna, mutta selain ei saanut käyttää verkkokameraa, joten tarkistuksia ei voitu tehdä.",

  reportTitle: "Luotettavuusraportti",
  copyReport: "Kopioi raportti",
  copied: "Raportti kopioitu",
  focusLosses: "Huomio pois",
  timeAway: "Aikaa poissa",
  blockedActions: "Kopiointi / valikko estetty",
  shortcutKeys: "Kuvakaappaus / kehittäjätyökalut",
  cameraChecks: "Kameratarkistukset",
  flaggedCount: (n) => `(${n} merkitty)`,
  snapshotsTitle: (n) => `Merkityt otokset (${n})`,
  snapshotsHelp:
    "Säilytetään hetken vain selaimen muistissa (ei lähetetä eikä tallenneta). Suurenna kuva klikkaamalla.",
  clearSnapshots: "Poista otokset",
  snapshotAlt: (time, label) => `Merkitty otos ${time}, ${label}`,
  snapshotDialog: "Merkitty kameraotos",
  closePreview: "Sulje esikatselu",
  cameraLog: (n) => `Kameratarkistusten loki (${n})`,
  timeline: (n) => `Tapahtumien aikajana (${n})`,
  perQuestion: (n) => `Ajankäyttö kysymyksittäin (${n})`,
  processedLocally:
    "Käsitelty kokonaan selaimessasi – kuvia ei lähetetty eikä tallennettu missään vaiheessa.",
  statusFlagged: "Merkitty",
  statusError: "Virhe",
  statusOk: "OK",
  awayFor: (d) => `(poissa ${d})`,
  colItem: "Tehtävä",
  colGroup: "Taso / ryhmä",
  colTime: "Aika",
  colAway: "Poissa",
  colFocusLosses: "Huomio pois",
  colResult: "Tulos",
  answered: "Vastattu",
  skipped: "Ohitettu",
  right: "Oikein",
  wrong: "Väärin",
  footer:
    "Etävalvonta havaitsee välilehden vaihdot, ikkunasta poistumiset, leikepöydän ja pikanäppäinten käytön sekä epäilyttävät ajankäytön kuviot. Kaikki verkkokameran kuvan ulkopuolella (toinen näyttö, puhelin pöydän alla, joku sivussa) jää selaimelta piiloon, joten varmista tärkeät tulokset 3–5 minuutin tarkistustehtävällä keskustelussa.",

  textHeading: "Talentloom-soveltuvuustestin luotettavuusraportti",
  textTest: (name) => `Testi: ${name}`,
  textResult: (r) => `Tulos: ${r}`,
  textScore: (score, verdict) => `Luotettavuuspisteet: ${score}/100 (${verdict})`,
  textDuration: (d) => `Kesto: ${d}`,
  textFocus: (n, away) => `Huomio pois: ${n} (aikaa poissa: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Estetyt toiminnot (kopiointi/liittäminen/valikko): ${blocked} | Kuvakaappaus-/kehittäjätyökalunäppäimet: ${keys} | Poistumiset koko näytöstä: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Tila: huijauksenesto PÄÄLLÄ${mouseOnly ? " · vain hiiri/kosketus" : " · näppäimistö sallittu"}${cam === null ? "" : ` · kameratarkistus (noin ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Kameratarkistukset: ${done} tehty, ${flagged} merkitty (käsitelty selaimessa, kuvia ei lähetetty eikä tallennettu)`,
  textFindings: "Havainnot:",
  textNoFindings: "Havainnot: ei mitään – puhdas suoritus.",
  textCameraLog: "Kameratarkistusten loki (kuvia ei säilytetty):",
  textTimeline: "Tapahtumien aikajana:",
  textMore: (n) => `…ja ${n} muuta tapahtumaa`,

  page: (n) => `Sivu ${n}`,
  statements: (from, to) => `Väittämät ${from}–${to}`,
  statementsDone: (n) => `${n} väittämään vastattu`,
};
