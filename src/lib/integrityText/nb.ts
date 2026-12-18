import type { IntegrityText } from "./types";

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const nb: IntegrityText = {
  legend: "Juksevern og pålitelighet",
  turnOn: "Slå på juksevern",
  turnOnHelp: (visual) =>
    `Anbefales ved rekruttering. Skjuler «Vis svar», dekker skjermen hvis fokus forlater vinduet, blokkerer kopiering og høyreklikk${visual ? ", tegner oppgavene på en beskyttet flate" : ""} og lager en pålitelighetsrapport til slutt.`,
  mouseOnly: "Bare mus eller berøring (hurtigtaster av)",
  mouseOnlyHelp:
    "Gjør det vanskeligere å bruke hjelpemidler som styres med hurtigtaster. Fjern haken hvis tastaturet trengs av hensyn til tilgjengelighet.",
  fullscreen: "Be om fullskjerm",
  fullscreenHelp:
    "Går til fullskjerm ved start og registrerer når du forlater den for et annet vindu eller delt skjerm.",
  camera: (sec) => `Lokal kamerasjekk (i nettleseren, omtrent hvert ${sec}. sekund)`,
  cameraHelp:
    "Kjører lokalt i nettleseren din med MediaPipe (bare bilde, ingen lyd). Sjekker antall ansikter (0 eller minst 2), om en telefon synes, om hodet er vendt bort og om linsen er dekket. Bildene forlater aldri enheten din: bilder uten funn kastes med en gang, og bare flaggede bilder vises en kort stund i rapporten.",
  testCamera: "Test kameraet",
  stopPreview: "Lukk forhåndsvisningen",
  noWebcamApi: "Nettleseren støtter ikke webkamera.",
  allowCamera: "Kameraet ble avvist. Gi tilgang til kameraet via nettleserens adresselinje.",
  cannotOpenCamera: "Kunne ikke åpne webkameraet. Sjekk at ingen annen app bruker det.",
  cameraReady:
    "Kameraet er klart. Sørg for at ansiktet ditt er godt opplyst og synlig. Forhåndsvisningen lukkes når du starter testen.",
  askingPermission: "Ber om tilgang til kameraet …",
  previewAria: "Forhåndsvisning av webkameraet",

  active: "Juksevern på",
  mouseOnlyBadge: "Bare mus eller berøring",
  startingCamera: "Starter kameraet …",
  loadingModels: "Laster inn lokale bildegjenkjenningsmodeller …",
  cameraOn: (n, flagged) =>
    `Kamera på · ${n} ${s(n, "sjekk", "sjekker")}${flagged > 0 ? ` (${flagged} flagget)` : ""}`,
  cameraDenied: "Kameraet ble avvist",
  cameraDisconnected: "Kameraet ble koblet fra",
  cameraUnavailable: "Kameraet er ikke tilgjengelig",
  eventsLogged: (n) =>
    n === 0 ? "Ingen merknader" : `${n} ${s(n, "hendelse", "hendelser")} registrert`,
  hideCamera: "Skjul kameraet",
  showCamera: "Vis kameraet",
  retryCamera: "Prøv kameraet igjen",
  enterFullscreen: "Fullskjerm",
  monitoringOn: "Lokal kameraovervåking på (bare i nettleseren)",
  monitoringOnHelp:
    "Bildene sjekkes på enheten din og lastes aldri opp. Bare flaggede bilder vises en kort stund i rapporten til slutt.",
  noteMouseOnly:
    "Juksevern: bare mus eller berøring. Fokusbytter og blokkerte hurtigtaster registreres.",
  noteActive: "Juksevern på. Fokusbytter og blokkerte hurtigtaster registreres.",
  paused: "Testen er satt på pause – skjermen er dekket",
  fullscreenExitedTitle: "Fullskjerm ble avsluttet",
  focusLeftTitle: "Fokus forlot testvinduet",
  fullscreenExitedHelp:
    "Å forlate fullskjerm registreres i pålitelighetsrapporten. Gå tilbake til fullskjerm for å fortsette.",
  focusLeftHelp:
    "Å bytte fane, åpne en annen app eller klikke utenfor testvinduet registreres i pålitelighetsrapporten. Bli i dette vinduet til du er ferdig.",
  returnToFullscreen: "Tilbake til fullskjerm",
  resume: "Fortsett testen",
  continueAnyway: "Fortsett likevel",

  awayNotice: (what, sec) => `${what} (${sec} s) – registrert`,
  fullscreenExitNotice: "Fullskjerm ble avsluttet – registrert i rapporten",
  copyBlocked: "Kopiering er slått av i juksevernmodus.",
  cutBlocked: "Klipp ut er slått av i juksevernmodus.",
  pasteBlocked: "Innliming er slått av i juksevernmodus.",
  menuBlocked: "Høyreklikkmenyen er slått av i juksevernmodus.",
  screenshotNotice: (keys) => `Hurtigtast for skjermbilde (${keys}) ble oppdaget og registrert.`,
  devtoolsBlocked: "Hurtigtaster for utviklerverktøy er slått av i juksevernmodus.",
  shortcutsBlocked: "Hurtigtaster for kopiering, utskrift og merk alt er slått av.",
  cameraNotice: (finding) => `Kamerasjekk: ${finding}`,
  cameraEnded: "Kamerabildet stoppet før testen var ferdig",
  cameraEndedNotice: "Kameraet ble koblet fra – registrert i rapporten.",
  cameraCheckFailed: "Kamerasjekken kunne ikke kjøres på denne enheten.",
  modelsFailed: "Kunne ikke laste inn bildegjenkjenningsmodellene i denne nettleseren.",
  cameraDeniedRetry: "Kameraet ble avvist. Gi tilgang eller prøv igjen.",
  noWebcam: "Fant ikke noe webkamera, eller en annen app bruker det.",

  tagPhone: "Telefon",
  tagPeople: (n) => `${n} personer`,
  tagCovered: "Kamera dekket/mørkt",
  tagNobody: "Ingen synlig",
  tagNoPicture: "Ikke noe kamerabilde",
  tagLookingAway: "Hodet vendt bort",
  lensCovered: "Kameralinsen ser ut til å være dekket, eller bildet er for mørkt.",
  phoneSeen: (p) => `En telefon synes i bildet (sikkerhet ${p} %)`,
  peopleSeen: (n) => `${n} personer synes i bildet`,
  nobodySeen: "Ingen person synes i bildet",
  noPicture: "Kameraet sendte ikke noe nytt bilde (slått av, lukket eller frosset).",
  headDown: "Hodet er bøyd ned, bort fra skjermen",
  phoneInView: (s) => `Telefon synlig i omtrent ${s} s`,
  lookedDown: (s) => `Så ned i omtrent ${s} s, kanskje på en telefon eller notater`,
  tagLookingDown: "Ser ned",
  lasted: (f, s) => `${f} (omtrent ${s} s)`,
  totalTime: (d) => `Totalt omtrent ${d}.`,
  headSideways: "Hodet er vendt til siden, bort fra skjermen",
  allClear: "Én person ser mot skjermen (sjekket i nettleseren).",

  microphone: "Lytt etter andre stemmer (mikrofon, på denne enheten)",
  microphoneHelp:
    "Nettleseren lytter på mikrofonen etter tale og etter mer enn én stemme. Ingen lyd tas opp, lagres eller sendes: bare når stemmer ble hørt, går inn i rapporten. Stemmer fra en video eller radio høres like ut, og to stemmer med nesten samme tonehøyde kan telle som én.",
  startingMicrophone: "Starter mikrofonen…",
  microphoneOn: (f) => `Mikrofon på${f > 0 ? ` · flere stemmer hørt ${f}×` : ""}`,
  microphoneDenied: "Mikrofonen ble avvist",
  microphoneDisconnected: "Mikrofonen ble koblet fra",
  microphoneUnavailable: "Mikrofonen er ikke tilgjengelig",
  retryMicrophone: "Prøv mikrofonen igjen",
  voicesNotice: "Mer enn én stemme ble hørt – registrert i rapporten.",
  microphoneEnded: "Mikrofonen sluttet å virke før testen var ferdig",
  microphoneEndedNotice: "Mikrofonen ble koblet fra – registrert i rapporten.",
  microphoneDeniedRetry: "Mikrofonen ble avvist. Gi tilgang eller prøv igjen.",
  noMicrophone: "Fant ingen mikrofon, eller en annen app bruker den.",
  voicesHeard: (n) => `${n} ulike stemmer hørt`,
  voiceEpisode: (v, sec) => `${v} ulike stemmer i omtrent ${sec} s`,
  voicesTitle: (n) => `Mer enn én stemme hørt (${n}×)`,
  voicesDetail:
    "Mikrofonen fanget opp tale med tydelig ulike stemmer under testen. Det kan være noen som hjalp, en samtale eller en video eller radio som spilte: spør om det før du trekker konklusjoner.",
  talkingTitle: (d) => `Tale hørt i til sammen omtrent ${d}`,
  talkingDetail:
    "Tale alene beviser ingenting: mange leser eller tenker høyt. Teller ikke mot poengsummen.",
  microphoneStoppedTitle: "Mikrofonen stoppet midt i testen",
  microphoneStoppedDetail:
    "Mikrofonen sluttet å virke under testen, så det ble ikke lyttet etter stemmer etter det.",
  microphoneNotAllowedTitle: "Mikrofonen fikk ikke tillatelse",
  microphoneNotAllowedDetail:
    "Mikrofonsjekk var slått på, men nettleseren fikk ikke bruke mikrofonen, så det ble ikke lyttet etter stemmer.",
  talkingHeard: "Tale hørt",
  voiceLog: (n) => `Hørte stemmer (${n})`,
  textMicrophone: (talk, eps) =>
    `Mikrofon: tale i ${talk}, mer enn én stemme ${eps}× (lyttet lokalt i nettleseren, ingen lyd tatt opp eller sendt)`,
  textVoiceLog: "Mer enn én stemme (ingen lyd lagret):",

  events: {
    tab_switch: "Byttet fane i nettleseren",
    window_blur: "Fokus forlot testvinduet",
    fullscreen_exit: "Forlot fullskjerm",
    copy_attempt: "Kopieringsforsøk blokkert",
    cut_attempt: "Forsøk på å klippe ut blokkert",
    paste_attempt: "Innlimingsforsøk blokkert",
    context_menu: "Høyreklikkmeny blokkert",
    screenshot_shortcut: "Hurtigtast for skjermbilde oppdaget",
    devtools_shortcut: "Hurtigtast for utviklerverktøy oppdaget",
    keyboard_blocked: "Hurtigtast ignorert (bare mus)",
    automation_detected: "Tegn på automatisert nettleser",
    camera_phone_detected: "Kamerasjekk: telefon eller kamera synlig",
    camera_multiple_people: "Kamerasjekk: flere personer i bildet",
    camera_no_person: "Kamerasjekk: ingen person i bildet",
    camera_blocked: "Kamerasjekk: linsen dekket eller mørk",
    camera_looking_away: "Kamerasjekk: hodet vendt bort fra skjermen",
    camera_stream_stopped: "Kameraet ble koblet fra under testen",
    voice_several: "Mikrofon: mer enn én stemme hørt",
    microphone_stopped: "Mikrofonen ble koblet fra under testen",
  },
  verdicts: {
    high: "Høy pålitelighet",
    medium: "Gjennomgang anbefales",
    low: "Flagget – bekreft i samtale",
  },
  severities: { info: "INFO", warning: "ADVARSEL", critical: "ALVORLIG" },
  summaryClean: "Ingen avvik ble oppdaget under testen.",
  summaryHigh: "Litt aktivitet ble registrert, men ingen tydelige tegn på hjelp utenfra.",
  summaryMedium:
    "Det forekom fokusbytter, hurtigtaster eller kamerahendelser. Gå gjennom tidslinjen nedenfor før du stoler på resultatet.",
  summaryLow:
    "Flere tegn som svekker påliteligheten ble oppdaget. Vi anbefaler en kontrolloppgave på 3–5 minutter i et intervju.",
  focusLossTitle: (n) => `Forlot testvinduet ${n} ${s(n, "gang", "ganger")}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Samlet tid utenfor testvinduet: ${away} (`}${tabs} ${s(tabs, "fanebytte", "fanebytter")}, ${blurs} ${s(blurs, "gang", "ganger")} fokus utenfor vinduet${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Hurtigtast for skjermbilde oppdaget (${n}×)`,
  screenshotDetail:
    "En tastekombinasjon for skjermbilde (for eksempel PrintScreen eller Utklippsverktøy) ble trykket under testen.",
  devtoolsTitle: (n) => `Hurtigtast for utviklerverktøy oppdaget (${n}×)`,
  devtoolsDetail:
    "En hurtigtast for nettleserens inspektør eller kildekodevisning ble trykket under testen.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "blokkert forsøk", "blokkerte forsøk")} med utklipp eller meny`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Kopier/klipp ut: ${copyCut}, lim inn: ${paste}, høyreklikk: ${menu}.`,
  fullscreenTitle: (n) => `Forlot fullskjerm ${n} ${s(n, "gang", "ganger")}`,
  fullscreenDetail: "Å forlate fullskjerm kan bety bytte til en annen app eller delt skjerm.",
  automationTitle: "Automatisert nettleser oppdaget",
  automationDetail:
    "Nettleseren oppga at den styres automatisk (WebDriver). Bekreft resultatet i en oppfølgingssamtale.",
  awayThenRightTitle: (n) => `Svarte riktig etter å ha forlatt vinduet på ${n} spørsmål`,
  awayThenRightDetail: (list) => `Spørsmål: ${list}.`,
  awayItem: (label, away) => `${label} (${away} borte)`,
  motionlessTitle: (n) => `Lange pauser uten bevegelse før ${n} riktige svar`,
  motionlessDetail:
    "Gjentatte pauser på over 14 sekunder nesten uten mus- eller berøringsbevegelse før vanskeligere oppgaver løses, kan tyde på at en annen enhet brukes. Vurder en kort kontroll i samtale.",
  tooFastTitle: (n) => `${n} riktige svar på under 1,5 sekunder`,
  tooFastDetail: "Flere riktige svar raskere enn man vanligvis rekker å se på oppgaven.",
  phoneTitle: (n) => `Telefon eller kamera sett i kamerabildet (${n}×)`,
  phoneDetail:
    "Den jevnlige bildeanalysen så en telefon, et kamera eller en annen enhet under testen. Bekreft alltid i en kort samtale.",
  peopleTitle: (n) => `Flere personer sett i kamerabildet (${n}×)`,
  peopleDetail:
    "Mer enn én person var i kamerabildet under testen. Finn ut om noen hjalp til eller bare gikk forbi.",
  coveredTitle: (n) => `Webkameraet dekket, mørkt eller uten bilde (${n}×)`,
  coveredDetail:
    "Kameraet var tildekket, helt mørkt eller sendte ikke noe nytt bilde ved én eller flere kontroller.",
  nobodyTitle: (n) => `Ingen person i kamerabildet (${n}×)`,
  nobodyDetail: "Testdeltakeren var ikke synlig foran kameraet ved én eller flere sjekker.",
  lookingAwayTitle: (n) => `Hodet vendt bort fra skjermen (${n}×)`,
  lookingAwayDetail:
    "Ansiktsgjenkjenningen så at hodet var vendt til siden eller bøyd ned. Et og annet blikk er normalt; gjentatte vendinger kan tyde på en ekstra skjerm eller en telefon.",
  cameraStoppedTitle: "Kamerabildet stoppet midt i testen",
  cameraStoppedDetail: "Tilgangen til kameraet tok slutt før testen var ferdig.",
  slowedTitle: (s) => `Kamerasjekken ble sjeldnere: opptil ${s} s mellom sjekkene`,
  slowedDetail: (d) =>
    `Datamaskinen var belastet, så kameraet ble sjekket sjeldnere enn hvert andre sekund i ${d} av testen. Korte øyeblikk kan ha gått upåaktet hen.`,
  cameraNotAllowedTitle: "Kameraet fikk ikke tillatelse",
  cameraNotAllowedDetail:
    "Kamerasjekk var slått på, men nettleseren fikk ikke bruke webkameraet, så ingen sjekker kunne gjøres.",

  reportTitle: "Pålitelighetsrapport",
  copyReport: "Kopier rapporten",
  copied: "Rapporten er kopiert",
  focusLosses: "Fokus borte",
  timeAway: "Tid borte",
  blockedActions: "Kopiering / meny blokkert",
  shortcutKeys: "Skjermbilde / utviklerverktøy",
  cameraChecks: "Kamerasjekker",
  flaggedCount: (n) => `(${n} flagget)`,
  snapshotsTitle: (n) => `Flaggede bilder (${n})`,
  snapshotsHelp:
    "Finnes bare midlertidig i nettleserens minne (lastes aldri opp eller lagres). Klikk på et bilde for å forstørre det.",
  clearSnapshots: "Fjern bildene",
  snapshotAlt: (time, label) => `Flagget bilde ved ${time}, ${label}`,
  snapshotDialog: "Flagget kamerabilde",
  closePreview: "Lukk forhåndsvisningen",
  cameraLog: (n) => `Logg over kamerasjekker (${n})`,
  timeline: (n) => `Tidslinje over hendelser (${n})`,
  perQuestion: (n) => `Tid per spørsmål (${n})`,
  processedLocally:
    "Behandlet helt lokalt i nettleseren din – ingen bilder ble lastet opp eller lagret.",
  statusFlagged: "Flagget",
  statusError: "Feil",
  statusOk: "OK",
  awayFor: (d) => `(${d} borte)`,
  colItem: "Oppgave",
  colGroup: "Nivå / gruppe",
  colTime: "Tid",
  colAway: "Borte",
  colFocusLosses: "Fokus borte",
  colResult: "Resultat",
  answered: "Besvart",
  skipped: "Hoppet over",
  right: "Riktig",
  wrong: "Feil",
  footer:
    "Fjernovervåkingen oppdager fanebytter, når fokus forlater vinduet, forsøk med utklipp og hurtigtaster og mistenkelige tidsmønstre. Alt utenfor webkameraets bilde (en ekstra skjerm, en telefon under bordet, noen ved siden av) er skjult for nettleseren, så kombiner viktige resultater med en kontroll på 3–5 minutter i samtale.",

  textHeading: "Talentloom – pålitelighetsrapport for evnetest",
  textTest: (name) => `Test: ${name}`,
  textResult: (r) => `Resultat: ${r}`,
  textScore: (score, verdict) => `Pålitelighetspoeng: ${score}/100 (${verdict})`,
  textDuration: (d) => `Tid: ${d}`,
  textFocus: (n, away) => `Fokus borte: ${n} (tid borte: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Blokkerte handlinger (kopier/lim inn/meny): ${blocked} | Skjermbilde/utviklerverktøy: ${keys} | Forlot fullskjerm: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Modus: juksevern PÅ${mouseOnly ? " · bare mus/berøring" : " · tastatur tillatt"}${cam === null ? "" : ` · kamerasjekker (ca. ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Kamerasjekker: ${done} utført, ${flagged} flagget (behandlet i nettleseren, ingen bilder sendt eller lagret)`,
  textFindings: "Funn:",
  textNoFindings: "Funn: ingen – ren gjennomføring.",
  textCameraLog: "Logg over kamerasjekker (ingen bilder lagret):",
  textTimeline: "Tidslinje over hendelser:",
  textMore: (n) => `… og ${n} hendelser til`,

  page: (n) => `Side ${n}`,
  statements: (from, to) => `Utsagn ${from}–${to}`,
  statementsDone: (n) => `${n} utsagn besvart`,
};
