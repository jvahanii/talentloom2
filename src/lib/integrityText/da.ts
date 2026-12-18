import type { IntegrityText } from "./types";

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const da: IntegrityText = {
  legend: "Snydbeskyttelse og troværdighed",
  turnOn: "Slå snydbeskyttelse til",
  turnOnHelp: (visual) =>
    `Anbefales ved rekruttering. Skjuler »Vis svar«, dækker skærmen, hvis fokus forlader vinduet, blokerer kopiering og højreklik${visual ? ", tegner opgaverne på en beskyttet flade" : ""} og laver en troværdighedsrapport til sidst.`,
  mouseOnly: "Kun mus eller berøring (genvejstaster fra)",
  mouseOnlyHelp:
    "Gør det sværere at bruge hjælpeværktøjer, der styres med genvejstaster. Fjern fluebenet, hvis tastaturet er nødvendigt af hensyn til tilgængelighed.",
  fullscreen: "Bed om fuld skærm",
  fullscreenHelp:
    "Skifter til fuld skærm ved start og registrerer, når du forlader den for et andet vindue eller delt skærm.",
  camera: (sec) => `Lokalt kameratjek (i browseren, cirka hvert ${sec}. sekund)`,
  cameraHelp:
    "Kører lokalt i din browser med MediaPipe (kun billede, ingen lyd). Tjekker antallet af ansigter (0 eller mindst 2), om en telefon kan ses, om hovedet er vendt væk, og om linsen er dækket. Billederne forlader aldrig din enhed: billeder uden fund kasseres med det samme, og kun markerede billeder vises kortvarigt i rapporten.",
  testCamera: "Afprøv kameraet",
  stopPreview: "Luk forhåndsvisningen",
  noWebcamApi: "Browseren understøtter ikke webkamera.",
  allowCamera: "Kameraet blev afvist. Giv adgang til kameraet via browserens adresselinje.",
  cannotOpenCamera: "Webkameraet kunne ikke åbnes. Tjek, at ingen anden app bruger det.",
  cameraReady:
    "Kameraet er klar. Sørg for, at dit ansigt er godt belyst og tydeligt. Forhåndsvisningen lukker, når du starter testen.",
  askingPermission: "Beder om adgang til kameraet …",
  previewAria: "Forhåndsvisning af webkameraet",

  active: "Snydbeskyttelse slået til",
  mouseOnlyBadge: "Kun mus eller berøring",
  startingCamera: "Starter kameraet …",
  loadingModels: "Indlæser lokale billedgenkendelsesmodeller …",
  cameraOn: (n, flagged) =>
    `Kamera tændt · ${n} ${s(n, "tjek", "tjek")}${flagged > 0 ? ` (${flagged} markeret)` : ""}`,
  cameraDenied: "Kameraet blev afvist",
  cameraDisconnected: "Kameraet blev afbrudt",
  cameraUnavailable: "Kameraet er ikke tilgængeligt",
  eventsLogged: (n) =>
    n === 0 ? "Ingen bemærkninger" : `${n} ${s(n, "hændelse", "hændelser")} registreret`,
  hideCamera: "Skjul kameraet",
  showCamera: "Vis kameraet",
  retryCamera: "Prøv kameraet igen",
  enterFullscreen: "Fuld skærm",
  monitoringOn: "Lokal kameraovervågning slået til (kun i browseren)",
  monitoringOnHelp:
    "Billederne tjekkes på din enhed og uploades aldrig. Kun markerede billeder vises kortvarigt i rapporten til sidst.",
  noteMouseOnly:
    "Snydbeskyttelse: kun mus eller berøring. Fokusskift og blokerede genvejstaster registreres.",
  noteActive: "Snydbeskyttelse slået til. Fokusskift og blokerede genvejstaster registreres.",
  paused: "Testen er sat på pause – skærmen er dækket",
  fullscreenExitedTitle: "Fuld skærm blev forladt",
  focusLeftTitle: "Fokus forlod testvinduet",
  fullscreenExitedHelp:
    "At forlade fuld skærm registreres i troværdighedsrapporten. Gå tilbage til fuld skærm for at fortsætte.",
  focusLeftHelp:
    "At skifte fane, åbne en anden app eller klikke uden for testvinduet registreres i troværdighedsrapporten. Bliv i dette vindue, til du er færdig.",
  returnToFullscreen: "Tilbage til fuld skærm",
  resume: "Fortsæt testen",
  continueAnyway: "Fortsæt alligevel",

  awayNotice: (what, sec) => `${what} (${sec} s) – registreret`,
  fullscreenExitNotice: "Fuld skærm blev forladt – registreret i rapporten",
  copyBlocked: "Kopiering er slået fra i snydbeskyttelsestilstand.",
  cutBlocked: "Klip er slået fra i snydbeskyttelsestilstand.",
  pasteBlocked: "Indsætning er slået fra i snydbeskyttelsestilstand.",
  menuBlocked: "Højrekliksmenuen er slået fra i snydbeskyttelsestilstand.",
  screenshotNotice: (keys) => `Genvejstast til skærmbillede (${keys}) blev opdaget og registreret.`,
  devtoolsBlocked: "Genvejstaster til udviklerværktøjer er slået fra i snydbeskyttelsestilstand.",
  shortcutsBlocked: "Genvejstaster til kopiering, udskrivning og marker alt er slået fra.",
  cameraNotice: (finding) => `Kameratjek: ${finding}`,
  cameraEnded: "Kamerabilledet stoppede, før testen var færdig",
  cameraEndedNotice: "Kameraet blev afbrudt – registreret i rapporten.",
  cameraCheckFailed: "Kameratjekket kunne ikke køre på denne enhed.",
  modelsFailed: "Billedgenkendelsesmodellerne kunne ikke indlæses i denne browser.",
  cameraDeniedRetry: "Kameraet blev afvist. Giv adgang, eller prøv igen.",
  noWebcam: "Der blev ikke fundet noget webkamera, eller en anden app bruger det.",

  tagPhone: "Telefon",
  tagPeople: (n) => `${n} personer`,
  tagCovered: "Kamera dækket/mørkt",
  tagNobody: "Ingen synlig",
  tagNoPicture: "Intet kamerabillede",
  tagLookingAway: "Hovedet vendt væk",
  lensCovered: "Kameralinsen ser ud til at være dækket, eller billedet er for mørkt.",
  phoneSeen: (p) => `En telefon kan ses i billedet (sikkerhed ${p} %)`,
  peopleSeen: (n) => `${n} personer kan ses i billedet`,
  nobodySeen: "Ingen person kan ses i billedet",
  noPicture: "Kameraet sendte intet nyt billede (slukket, lukket eller frosset).",
  headDown: "Hovedet er bøjet ned, væk fra skærmen",
  phoneInView: (s) => `Telefon synlig i cirka ${s} s`,
  lookedDown: (s) => `Kiggede ned i cirka ${s} s, måske på en telefon eller noter`,
  tagLookingDown: "Kigger ned",
  lasted: (f, s) => `${f} (ca. ${s} s)`,
  totalTime: (d) => `I alt ca. ${d}.`,
  headSideways: "Hovedet er vendt til siden, væk fra skærmen",
  allClear: "Én person ser mod skærmen (tjekket i browseren).",

  microphone: "Lyt efter andre stemmer (mikrofon, på denne enhed)",
  microphoneHelp:
    "Browseren lytter til mikrofonen efter tale og efter mere end én stemme. Ingen lyd optages, gemmes eller sendes: kun hvornår der blev hørt stemmer, kommer med i rapporten. Stemmer fra en video eller radio lyder ens, og to stemmer med næsten samme tonehøjde kan tælle som én.",
  startingMicrophone: "Starter mikrofonen…",
  microphoneOn: (f) => `Mikrofon tændt${f > 0 ? ` · flere stemmer hørt ${f}×` : ""}`,
  microphoneDenied: "Mikrofonen blev afvist",
  microphoneDisconnected: "Mikrofonen blev afbrudt",
  microphoneUnavailable: "Mikrofonen er ikke tilgængelig",
  retryMicrophone: "Prøv mikrofonen igen",
  askingMicrophone: "Beder om adgang til mikrofonen …",
  microphoneReady: "Mikrofonen er tilladt. Der lyttes kun til den under testen.",
  voicesNotice: "Der blev hørt mere end én stemme – registreret i rapporten.",
  microphoneEnded: "Mikrofonen holdt op med at virke, før testen var færdig",
  microphoneEndedNotice: "Mikrofonen blev afbrudt – registreret i rapporten.",
  microphoneDeniedRetry: "Mikrofonen blev afvist. Giv adgang, eller prøv igen.",
  noMicrophone: "Der blev ikke fundet nogen mikrofon, eller en anden app bruger den.",
  voicesHeard: (n) => `${n} forskellige stemmer hørt`,
  voiceEpisode: (v, sec) => `${v} forskellige stemmer i cirka ${sec} s`,
  voicesTitle: (n) => `Mere end én stemme hørt (${n}×)`,
  voicesDetail:
    "Mikrofonen opfangede tale med tydeligt forskellige stemmer under testen. Det kan være nogen, der hjalp, et opkald eller en video eller radio, der spillede: spørg ind til det, før du drager konklusioner.",
  talkingTitle: (d) => `Tale hørt i alt cirka ${d}`,
  talkingDetail:
    "Tale alene beviser intet: mange læser eller tænker højt. Tæller ikke imod scoren.",
  microphoneStoppedTitle: "Mikrofonen stoppede midt i testen",
  microphoneStoppedDetail:
    "Mikrofonen holdt op med at virke under testen, så der blev ikke lyttet efter stemmer derefter.",
  microphoneNotAllowedTitle: "Mikrofonen fik ikke tilladelse",
  microphoneNotAllowedDetail:
    "Mikrofontjek var slået til, men browseren fik ikke lov at bruge mikrofonen, så der blev ikke lyttet efter stemmer.",
  talkingHeard: "Tale hørt",
  voiceLog: (n) => `Hørte stemmer (${n})`,
  textMicrophone: (talk, eps) =>
    `Mikrofon: tale i ${talk}, mere end én stemme ${eps}× (lyttet lokalt i browseren, ingen lyd optaget eller sendt)`,
  textVoiceLog: "Mere end én stemme (ingen lyd gemt):",

  events: {
    tab_switch: "Skiftede fane i browseren",
    window_blur: "Fokus forlod testvinduet",
    fullscreen_exit: "Forlod fuld skærm",
    copy_attempt: "Kopieringsforsøg blokeret",
    cut_attempt: "Forsøg på at klippe blokeret",
    paste_attempt: "Indsætningsforsøg blokeret",
    context_menu: "Højrekliksmenu blokeret",
    screenshot_shortcut: "Genvejstast til skærmbillede opdaget",
    devtools_shortcut: "Genvejstast til udviklerværktøjer opdaget",
    keyboard_blocked: "Genvejstast ignoreret (kun mus)",
    automation_detected: "Tegn på automatiseret browser",
    camera_phone_detected: "Kameratjek: telefon eller kamera synligt",
    camera_multiple_people: "Kameratjek: flere personer i billedet",
    camera_no_person: "Kameratjek: ingen person i billedet",
    camera_blocked: "Kameratjek: linsen dækket eller mørk",
    camera_looking_away: "Kameratjek: hovedet vendt væk fra skærmen",
    camera_stream_stopped: "Kameraet blev afbrudt under testen",
    voice_several: "Mikrofon: mere end én stemme hørt",
    microphone_stopped: "Mikrofonen blev afbrudt under testen",
  },
  verdicts: {
    high: "Høj troværdighed",
    medium: "Gennemgang anbefales",
    low: "Markeret – bekræft i en samtale",
  },
  severities: { info: "INFO", warning: "ADVARSEL", critical: "ALVORLIG" },
  summaryClean: "Der blev ikke fundet nogen afvigelser under testen.",
  summaryHigh: "Lidt aktivitet blev registreret, men ingen tydelige tegn på hjælp udefra.",
  summaryMedium:
    "Der forekom fokusskift, genvejstaster eller kamerahændelser. Gennemgå tidslinjen nedenfor, før du stoler på resultatet.",
  summaryLow:
    "Flere tegn, der svækker troværdigheden, blev fundet. Vi anbefaler en kontrolopgave på 3–5 minutter i et interview.",
  focusLossTitle: (n) => `Forlod testvinduet ${n} ${s(n, "gang", "gange")}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Samlet tid uden for testvinduet: ${away} (`}${tabs} ${s(tabs, "faneskift", "faneskift")}, ${blurs} ${s(blurs, "gang", "gange")} fokus uden for vinduet${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Genvejstast til skærmbillede opdaget (${n}×)`,
  screenshotDetail:
    "En tastekombination til skærmbillede (f.eks. PrintScreen eller Klippeværktøj) blev trykket under testen.",
  devtoolsTitle: (n) => `Genvejstast til udviklerværktøjer opdaget (${n}×)`,
  devtoolsDetail:
    "En genvejstast til browserens inspektør eller kildekodevisning blev trykket under testen.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "blokeret forsøg", "blokerede forsøg")} med udklipsholder eller menu`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Kopiér/klip: ${copyCut}, indsæt: ${paste}, højreklik: ${menu}.`,
  fullscreenTitle: (n) => `Forlod fuld skærm ${n} ${s(n, "gang", "gange")}`,
  fullscreenDetail:
    "At forlade fuld skærm kan betyde, at man er skiftet til en anden app eller delt skærm.",
  automationTitle: "Automatiseret browser opdaget",
  automationDetail:
    "Browseren oplyste, at den styres automatisk (WebDriver). Bekræft resultatet i en opfølgende samtale.",
  awayThenRightTitle: (n) => `Svarede rigtigt efter at have forladt vinduet ved ${n} spørgsmål`,
  awayThenRightDetail: (list) => `Spørgsmål: ${list}.`,
  awayItem: (label, away) => `${label} (${away} væk)`,
  motionlessTitle: (n) => `Lange pauser uden bevægelse før ${n} rigtige svar`,
  motionlessDetail:
    "Gentagne pauser på over 14 sekunder næsten uden mus- eller berøringsbevægelse, før sværere opgaver løses, kan tyde på, at en anden enhed bruges. Overvej et kort tjek i en samtale.",
  tooFastTitle: (n) => `${n} rigtige svar på under 1,5 sekund`,
  tooFastDetail: "Flere rigtige svar hurtigere, end man normalt når at se på opgaven.",
  phoneTitle: (n) => `Telefon eller kamera set i kamerabilledet (${n}×)`,
  phoneDetail:
    "Den løbende billedanalyse så en telefon, et kamera eller en anden enhed under testen. Bekræft altid i en kort samtale.",
  peopleTitle: (n) => `Flere personer set i kamerabilledet (${n}×)`,
  peopleDetail:
    "Mere end én person var i kamerabilledet under testen. Find ud af, om nogen hjalp, eller om nogen bare gik forbi.",
  coveredTitle: (n) => `Webkameraet dækket, mørkt eller uden billede (${n}×)`,
  coveredDetail:
    "Kameraet var dækket til, helt mørkt eller sendte intet nyt billede ved en eller flere kontroller.",
  nobodyTitle: (n) => `Ingen person i kamerabilledet (${n}×)`,
  nobodyDetail: "Testpersonen var ikke synlig foran kameraet ved et eller flere tjek.",
  lookingAwayTitle: (n) => `Hovedet vendt væk fra skærmen (${n}×)`,
  lookingAwayDetail:
    "Ansigtsgenkendelsen så, at hovedet var vendt til siden eller bøjet ned. Et enkelt blik er normalt; gentagne drejninger kan tyde på en ekstra skærm eller en telefon.",
  cameraStoppedTitle: "Kamerabilledet stoppede midt i testen",
  cameraStoppedDetail: "Adgangen til kameraet ophørte, før testen var færdig.",
  slowedTitle: (s) => `Kameratjekket blev sjældnere: op til ${s} s mellem tjek`,
  slowedDetail: (d) =>
    `Computeren var belastet, så kameraet blev tjekket sjældnere end hvert andet sekund i ${d} af testen. Korte øjeblikke kan være gået ubemærket hen.`,
  cameraNotAllowedTitle: "Kameraet fik ikke tilladelse",
  cameraNotAllowedDetail:
    "Kameratjek var slået til, men browseren fik ikke lov at bruge webkameraet, så der kunne ikke laves tjek.",

  reportTitle: "Troværdighedsrapport",
  copyReport: "Kopiér rapporten",
  copied: "Rapporten er kopieret",
  focusLosses: "Fokus væk",
  timeAway: "Tid væk",
  blockedActions: "Kopiering / menu blokeret",
  shortcutKeys: "Skærmbillede / udviklerværktøjer",
  cameraChecks: "Kameratjek",
  flaggedCount: (n) => `(${n} markeret)`,
  snapshotsTitle: (n) => `Markerede billeder (${n})`,
  snapshotsHelp:
    "Findes kun midlertidigt i browserens hukommelse (uploades eller gemmes aldrig). Klik på et billede for at forstørre det.",
  clearSnapshots: "Fjern billederne",
  snapshotAlt: (time, label) => `Markeret billede ved ${time}, ${label}`,
  snapshotDialog: "Markeret kamerabillede",
  closePreview: "Luk forhåndsvisningen",
  cameraLog: (n) => `Log over kameratjek (${n})`,
  timeline: (n) => `Tidslinje over hændelser (${n})`,
  perQuestion: (n) => `Tid pr. spørgsmål (${n})`,
  processedLocally:
    "Behandlet helt lokalt i din browser – ingen billeder blev uploadet eller gemt.",
  statusFlagged: "Markeret",
  statusError: "Fejl",
  statusOk: "OK",
  awayFor: (d) => `(${d} væk)`,
  colItem: "Opgave",
  colGroup: "Niveau / gruppe",
  colTime: "Tid",
  colAway: "Væk",
  colFocusLosses: "Fokus væk",
  colResult: "Resultat",
  answered: "Besvaret",
  skipped: "Sprunget over",
  right: "Rigtigt",
  wrong: "Forkert",
  footer:
    "Fjernovervågningen opdager faneskift, når fokus forlader vinduet, forsøg med udklipsholder og genvejstaster samt mistænkelige tidsmønstre. Alt uden for webkameraets billede (en ekstra skærm, en telefon under bordet, nogen ved siden af) er skjult for browseren, så supplér vigtige resultater med et tjek på 3–5 minutter i en samtale.",

  textHeading: "Talentloom – troværdighedsrapport for evnetest",
  textTest: (name) => `Test: ${name}`,
  textResult: (r) => `Resultat: ${r}`,
  textScore: (score, verdict) => `Troværdighedsscore: ${score}/100 (${verdict})`,
  textDuration: (d) => `Tid: ${d}`,
  textFocus: (n, away) => `Fokus væk: ${n} (tid væk: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Blokerede handlinger (kopiér/indsæt/menu): ${blocked} | Skærmbillede/udviklerværktøjer: ${keys} | Forlod fuld skærm: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Tilstand: snydbeskyttelse TIL${mouseOnly ? " · kun mus/berøring" : " · tastatur tilladt"}${cam === null ? "" : ` · kameratjek (ca. ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Kameratjek: ${done} udført, ${flagged} markeret (behandlet i browseren, ingen billeder sendt eller gemt)`,
  textFindings: "Fund:",
  textNoFindings: "Fund: ingen – ren gennemførelse.",
  textCameraLog: "Log over kameratjek (ingen billeder gemt):",
  textTimeline: "Tidslinje over hændelser:",
  textMore: (n) => `… og ${n} hændelser mere`,

  page: (n) => `Side ${n}`,
  statements: (from, to) => `Udsagn ${from}–${to}`,
  statementsDone: (n) => `${n} udsagn besvaret`,
};
