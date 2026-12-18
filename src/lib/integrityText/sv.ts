import type { IntegrityText } from "./types";

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const sv: IntegrityText = {
  legend: "Fuskskydd och tillförlitlighet",
  turnOn: "Slå på fuskskyddet",
  turnOnHelp: (visual) =>
    `Rekommenderas vid rekrytering. Döljer ”Visa svar”, skymmer skärmen om fokus lämnar fönstret, blockerar kopiering och högerklick${visual ? ", ritar uppgifterna på en skyddad yta" : ""} och sammanställer en tillförlitlighetsrapport i slutet.`,
  mouseOnly: "Endast mus eller pekskärm (kortkommandon av)",
  mouseOnlyHelp:
    "Försvårar hjälpmedel som styrs med kortkommandon. Avmarkera om tangentbordet behövs av tillgänglighetsskäl.",
  fullscreen: "Begär helskärmsläge",
  fullscreenHelp:
    "Går till helskärm vid start och registrerar när du lämnar den för ett annat fönster eller delad skärm.",
  camera: (sec) => `Lokal kamerakontroll (i webbläsaren, ungefär var ${sec}:e sekund)`,
  cameraHelp:
    "Körs lokalt i din webbläsare med MediaPipe (bara bild, inget ljud). Kontrollerar antalet ansikten (0 eller minst 2), om en telefon syns, om huvudet är vänt bort och om linsen är täckt. Bilderna lämnar aldrig din enhet: bilder utan anmärkning kastas direkt, och bara flaggade bilder visas tillfälligt i rapporten.",
  testCamera: "Testa kameran",
  stopPreview: "Stäng förhandsvisningen",
  noWebcamApi: "Webbkamera stöds inte i den här webbläsaren.",
  allowCamera: "Kameran nekades. Tillåt kameran via webbläsarens adressfält.",
  cannotOpenCamera: "Webbkameran kunde inte öppnas. Kontrollera att ingen annan app använder den.",
  cameraReady:
    "Kameran är klar. Se till att ditt ansikte är väl belyst och syns tydligt. Förhandsvisningen stängs när du startar testet.",
  askingPermission: "Ber om tillgång till kameran…",
  previewAria: "Förhandsvisning av webbkameran",

  active: "Fuskskydd aktivt",
  mouseOnlyBadge: "Endast mus eller pekskärm",
  startingCamera: "Startar kameran…",
  loadingModels: "Laddar lokala bildigenkänningsmodeller…",
  cameraOn: (n, flagged) =>
    `Kameran på · ${n} ${s(n, "kontroll", "kontroller")}${flagged > 0 ? ` (${flagged} flaggade)` : ""}`,
  cameraDenied: "Kameran nekades",
  cameraDisconnected: "Kameran kopplades från",
  cameraUnavailable: "Kameran är inte tillgänglig",
  eventsLogged: (n) =>
    n === 0 ? "Inga anmärkningar" : `${n} ${s(n, "händelse", "händelser")} registrerade`,
  hideCamera: "Dölj kameran",
  showCamera: "Visa kameran",
  retryCamera: "Försök med kameran igen",
  enterFullscreen: "Helskärm",
  monitoringOn: "Lokal kameraövervakning aktiv (bara i webbläsaren)",
  monitoringOnHelp:
    "Bilderna kontrolleras på din enhet och laddas aldrig upp. Bara flaggade bilder visas tillfälligt i rapporten i slutet.",
  noteMouseOnly:
    "Fuskskydd: endast mus eller pekskärm. Fokusbyten och blockerade kortkommandon registreras.",
  noteActive: "Fuskskydd aktivt. Fokusbyten och blockerade kortkommandon registreras.",
  paused: "Testet pausat – skärmen skymd",
  fullscreenExitedTitle: "Helskärmsläget avslutades",
  focusLeftTitle: "Fokus lämnade testfönstret",
  fullscreenExitedHelp:
    "Att lämna helskärm registreras i tillförlitlighetsrapporten. Gå tillbaka till helskärm för att fortsätta.",
  focusLeftHelp:
    "Att byta flik, öppna en annan app eller klicka utanför testfönstret registreras i tillförlitlighetsrapporten. Stanna i det här fönstret tills du är klar.",
  returnToFullscreen: "Tillbaka till helskärm",
  resume: "Fortsätt testet",
  continueAnyway: "Fortsätt ändå",

  awayNotice: (what, sec) => `${what} (${sec} s) – registrerat`,
  fullscreenExitNotice: "Helskärmsläget avslutades – registrerat i rapporten",
  copyBlocked: "Kopiering är avstängd i fuskskyddsläget.",
  cutBlocked: "Klipp ut är avstängt i fuskskyddsläget.",
  pasteBlocked: "Inklistring är avstängd i fuskskyddsläget.",
  menuBlocked: "Högerklicksmenyn är avstängd i fuskskyddsläget.",
  screenshotNotice: (keys) => `Kortkommando för skärmbild (${keys}) upptäcktes och registrerades.`,
  devtoolsBlocked: "Kortkommandon för utvecklarverktyg är avstängda i fuskskyddsläget.",
  shortcutsBlocked: "Kortkommandon för kopiering, utskrift och markera allt är avstängda.",
  cameraNotice: (finding) => `Kamerakontroll: ${finding}`,
  cameraEnded: "Kamerabilden bröts innan testet var klart",
  cameraEndedNotice: "Kameran kopplades från – registrerat i rapporten.",
  cameraCheckFailed: "Kamerakontrollen kunde inte köras på den här enheten.",
  modelsFailed: "Bildigenkänningsmodellerna kunde inte laddas i den här webbläsaren.",
  cameraDeniedRetry: "Kameran nekades. Tillåt kameran eller försök igen.",
  noWebcam: "Ingen webbkamera hittades, eller så används den av en annan app.",

  tagPhone: "Telefon",
  tagPeople: (n) => `${n} personer`,
  tagCovered: "Kameran täckt/mörk",
  tagNobody: "Ingen syns",
  tagNoPicture: "Ingen kamerabild",
  tagLookingAway: "Huvudet bortvänt",
  lensCovered: "Kameralinsen verkar vara täckt eller bilden är för mörk.",
  phoneSeen: (p) => `En telefon syns i bilden (säkerhet ${p} %)`,
  peopleSeen: (n) => `${n} personer syns i bilden`,
  nobodySeen: "Ingen person syns i bilden",
  noPicture: "Kameran skickade ingen ny bild (avstängd, stängd eller fryst).",
  headDown: "Huvudet är böjt nedåt, bort från skärmen",
  phoneInView: (s) => `Telefon synlig i cirka ${s} s`,
  lookedDown: (s) => `Tittade ner i cirka ${s} s, kanske på en telefon eller anteckningar`,
  tagLookingDown: "Tittar ner",
  lasted: (f, s) => `${f} (cirka ${s} s)`,
  totalTime: (d) => `Totalt cirka ${d}.`,
  headSideways: "Huvudet är vänt åt sidan, bort från skärmen",
  allClear: "En person tittar mot skärmen (kontrollerat i webbläsaren).",

  microphone: "Lyssna efter andra röster (mikrofon, på den här enheten)",
  microphoneHelp:
    "Webbläsaren lyssnar på mikrofonen efter tal och efter mer än en röst. Inget ljud spelas in, sparas eller skickas: bara när röster hördes går in i rapporten. Röster från en video eller radio låter likadant, och två röster med nästan samma tonhöjd kan räknas som en.",
  startingMicrophone: "Startar mikrofonen…",
  microphoneOn: (f) => `Mikrofonen på${f > 0 ? ` · flera röster hörda ${f}×` : ""}`,
  microphoneDenied: "Mikrofonen nekades",
  microphoneDisconnected: "Mikrofonen kopplades från",
  microphoneUnavailable: "Mikrofonen är inte tillgänglig",
  retryMicrophone: "Försök med mikrofonen igen",
  askingMicrophone: "Ber om tillgång till mikrofonen…",
  microphoneReady: "Mikrofonen är tillåten. Den lyssnas på bara under testet.",
  voicesNotice: "Mer än en röst hördes – registrerat i rapporten.",
  microphoneEnded: "Mikrofonen slutade fungera innan testet var klart",
  microphoneEndedNotice: "Mikrofonen kopplades från – registrerat i rapporten.",
  microphoneDeniedRetry: "Mikrofonen nekades. Tillåt mikrofonen eller försök igen.",
  noMicrophone: "Ingen mikrofon hittades, eller så används den av en annan app.",
  voicesHeard: (n) => `${n} olika röster hördes`,
  voiceEpisode: (v, sec) => `${v} olika röster i ungefär ${sec} s`,
  voicesTitle: (n) => `Mer än en röst hördes (${n}×)`,
  voicesDetail:
    "Mikrofonen fångade tal med tydligt olika röster under testet. Det kan vara någon som hjälpte till, ett samtal eller en video eller radio som spelade: fråga om det innan du drar slutsatser.",
  talkingTitle: (d) => `Tal hördes i sammanlagt ungefär ${d}`,
  talkingDetail:
    "Tal i sig bevisar ingenting: många läser eller tänker högt. Räknas inte mot poängen.",
  microphoneStoppedTitle: "Mikrofonen bröts mitt i testet",
  microphoneStoppedDetail:
    "Mikrofonen slutade fungera under testet, så efter det lyssnades det inte efter röster.",
  microphoneNotAllowedTitle: "Mikrofonen fick inte tillstånd",
  microphoneNotAllowedDetail:
    "Mikrofonkontrollen var påslagen, men webbläsaren fick inte använda mikrofonen, så inga röster lyssnades efter.",
  talkingHeard: "Tal hört",
  voiceLog: (n) => `Hörda röster (${n})`,
  textMicrophone: (talk, eps) =>
    `Mikrofon: tal i ${talk}, mer än en röst ${eps}× (lyssnat lokalt i webbläsaren, inget ljud inspelat eller skickat)`,
  textVoiceLog: "Mer än en röst (inget ljud sparat):",

  events: {
    tab_switch: "Bytte flik i webbläsaren",
    window_blur: "Fokus lämnade testfönstret",
    fullscreen_exit: "Lämnade helskärmsläget",
    copy_attempt: "Kopieringsförsök blockerat",
    cut_attempt: "Försök att klippa ut blockerat",
    paste_attempt: "Inklistringsförsök blockerat",
    context_menu: "Högerklicksmeny blockerad",
    screenshot_shortcut: "Kortkommando för skärmbild upptäckt",
    devtools_shortcut: "Kortkommando för utvecklarverktyg upptäckt",
    keyboard_blocked: "Kortkommando ignorerat (endast mus)",
    automation_detected: "Tecken på automatiserad webbläsare",
    camera_phone_detected: "Kamerakontroll: telefon eller kamera syns",
    camera_multiple_people: "Kamerakontroll: flera personer i bilden",
    camera_no_person: "Kamerakontroll: ingen person i bilden",
    camera_blocked: "Kamerakontroll: linsen täckt eller mörk",
    camera_looking_away: "Kamerakontroll: huvudet vänt bort från skärmen",
    camera_stream_stopped: "Kameran kopplades från under testet",
    voice_several: "Mikrofon: mer än en röst hördes",
    microphone_stopped: "Mikrofonen kopplades från under testet",
  },
  verdicts: {
    high: "Hög tillförlitlighet",
    medium: "Granskning rekommenderas",
    low: "Flaggat – kontrollera i samtal",
  },
  severities: { info: "INFO", warning: "VARNING", critical: "ALLVARLIGT" },
  summaryClean: "Inga avvikelser upptäcktes under testet.",
  summaryHigh: "Lite aktivitet registrerades, men inga tydliga tecken på hjälp utifrån.",
  summaryMedium:
    "Fokusbyten, kortkommandon eller kamerahändelser förekom. Gå igenom tidslinjen nedan innan du litar på resultatet.",
  summaryLow:
    "Flera tecken som påverkar tillförlitligheten upptäcktes. Vi rekommenderar en kontrolluppgift på 3–5 minuter i en intervju.",
  focusLossTitle: (n) => `Lämnade testfönstret ${n} ${s(n, "gång", "gånger")}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Total tid utanför testfönstret: ${away} (`}${tabs} ${s(tabs, "flikbyte", "flikbyten")}, ${blurs} ${s(blurs, "gång", "gånger")} fokus utanför fönstret${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Kortkommando för skärmbild upptäckt (${n}×)`,
  screenshotDetail:
    "En tangentkombination för skärmbild (till exempel PrintScreen eller Skärmklippverktyget) trycktes under testet.",
  devtoolsTitle: (n) => `Kortkommando för utvecklarverktyg upptäckt (${n}×)`,
  devtoolsDetail:
    "Ett kortkommando för webbläsarens inspektör eller källkodsvisning trycktes under testet.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "blockerat försök", "blockerade försök")} med urklipp eller meny`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Kopiera/klipp ut: ${copyCut}, klistra in: ${paste}, högerklick: ${menu}.`,
  fullscreenTitle: (n) => `Lämnade helskärm ${n} ${s(n, "gång", "gånger")}`,
  fullscreenDetail:
    "Att lämna helskärm kan betyda att man bytt till en annan app eller delad skärm.",
  automationTitle: "Automatiserad webbläsare upptäckt",
  automationDetail:
    "Webbläsaren uppgav att den styrs automatiskt (WebDriver). Kontrollera resultatet i ett uppföljande samtal.",
  awayThenRightTitle: (n) => `Svarade rätt efter att ha lämnat fönstret på ${n} frågor`,
  awayThenRightDetail: (list) => `Frågor: ${list}.`,
  awayItem: (label, away) => `${label} (${away} borta)`,
  motionlessTitle: (n) => `Långa pauser utan rörelse före ${n} rätta svar`,
  motionlessDetail:
    "Upprepade pauser på över 14 sekunder nästan utan mus- eller pekrörelse innan svårare uppgifter löses kan tyda på att en annan enhet används. Överväg en kort kontroll i samtal.",
  tooFastTitle: (n) => `${n} rätta svar på under 1,5 sekunder`,
  tooFastDetail: "Flera rätta svar snabbare än man normalt hinner titta på uppgiften.",
  phoneTitle: (n) => `Telefon eller kamera syntes i kamerabilden (${n}×)`,
  phoneDetail:
    "Den återkommande bildanalysen såg en telefon, kamera eller annan enhet under testet. Bekräfta alltid i ett kort samtal.",
  peopleTitle: (n) => `Flera personer syntes i kamerabilden (${n}×)`,
  peopleDetail:
    "Mer än en person syntes i kamerabilden under testet. Ta reda på om någon hjälpte till eller bara gick förbi.",
  coveredTitle: (n) => `Webbkameran täckt, mörk eller utan bild (${n}×)`,
  coveredDetail:
    "Kameran var täckt, helt mörk eller skickade ingen ny bild vid en eller flera kontroller.",
  nobodyTitle: (n) => `Ingen person syntes i kamerabilden (${n}×)`,
  nobodyDetail: "Testdeltagaren syntes inte framför kameran vid en eller flera kontroller.",
  lookingAwayTitle: (n) => `Huvudet vänt bort från skärmen (${n}×)`,
  lookingAwayDetail:
    "Ansiktsigenkänningen märkte att huvudet var vänt åt sidan eller böjt nedåt. Enstaka blickar är normala; upprepade vändningar kan tyda på en andra skärm eller en telefon.",
  cameraStoppedTitle: "Kamerabilden bröts mitt i testet",
  cameraStoppedDetail: "Tillgången till kameran upphörde innan testet var klart.",
  slowedTitle: (s) => `Kamerakontrollen glesades ut: upp till ${s} s mellan kontrollerna`,
  slowedDetail: (d) =>
    `Datorn var belastad, så kameran kontrollerades mer sällan än varannan sekund under ${d} av testet. Korta ögonblick kan ha gått obemärkta förbi.`,
  cameraNotAllowedTitle: "Kameran fick inte tillstånd",
  cameraNotAllowedDetail:
    "Kamerakontrollen var påslagen, men webbläsaren fick inte använda webbkameran, så inga kontroller kunde göras.",

  reportTitle: "Tillförlitlighetsrapport",
  copyReport: "Kopiera rapporten",
  copied: "Rapporten kopierad",
  focusLosses: "Fokus borta",
  timeAway: "Tid borta",
  blockedActions: "Kopiering / meny blockerad",
  shortcutKeys: "Skärmbild / utvecklarverktyg",
  cameraChecks: "Kamerakontroller",
  flaggedCount: (n) => `(${n} flaggade)`,
  snapshotsTitle: (n) => `Flaggade bilder (${n})`,
  snapshotsHelp:
    "Finns tillfälligt bara i webbläsarens minne (laddas aldrig upp eller sparas). Klicka på en bild för att förstora den.",
  clearSnapshots: "Rensa bilderna",
  snapshotAlt: (time, label) => `Flaggad bild vid ${time}, ${label}`,
  snapshotDialog: "Flaggad kamerabild",
  closePreview: "Stäng förhandsvisningen",
  cameraLog: (n) => `Logg över kamerakontroller (${n})`,
  timeline: (n) => `Tidslinje över händelser (${n})`,
  perQuestion: (n) => `Tid per fråga (${n})`,
  processedLocally:
    "Behandlat helt lokalt i din webbläsare – inga bilder laddades upp eller sparades.",
  statusFlagged: "Flaggad",
  statusError: "Fel",
  statusOk: "OK",
  awayFor: (d) => `(${d} borta)`,
  colItem: "Uppgift",
  colGroup: "Nivå / grupp",
  colTime: "Tid",
  colAway: "Borta",
  colFocusLosses: "Fokus borta",
  colResult: "Resultat",
  answered: "Besvarad",
  skipped: "Överhoppad",
  right: "Rätt",
  wrong: "Fel",
  footer:
    "Fjärrövervakningen upptäcker flikbyten, när fokus lämnar fönstret, försök med urklipp och kortkommandon samt misstänkta tidsmönster. Allt utanför webbkamerans bild (en andra skärm, en telefon under bordet, någon vid sidan) är dolt för webbläsaren, så komplettera viktiga resultat med en kontroll på 3–5 minuter i samtal.",

  textHeading: "Talentloom – tillförlitlighetsrapport för begåvningstest",
  textTest: (name) => `Test: ${name}`,
  textResult: (r) => `Resultat: ${r}`,
  textScore: (score, verdict) => `Tillförlitlighetspoäng: ${score}/100 (${verdict})`,
  textDuration: (d) => `Tid: ${d}`,
  textFocus: (n, away) => `Fokus borta: ${n} (tid borta: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Blockerade åtgärder (kopiera/klistra in/meny): ${blocked} | Skärmbild/utvecklarverktyg: ${keys} | Lämnade helskärm: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Läge: fuskskydd PÅ${mouseOnly ? " · endast mus/pekskärm" : " · tangentbord tillåtet"}${cam === null ? "" : ` · kamerakontroller (ca ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Kamerakontroller: ${done} gjorda, ${flagged} flaggade (behandlat i webbläsaren, inga bilder skickade eller sparade)`,
  textFindings: "Iakttagelser:",
  textNoFindings: "Iakttagelser: inga – rent test.",
  textCameraLog: "Logg över kamerakontroller (inga bilder sparade):",
  textTimeline: "Tidslinje över händelser:",
  textMore: (n) => `…och ${n} händelser till`,

  page: (n) => `Sida ${n}`,
  statements: (from, to) => `Påståenden ${from}–${to}`,
  statementsDone: (n) => `${n} ${s(n, "påstående besvarat", "påståenden besvarade")}`,
};
