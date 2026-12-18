import type { IntegrityText } from "./types";

/** Icelandic counts ending in 1 (but not 11) take the singular. */
const s = (n: number, one: string, many: string) => (n % 10 === 1 && n % 100 !== 11 ? one : many);

export const is: IntegrityText = {
  legend: "Svindlvörn og áreiðanleiki",
  turnOn: "Kveikja á svindlvörn",
  turnOnHelp: (visual) =>
    `Mælt með í ráðningarmati. Felur „Sýna svar“, hylur skjáinn ef fókus fer úr glugganum, lokar á afritun og hægrismell${visual ? ", teiknar þrautirnar á varinn flöt" : ""} og tekur saman áreiðanleikaskýrslu í lokin.`,
  mouseOnly: "Aðeins mús eða snerting (flýtilyklar óvirkir)",
  mouseOnlyHelp:
    "Gerir erfiðara að nota hjálpartæki sem stýrt er með flýtilyklum. Taktu hakið af ef lyklaborðið er nauðsynlegt vegna aðgengis.",
  fullscreen: "Biðja um allan skjáinn",
  fullscreenHelp:
    "Fer í allan skjáinn í byrjun og skráir þegar farið er úr honum í annan glugga eða skiptan skjá.",
  camera: (sec) => `Staðbundin myndavélarskoðun (í vafranum, á um ${sec} sekúndna fresti)`,
  cameraHelp:
    "Keyrir staðbundið í vafranum þínum með MediaPipe (aðeins mynd, ekkert hljóð). Athugar fjölda andlita (0 eða 2+), hvort sími sést, hvort höfði er snúið frá og hvort linsan er hulin. Myndir fara aldrei úr tækinu þínu: myndum án athugasemda er hent strax og aðeins merktar myndir birtast tímabundið í skýrslunni.",
  testCamera: "Prófa myndavélina",
  stopPreview: "Loka forskoðun",
  noWebcamApi: "Þessi vafri styður ekki vefmyndavél.",
  allowCamera: "Aðgangi að myndavél var hafnað. Leyfðu myndavélina í veffangastiku vafrans.",
  cannotOpenCamera: "Ekki tókst að opna vefmyndavélina. Athugaðu að ekkert annað forrit noti hana.",
  cameraReady:
    "Myndavélin er tilbúin. Gættu þess að andlitið sé vel lýst og sjáist greinilega. Forskoðunin lokast þegar þú hefur prófið.",
  askingPermission: "Biður um aðgang að myndavél…",
  previewAria: "Forskoðun vefmyndavélar",

  active: "Svindlvörn virk",
  mouseOnlyBadge: "Aðeins mús eða snerting",
  startingCamera: "Ræsir myndavélina…",
  loadingModels: "Hleður staðbundnum myndgreiningarlíkönum…",
  cameraOn: (n, flagged) =>
    `Myndavél á · ${n} ${s(n, "skoðun", "skoðanir")}${flagged > 0 ? ` (${flagged} merktar)` : ""}`,
  cameraDenied: "Aðgangi að myndavél hafnað",
  cameraDisconnected: "Myndavélin aftengdist",
  cameraUnavailable: "Myndavél ekki tiltæk",
  eventsLogged: (n) => (n === 0 ? "Engar athugasemdir" : `${n} atvik skráð`),
  hideCamera: "Fela myndavél",
  showCamera: "Sýna myndavél",
  retryCamera: "Reyna myndavélina aftur",
  enterFullscreen: "Allur skjárinn",
  monitoringOn: "Staðbundin myndavélarvöktun virk (aðeins í vafra)",
  monitoringOnHelp:
    "Myndirnar eru skoðaðar í tækinu þínu og aldrei sendar. Aðeins merktar myndir birtast tímabundið í skýrslunni í lokin.",
  noteMouseOnly:
    "Svindlvörn: aðeins mús eða snerting. Fókusskipti og útilokaðir flýtilyklar eru skráð.",
  noteActive: "Svindlvörn virk. Fókusskipti og útilokaðir flýtilyklar eru skráð.",
  paused: "Hlé á prófinu – skjárinn hulinn",
  fullscreenExitedTitle: "Farið var úr öllum skjánum",
  focusLeftTitle: "Fókus fór úr prófglugganum",
  fullscreenExitedHelp:
    "Það er skráð í áreiðanleikaskýrsluna þegar farið er úr öllum skjánum. Farðu aftur í allan skjáinn til að halda áfram.",
  focusLeftHelp:
    "Það er skráð í áreiðanleikaskýrsluna ef skipt er um flipa, annað forrit opnað eða smellt utan prófgluggans. Vertu í þessum glugga þar til þú lýkur.",
  returnToFullscreen: "Aftur í allan skjáinn",
  resume: "Halda prófinu áfram",
  continueAnyway: "Halda samt áfram",

  awayNotice: (what, sec) => `${what} (${sec} s) – skráð`,
  fullscreenExitNotice: "Farið úr öllum skjánum – skráð í skýrsluna",
  copyBlocked: "Afritun er óvirk í svindlvörn.",
  cutBlocked: "Klipping er óvirk í svindlvörn.",
  pasteBlocked: "Innsetning er óvirk í svindlvörn.",
  menuBlocked: "Hægrismellsvalmyndin er óvirk í svindlvörn.",
  screenshotNotice: (keys) => `Flýtilykill fyrir skjámynd (${keys}) greindist og var skráður.`,
  devtoolsBlocked: "Flýtilyklar fyrir þróunartól eru óvirkir í svindlvörn.",
  shortcutsBlocked: "Flýtilyklar fyrir afritun, prentun og að velja allt eru óvirkir.",
  cameraNotice: (finding) => `Myndavélarskoðun: ${finding}`,
  cameraEnded: "Myndstraumur rofnaði áður en prófinu lauk",
  cameraEndedNotice: "Myndavélin aftengdist – skráð í áreiðanleikaskýrsluna.",
  cameraCheckFailed: "Ekki tókst að keyra myndavélarskoðun í þessu tæki.",
  modelsFailed: "Ekki tókst að hlaða myndgreiningarlíkönunum í þessum vafra.",
  cameraDeniedRetry: "Aðgangi að myndavél var hafnað. Leyfðu myndavélina eða reyndu aftur.",
  noWebcam: "Engin vefmyndavél fannst, eða annað forrit notar hana.",

  tagPhone: "Sími",
  tagPeople: (n) => `${n} manns`,
  tagCovered: "Myndavél hulin/dimm",
  tagNobody: "Enginn sést",
  tagNoPicture: "Engin mynd frá myndavél",
  tagLookingAway: "Höfði snúið frá",
  lensCovered: "Linsa myndavélarinnar virðist hulin eða myndin of dimm.",
  phoneSeen: (p) => `Sími sést á myndinni (vissa ${p}%)`,
  peopleSeen: (n) => `${n} manns sjást á myndinni`,
  nobodySeen: "Enginn sést á myndinni",
  noPicture: "Myndavélin sendi enga nýja mynd (slökkt, lokuð eða frosin).",
  headDown: "Höfuðið hallar niður, frá skjánum",
  phoneInView: (s) => `Sími sýnilegur í um ${s} s`,
  lookedDown: (s) => `Horfði niður í um ${s} s, mögulega á síma eða minnispunkta`,
  tagLookingDown: "Horfir niður",
  lasted: (f, s) => `${f} (um ${s} s)`,
  totalTime: (d) => `Samtals um ${d}.`,
  headSideways: "Höfðinu er snúið til hliðar, frá skjánum",
  allClear: "Einn einstaklingur horfir á skjáinn (skoðað í vafranum).",

  microphone: "Hlusta eftir öðrum röddum (hljóðnemi, í þessu tæki)",
  microphoneHelp:
    "Vafrinn hlustar á hljóðnemann eftir tali og eftir fleiri en einni rödd. Ekkert hljóð er tekið upp, geymt eða sent: aðeins hvenær raddir heyrðust fer í skýrsluna. Raddir úr myndbandi eða útvarpi hljóma eins, og tvær raddir með nær sömu tónhæð geta talist ein.",
  startingMicrophone: "Ræsir hljóðnemann…",
  microphoneOn: (f) => `Hljóðnemi á${f > 0 ? ` · fleiri raddir heyrðust ${f}×` : ""}`,
  microphoneDenied: "Aðgangi að hljóðnema hafnað",
  microphoneDisconnected: "Hljóðneminn aftengdist",
  microphoneUnavailable: "Hljóðnemi ekki tiltækur",
  retryMicrophone: "Reyna hljóðnemann aftur",
  askingMicrophone: "Biður um aðgang að hljóðnema…",
  microphoneReady: "Hljóðneminn er leyfður. Aðeins er hlustað á hann á meðan prófinu stendur.",
  voicesNotice: "Fleiri en ein rödd heyrðist – skráð í áreiðanleikaskýrsluna.",
  microphoneEnded: "Hljóðneminn hætti að virka áður en prófinu lauk",
  microphoneEndedNotice: "Hljóðneminn aftengdist – skráð í áreiðanleikaskýrsluna.",
  microphoneDeniedRetry: "Aðgangi að hljóðnema var hafnað. Leyfðu hljóðnemann eða reyndu aftur.",
  noMicrophone: "Enginn hljóðnemi fannst, eða annað forrit notar hann.",
  voicesHeard: (n) => `${n} ólíkar raddir heyrðust`,
  voiceEpisode: (v, sec) => `${v} ólíkar raddir í um ${sec} s`,
  voicesTitle: (n) => `Fleiri en ein rödd heyrðist (${n}×)`,
  voicesDetail:
    "Hljóðneminn nam tal með greinilega ólíkum röddum á meðan prófinu stóð. Það getur verið einhver að hjálpa, símtal eða myndband eða útvarp í gangi: spurðu út í það áður en þú dregur ályktanir.",
  talkingTitle: (d) => `Tal heyrðist samtals í um ${d}`,
  talkingDetail:
    "Tal eitt og sér sannar ekkert: margir lesa eða hugsa upphátt. Dregur ekki úr einkunn.",
  microphoneStoppedTitle: "Hljóðneminn rofnaði í miðju prófi",
  microphoneStoppedDetail:
    "Hljóðneminn hætti að virka á meðan prófinu stóð, svo ekki var hlustað eftir röddum eftir það.",
  microphoneNotAllowedTitle: "Hljóðneminn fékk ekki leyfi",
  microphoneNotAllowedDetail:
    "Kveikt var á hljóðnemaskoðun en vafrinn fékk ekki aðgang að hljóðnemanum svo ekki var hlustað eftir röddum.",
  talkingHeard: "Tal heyrðist",
  voiceLog: (n) => `Raddir sem heyrðust (${n})`,
  textMicrophone: (talk, eps) =>
    `Hljóðnemi: tal í ${talk}, fleiri en ein rödd ${eps}× (hlustað staðbundið í vafranum, ekkert hljóð tekið upp né sent)`,
  textVoiceLog: "Fleiri en ein rödd (ekkert hljóð geymt):",

  events: {
    tab_switch: "Skipti um flipa í vafranum",
    window_blur: "Fókus fór úr prófglugganum",
    fullscreen_exit: "Fór úr öllum skjánum",
    copy_attempt: "Tilraun til afritunar stöðvuð",
    cut_attempt: "Tilraun til klippingar stöðvuð",
    paste_attempt: "Tilraun til innsetningar stöðvuð",
    context_menu: "Hægrismellsvalmynd stöðvuð",
    screenshot_shortcut: "Flýtilykill fyrir skjámynd greindist",
    devtools_shortcut: "Flýtilykill fyrir þróunartól greindist",
    keyboard_blocked: "Flýtilykli sleppt (aðeins mús)",
    automation_detected: "Merki um sjálfvirkan vafra",
    camera_phone_detected: "Myndavélarskoðun: sími eða myndavél sést",
    camera_multiple_people: "Myndavélarskoðun: fleiri en einn á myndinni",
    camera_no_person: "Myndavélarskoðun: enginn á myndinni",
    camera_blocked: "Myndavélarskoðun: linsa hulin eða dimm",
    camera_looking_away: "Myndavélarskoðun: höfði snúið frá skjánum",
    camera_stream_stopped: "Myndavélin aftengdist á meðan prófinu stóð",
    voice_several: "Hljóðnemi: fleiri en ein rödd heyrðist",
    microphone_stopped: "Hljóðneminn aftengdist á meðan prófinu stóð",
  },
  verdicts: {
    high: "Mikill áreiðanleiki",
    medium: "Mælt með yfirferð",
    low: "Merkt – staðfestu í samtali",
  },
  severities: { info: "UPPLÝSINGAR", warning: "VIÐVÖRUN", critical: "ALVARLEGT" },
  summaryClean: "Ekkert óeðlilegt greindist í prófinu.",
  summaryHigh: "Smávægileg virkni var skráð en engin skýr merki um utanaðkomandi aðstoð.",
  summaryMedium:
    "Einhver fókusskipti, flýtilyklar eða myndavélaratvik komu upp. Farðu yfir tímalínuna hér fyrir neðan áður en þú treystir niðurstöðunni.",
  summaryLow:
    "Mörg merki um skertan áreiðanleika greindust. Við mælum með 3–5 mínútna staðfestingarverkefni í viðtali.",
  focusLossTitle: (n) => `Fór úr prófglugganum ${n} ${s(n, "sinni", "sinnum")}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Samtals tími utan prófgluggans: ${away} (`}flipaskipti: ${tabs}, fókus úr glugga: ${blurs}${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Flýtilykill fyrir skjámynd greindist (${n}×)`,
  screenshotDetail:
    "Ýtt var á lyklasamsetningu fyrir skjámynd (t.d. PrintScreen eða klippitól) á meðan prófinu stóð.",
  devtoolsTitle: (n) => `Flýtilykill fyrir þróunartól greindist (${n}×)`,
  devtoolsDetail:
    "Ýtt var á flýtilykil fyrir skoðunartól vafrans eða frumkóðasýn á meðan prófinu stóð.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "stöðvuð tilraun", "stöðvaðar tilraunir")} með klippiborð eða valmynd`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Afrita/klippa: ${copyCut}, líma: ${paste}, hægrismellur: ${menu}.`,
  fullscreenTitle: (n) => `Fór úr öllum skjánum ${n} ${s(n, "sinni", "sinnum")}`,
  fullscreenDetail:
    "Að fara úr öllum skjánum getur bent til þess að skipt hafi verið yfir í annað forrit eða skiptan skjá.",
  automationTitle: "Sjálfvirkur vafri greindist",
  automationDetail:
    "Vafrinn gaf til kynna að honum sé stýrt sjálfvirkt (WebDriver). Staðfestu niðurstöðuna í eftirfylgnisamtali.",
  awayThenRightTitle: (n) =>
    `Svaraði rétt eftir að hafa farið úr glugganum í ${n} ${s(n, "spurningu", "spurningum")}`,
  awayThenRightDetail: (list) => `Spurningar: ${list}.`,
  awayItem: (label, away) => `${label} (${away} í burtu)`,
  motionlessTitle: (n) => `Löng hlé án hreyfingar á undan ${n} réttum svörum`,
  motionlessDetail:
    "Endurtekin hlé, 14 sekúndur eða lengur, nánast án hreyfingar músar eða snertingar áður en erfiðari verkefni eru leyst geta bent til notkunar annars tækis. Íhugaðu stutta staðfestingu í samtali.",
  tooFastTitle: (n) => `${n} rétt svör á innan við 1,5 sekúndu`,
  tooFastDetail: "Mörg rétt svör hraðar en venjulega gefst tími til að líta á verkefnið.",
  phoneTitle: (n) => `Sími eða myndavél sást á myndinni (${n}×)`,
  phoneDetail:
    "Regluleg myndgreining kom auga á síma, myndavél eða annað tæki á meðan prófinu stóð. Staðfestu það alltaf í stuttu samtali.",
  peopleTitle: (n) => `Fleiri en einn sáust á myndinni (${n}×)`,
  peopleDetail:
    "Fleiri en einn einstaklingur sást á myndinni á meðan prófinu stóð. Kannaðu hvort einhver aðstoðaði eða gekk bara fram hjá.",
  coveredTitle: (n) => `Vefmyndavél hulin, dimm eða án myndar (${n}×)`,
  coveredDetail:
    "Myndavélin var hulin, alveg dimm eða sendi enga nýja mynd í einni eða fleiri athugunum.",
  nobodyTitle: (n) => `Enginn sást á myndinni (${n}×)`,
  nobodyDetail: "Próftakinn sást ekki fyrir framan myndavélina í einni eða fleiri skoðunum.",
  lookingAwayTitle: (n) => `Höfði snúið frá skjánum (${n}×)`,
  lookingAwayDetail:
    "Andlitsgreiningin tók eftir að höfðinu var snúið til hliðar eða það hallaði niður. Stöku augnagotur eru eðlilegar; endurteknar hreyfingar geta bent til annars skjás eða síma.",
  cameraStoppedTitle: "Myndstraumur rofnaði í miðju prófi",
  cameraStoppedDetail: "Aðgangur að myndavélinni rofnaði áður en prófinu lauk.",
  slowedTitle: (s) => `Myndavélarskoðun varð strjálli: allt að ${s} s á milli skoðana`,
  slowedDetail: (d) =>
    `Tölvan var undir álagi, svo myndavélin var skoðuð sjaldnar en á 2 s fresti í ${d} af prófinu. Stutt augnablik gætu hafa farið fram hjá.`,
  cameraNotAllowedTitle: "Myndavélin fékk ekki leyfi",
  cameraNotAllowedDetail:
    "Kveikt var á myndavélarskoðun en vafrinn fékk ekki aðgang að vefmyndavélinni svo engar skoðanir fóru fram.",

  reportTitle: "Áreiðanleikaskýrsla",
  copyReport: "Afrita skýrslu",
  copied: "Skýrsla afrituð",
  focusLosses: "Fókus fór",
  timeAway: "Tími í burtu",
  blockedActions: "Afritun / valmynd stöðvuð",
  shortcutKeys: "Skjámynd / þróunartól",
  cameraChecks: "Myndavélarskoðanir",
  flaggedCount: (n) => `(${n} merktar)`,
  snapshotsTitle: (n) => `Merktar myndir (${n})`,
  snapshotsHelp:
    "Geymdar tímabundið aðeins í minni vafrans (aldrei sendar né vistaðar). Smelltu á mynd til að stækka hana.",
  clearSnapshots: "Eyða myndum",
  snapshotAlt: (time, label) => `Merkt mynd á ${time}, ${label}`,
  snapshotDialog: "Merkt mynd úr vefmyndavél",
  closePreview: "Loka forskoðun",
  cameraLog: (n) => `Skrá yfir myndavélarskoðanir (${n})`,
  timeline: (n) => `Tímalína atvika (${n})`,
  perQuestion: (n) => `Tími á hverja spurningu (${n})`,
  processedLocally: "Unnið að öllu leyti í vafranum þínum – engar myndir voru sendar né vistaðar.",
  statusFlagged: "Merkt",
  statusError: "Villa",
  statusOk: "Í lagi",
  awayFor: (d) => `(${d} í burtu)`,
  colItem: "Verkefni",
  colGroup: "Stig / hópur",
  colTime: "Tími",
  colAway: "Í burtu",
  colFocusLosses: "Fókus fór",
  colResult: "Niðurstaða",
  answered: "Svarað",
  skipped: "Sleppt",
  right: "Rétt",
  wrong: "Rangt",
  footer:
    "Fjarvöktunin greinir flipaskipti, þegar fókus fer úr glugga, tilraunir með klippiborð og flýtilykla og grunsamlegt tímamynstur. Allt utan myndsviðs vefmyndavélarinnar (annar skjár, sími undir borðinu, einhver til hliðar) er vafranum hulið, svo staðfestu mikilvægar niðurstöður með 3–5 mínútna verkefni í samtali.",

  textHeading: "Talentloom – áreiðanleikaskýrsla hæfniprófs",
  textTest: (name) => `Próf: ${name}`,
  textResult: (r) => `Niðurstaða: ${r}`,
  textScore: (score, verdict) => `Áreiðanleikaeinkunn: ${score}/100 (${verdict})`,
  textDuration: (d) => `Tími: ${d}`,
  textFocus: (n, away) => `Fókus fór: ${n} (tími í burtu: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Stöðvaðar aðgerðir (afrita/líma/valmynd): ${blocked} | Skjámynd/þróunartól: ${keys} | Farið úr öllum skjánum: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Stilling: svindlvörn Á${mouseOnly ? " · aðeins mús/snerting" : " · lyklaborð leyft"}${cam === null ? "" : ` · myndavélarskoðun (um ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Myndavélarskoðanir: ${done} gerðar, ${flagged} merktar (unnið í vafranum, engar myndir sendar né vistaðar)`,
  textFindings: "Athugasemdir:",
  textNoFindings: "Athugasemdir: engar – hreint próf.",
  textCameraLog: "Skrá yfir myndavélarskoðanir (engar myndir geymdar):",
  textTimeline: "Tímalína atvika:",
  textMore: (n) => `…og ${n} atvik til viðbótar`,

  page: (n) => `Síða ${n}`,
  statements: (from, to) => `Fullyrðingar ${from}–${to}`,
  statementsDone: (n) => `${n} ${s(n, "fullyrðingu svarað", "fullyrðingum svarað")}`,
};
