import type { IntegrityText } from "./types";

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const de: IntegrityText = {
  legend: "Schummelschutz und Integrität",
  turnOn: "Schummelschutz einschalten",
  turnOnHelp: (visual) =>
    `Empfohlen für Auswahlverfahren. Blendet „Antwort zeigen“ aus, verdeckt den Bildschirm, wenn der Fokus das Fenster verlässt, sperrt Kopieren und Rechtsklick${visual ? ", zeichnet die Aufgaben auf eine geschützte Fläche" : ""} und erstellt am Ende einen Integritätsbericht.`,
  mouseOnly: "Nur Maus oder Touch (Tastenkürzel aus)",
  mouseOnlyHelp:
    "Erschwert Hilfsmittel, die über Tastenkürzel gesteuert werden. Deaktivieren, wenn die Tastatur aus Gründen der Barrierefreiheit nötig ist.",
  fullscreen: "Vollbild anfordern",
  fullscreenHelp:
    "Wechselt beim Start in den Vollbildmodus und vermerkt, wenn er für ein anderes Fenster oder geteilten Bildschirm verlassen wird.",
  camera: (sec) => `Lokale Kameraprüfung (im Browser, etwa alle ${sec} s)`,
  cameraHelp:
    "Läuft lokal in deinem Browser mit MediaPipe (nur Bild, kein Ton). Prüft die Zahl der Gesichter (0 oder mindestens 2), ob ein Handy zu sehen ist, ob der Kopf abgewandt ist und ob die Linse verdeckt ist. Bilder verlassen nie dein Gerät: unauffällige Bilder werden sofort verworfen, und nur markierte Aufnahmen erscheinen vorübergehend im Bericht.",
  testCamera: "Kamera testen",
  stopPreview: "Vorschau schließen",
  noWebcamApi: "Dieser Browser unterstützt keine Webcam.",
  allowCamera: "Kamerazugriff verweigert. Erlaube die Kamera über die Adressleiste des Browsers.",
  cannotOpenCamera:
    "Die Webcam ließ sich nicht öffnen. Prüfe, ob eine andere App sie gerade benutzt.",
  cameraReady:
    "Die Kamera ist bereit. Achte darauf, dass dein Gesicht gut beleuchtet und gut zu sehen ist. Die Vorschau schließt sich, wenn du den Test startest.",
  askingPermission: "Kamerazugriff wird angefragt …",
  previewAria: "Webcam-Vorschau",

  active: "Schummelschutz aktiv",
  mouseOnlyBadge: "Nur Maus oder Touch",
  startingCamera: "Kamera wird gestartet …",
  loadingModels: "Lokale Bilderkennungsmodelle werden geladen …",
  cameraOn: (n, flagged) =>
    `Kamera an · ${n} ${s(n, "Prüfung", "Prüfungen")}${flagged > 0 ? ` (${flagged} markiert)` : ""}`,
  cameraDenied: "Kamerazugriff verweigert",
  cameraDisconnected: "Kamera getrennt",
  cameraUnavailable: "Kamera nicht verfügbar",
  eventsLogged: (n) =>
    n === 0 ? "Keine Auffälligkeiten" : `${n} ${s(n, "Ereignis", "Ereignisse")} erfasst`,
  hideCamera: "Kamera ausblenden",
  showCamera: "Kamera zeigen",
  retryCamera: "Kamera erneut versuchen",
  enterFullscreen: "Vollbild",
  monitoringOn: "Lokale Kameraüberwachung aktiv (nur im Browser)",
  monitoringOnHelp:
    "Die Bilder werden auf deinem Gerät geprüft und nie hochgeladen. Nur markierte Aufnahmen erscheinen am Ende vorübergehend im Bericht.",
  noteMouseOnly:
    "Schummelschutz: nur Maus oder Touch. Fokuswechsel und gesperrte Tastenkürzel werden erfasst.",
  noteActive: "Schummelschutz aktiv. Fokuswechsel und gesperrte Tastenkürzel werden erfasst.",
  paused: "Test pausiert – Bildschirm verdeckt",
  fullscreenExitedTitle: "Der Vollbildmodus wurde verlassen",
  focusLeftTitle: "Der Fokus hat das Testfenster verlassen",
  fullscreenExitedHelp:
    "Das Verlassen des Vollbilds wird im Integritätsbericht vermerkt. Kehre zum Vollbild zurück, um weiterzumachen.",
  focusLeftHelp:
    "Ein Tabwechsel, das Öffnen einer anderen App oder ein Klick außerhalb des Testfensters wird im Integritätsbericht vermerkt. Bleib in diesem Fenster, bis du fertig bist.",
  returnToFullscreen: "Zurück zum Vollbild",
  resume: "Test fortsetzen",
  continueAnyway: "Trotzdem weiter",

  awayNotice: (what, sec) => `${what} (${sec} s) – erfasst`,
  fullscreenExitNotice: "Vollbild verlassen – im Bericht vermerkt",
  copyBlocked: "Kopieren ist im Schummelschutz gesperrt.",
  cutBlocked: "Ausschneiden ist im Schummelschutz gesperrt.",
  pasteBlocked: "Einfügen ist im Schummelschutz gesperrt.",
  menuBlocked: "Das Rechtsklickmenü ist im Schummelschutz gesperrt.",
  screenshotNotice: (keys) => `Screenshot-Tastenkürzel (${keys}) erkannt und erfasst.`,
  devtoolsBlocked: "Tastenkürzel für Entwicklertools sind im Schummelschutz gesperrt.",
  shortcutsBlocked: "Tastenkürzel für Kopieren, Drucken und Alles auswählen sind gesperrt.",
  cameraNotice: (finding) => `Kameraprüfung: ${finding}`,
  cameraEnded: "Das Kamerabild brach vor Ende des Tests ab",
  cameraEndedNotice: "Kamera getrennt – im Integritätsbericht vermerkt.",
  cameraCheckFailed: "Die Kameraprüfung konnte auf diesem Gerät nicht laufen.",
  modelsFailed: "Die Bilderkennungsmodelle ließen sich in diesem Browser nicht laden.",
  cameraDeniedRetry: "Kamerazugriff verweigert. Erlaube die Kamera oder versuche es erneut.",
  noWebcam: "Keine Webcam gefunden, oder eine andere App benutzt sie.",

  tagPhone: "Handy",
  tagPeople: (n) => `${n} Personen`,
  tagCovered: "Kamera verdeckt/dunkel",
  tagNobody: "Niemand zu sehen",
  tagNoPicture: "Kein Kamerabild",
  tagLookingAway: "Kopf abgewandt",
  lensCovered: "Die Kameralinse scheint verdeckt oder das Bild ist zu dunkel.",
  phoneSeen: (p) => `Handy im Bild erkannt (Sicherheit ${p} %)`,
  peopleSeen: (n) => `${n} Personen im Bild erkannt`,
  nobodySeen: "Keine Person im Bild",
  noPicture: "Die Kamera lieferte kein neues Bild (ausgeschaltet, verschlossen oder eingefroren).",
  headDown: "Kopf nach unten geneigt, weg vom Bildschirm",
  phoneInView: (s) => `Handy etwa ${s} s lang im Bild`,
  lookedDown: (s) => `Etwa ${s} s lang nach unten geschaut, vielleicht auf ein Handy oder Notizen`,
  tagLookingDown: "Blick nach unten",
  lasted: (f, s) => `${f} (etwa ${s} s)`,
  totalTime: (d) => `Insgesamt etwa ${d}.`,
  headSideways: "Kopf zur Seite gedreht, weg vom Bildschirm",
  allClear: "Eine Person blickt auf den Bildschirm (im Browser geprüft).",

  microphone: "Auf andere Stimmen hören (Mikrofon, auf diesem Gerät)",
  microphoneHelp:
    "Der Browser hört über das Mikrofon auf Sprechen und auf mehr als eine Stimme. Kein Ton wird aufgenommen, gespeichert oder gesendet: Nur wann Stimmen zu hören waren, kommt in den Bericht. Stimmen aus einem Video oder Radio klingen für ihn gleich, und zwei Stimmen mit fast gleicher Tonhöhe können als eine zählen.",
  startingMicrophone: "Mikrofon wird gestartet…",
  microphoneOn: (f) => `Mikrofon an${f > 0 ? ` · mehrere Stimmen gehört ${f}×` : ""}`,
  microphoneDenied: "Mikrofonzugriff verweigert",
  microphoneDisconnected: "Mikrofon getrennt",
  microphoneUnavailable: "Mikrofon nicht verfügbar",
  retryMicrophone: "Mikrofon erneut versuchen",
  askingMicrophone: "Mikrofonzugriff wird angefragt …",
  microphoneReady: "Das Mikrofon ist erlaubt. Es wird nur während des Tests abgehört.",
  voicesNotice: "Mehr als eine Stimme war zu hören – im Integritätsbericht vermerkt.",
  microphoneEnded: "Mikrofon vor Ende des Tests ausgefallen",
  microphoneEndedNotice: "Mikrofon getrennt – im Integritätsbericht vermerkt.",
  microphoneDeniedRetry:
    "Mikrofonzugriff verweigert. Erlaube das Mikrofon oder versuche es erneut.",
  noMicrophone: "Kein Mikrofon gefunden, oder eine andere App benutzt es.",
  voicesHeard: (n) => `${n} verschiedene Stimmen gehört`,
  voiceEpisode: (v, sec) => `${v} verschiedene Stimmen etwa ${sec} s lang`,
  voicesTitle: (n) => `Mehr als eine Stimme gehört (${n}×)`,
  voicesDetail:
    "Das Mikrofon hat während des Tests Sprechen mit deutlich verschiedenen Stimmen aufgefangen. Das kann jemand sein, der hilft, ein Anruf oder ein laufendes Video oder Radio: Frag nach, bevor du Schlüsse ziehst.",
  talkingTitle: (d) => `Sprechen insgesamt etwa ${d} lang gehört`,
  talkingDetail:
    "Sprechen allein beweist nichts: Viele lesen oder denken laut. Zählt nicht gegen die Punktzahl.",
  microphoneStoppedTitle: "Mikrofon mitten im Test abgebrochen",
  microphoneStoppedDetail:
    "Das Mikrofon fiel während des Tests aus, danach wurde nicht mehr auf Stimmen gehört.",
  microphoneNotAllowedTitle: "Mikrofonzugriff wurde nicht erlaubt",
  microphoneNotAllowedDetail:
    "Die Mikrofonprüfung war eingeschaltet, aber der Browser durfte das Mikrofon nicht nutzen, daher wurde nicht auf Stimmen gehört.",
  talkingHeard: "Sprechen gehört",
  voiceLog: (n) => `Gehörte Stimmen (${n})`,
  textMicrophone: (talk, eps) =>
    `Mikrofon: Sprechen ${talk}, mehr als eine Stimme ${eps}× (lokal im Browser gehört, kein Ton aufgenommen oder gesendet)`,
  textVoiceLog: "Mehr als eine Stimme (kein Ton aufbewahrt):",

  events: {
    tab_switch: "Browser-Tab gewechselt",
    window_blur: "Fokus hat das Testfenster verlassen",
    fullscreen_exit: "Vollbild verlassen",
    copy_attempt: "Kopierversuch gesperrt",
    cut_attempt: "Ausschneideversuch gesperrt",
    paste_attempt: "Einfügeversuch gesperrt",
    context_menu: "Rechtsklickmenü gesperrt",
    screenshot_shortcut: "Screenshot-Tastenkürzel erkannt",
    devtools_shortcut: "Tastenkürzel für Entwicklertools erkannt",
    keyboard_blocked: "Tastenkürzel ignoriert (nur Maus)",
    automation_detected: "Hinweis auf automatisierten Browser",
    camera_phone_detected: "Kameraprüfung: Handy oder Kamera zu sehen",
    camera_multiple_people: "Kameraprüfung: mehrere Personen im Bild",
    camera_no_person: "Kameraprüfung: keine Person im Bild",
    camera_blocked: "Kameraprüfung: Linse verdeckt oder dunkel",
    camera_looking_away: "Kameraprüfung: Kopf vom Bildschirm abgewandt",
    camera_stream_stopped: "Kamera während des Tests getrennt",
    voice_several: "Mikrofon: mehr als eine Stimme gehört",
    microphone_stopped: "Mikrofon während des Tests getrennt",
  },
  verdicts: {
    high: "Hohe Integrität",
    medium: "Prüfung empfohlen",
    low: "Markiert – im Gespräch prüfen",
  },
  severities: { info: "HINWEIS", warning: "WARNUNG", critical: "KRITISCH" },
  summaryClean: "Während dieses Tests wurden keine Auffälligkeiten festgestellt.",
  summaryHigh: "Es wurde etwas Aktivität erfasst, aber keine deutlichen Hinweise auf fremde Hilfe.",
  summaryMedium:
    "Es gab Fokuswechsel, Tastenkürzel oder Kameraereignisse. Sieh dir die Zeitleiste unten an, bevor du dich auf das Ergebnis verlässt.",
  summaryLow:
    "Mehrere Integritätssignale wurden erkannt. Wir empfehlen eine 3–5-minütige Kontrollaufgabe im Gespräch.",
  focusLossTitle: (n) => `Testfenster ${n}-mal verlassen`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Zeit außerhalb des Testfensters insgesamt: ${away} (`}${tabs} ${s(tabs, "Tabwechsel", "Tabwechsel")}, ${blurs}-mal Fokus außerhalb des Fensters${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Screenshot-Tastenkürzel erkannt (${n}×)`,
  screenshotDetail:
    "Während des Tests wurde eine Screenshot-Tastenkombination (etwa PrintScreen oder das Snipping Tool) gedrückt.",
  devtoolsTitle: (n) => `Tastenkürzel für Entwicklertools erkannt (${n}×)`,
  devtoolsDetail:
    "Während des Tests wurde ein Tastenkürzel für den Browser-Inspektor oder die Quelltextansicht gedrückt.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "gesperrter Versuch", "gesperrte Versuche")} mit Zwischenablage oder Menü`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Kopieren/Ausschneiden: ${copyCut}, Einfügen: ${paste}, Rechtsklick: ${menu}.`,
  fullscreenTitle: (n) => `Vollbild ${n}-mal verlassen`,
  fullscreenDetail:
    "Das Verlassen des Vollbilds kann auf einen Wechsel zu einer anderen App oder geteiltem Bildschirm hindeuten.",
  automationTitle: "Automatisierter Browser erkannt",
  automationDetail:
    "Der Browser meldete eine automatisierte Sitzung (WebDriver). Prüfe das Ergebnis in einem Folgegespräch.",
  awayThenRightTitle: (n) => `${n}-mal richtig geantwortet, nachdem das Fenster verlassen wurde`,
  awayThenRightDetail: (list) => `Fragen: ${list}.`,
  awayItem: (label, away) => `${label} (${away} weg)`,
  motionlessTitle: (n) => `Lange Pausen ohne Bewegung vor ${n} richtigen Antworten`,
  motionlessDetail:
    "Wiederholte Pausen von über 14 Sekunden fast ohne Maus- oder Touchbewegung vor dem Lösen schwerer Aufgaben können auf ein zweites Gerät hindeuten. Erwäge eine kurze Kontrolle im Gespräch.",
  tooFastTitle: (n) => `${n} richtige Antworten in unter 1,5 Sekunden`,
  tooFastDetail:
    "Mehrere richtige Antworten schneller, als man eine Aufgabe üblicherweise ansieht.",
  phoneTitle: (n) => `Handy oder Kamera im Webcam-Bild entdeckt (${n}×)`,
  phoneDetail:
    "Die regelmäßige Bildanalyse hat während des Tests ein Handy, eine Kamera oder ein anderes Gerät entdeckt. Immer in einem kurzen Gespräch bestätigen.",
  peopleTitle: (n) => `Mehrere Personen im Webcam-Bild entdeckt (${n}×)`,
  peopleDetail:
    "Während des Tests war mehr als eine Person im Kamerabild. Kläre, ob jemand geholfen hat oder nur vorbeigegangen ist.",
  coveredTitle: (n) => `Webcam verdeckt, dunkel oder ohne Bild (${n}×)`,
  coveredDetail:
    "Die Kamera war bei einer oder mehreren Prüfungen verdeckt, völlig dunkel oder lieferte kein neues Bild.",
  nobodyTitle: (n) => `Keine Person im Webcam-Bild (${n}×)`,
  nobodyDetail:
    "Die Testperson war bei einer oder mehreren Prüfungen nicht vor der Kamera zu sehen.",
  lookingAwayTitle: (n) => `Kopf vom Bildschirm abgewandt (${n}×)`,
  lookingAwayDetail:
    "Die Gesichtserkennung hat bemerkt, dass der Kopf zur Seite gedreht oder nach unten geneigt war. Gelegentliche Blicke sind normal; wiederholtes Wegdrehen kann auf einen zweiten Bildschirm oder ein Handy hindeuten.",
  cameraStoppedTitle: "Kamerabild mitten im Test abgebrochen",
  cameraStoppedDetail: "Der Kamerazugriff endete, bevor der Test fertig war.",
  slowedTitle: (s) => `Kameraprüfung seltener: bis zu ${s} s zwischen den Prüfungen`,
  slowedDetail: (d) =>
    `Der Computer war ausgelastet, daher wurde die Kamera ${d} lang seltener als alle 2 s geprüft. Kurze Momente können unbemerkt geblieben sein.`,
  cameraNotAllowedTitle: "Kamerazugriff wurde nicht erlaubt",
  cameraNotAllowedDetail:
    "Die Kameraprüfung war eingeschaltet, aber der Browser durfte die Webcam nicht nutzen, daher fanden keine Prüfungen statt.",

  reportTitle: "Integritätsbericht",
  copyReport: "Bericht kopieren",
  copied: "Bericht kopiert",
  focusLosses: "Fokusverluste",
  timeAway: "Zeit weg",
  blockedActions: "Kopieren / Menü gesperrt",
  shortcutKeys: "Screenshot / Entwicklertools",
  cameraChecks: "Kameraprüfungen",
  flaggedCount: (n) => `(${n} markiert)`,
  snapshotsTitle: (n) => `Markierte Aufnahmen (${n})`,
  snapshotsHelp:
    "Nur vorübergehend im Browserspeicher (nie hochgeladen oder gespeichert). Zum Vergrößern auf ein Bild klicken.",
  clearSnapshots: "Aufnahmen löschen",
  snapshotAlt: (time, label) => `Markierte Aufnahme bei ${time}, ${label}`,
  snapshotDialog: "Markierte Webcam-Aufnahme",
  closePreview: "Vorschau schließen",
  cameraLog: (n) => `Protokoll der Kameraprüfungen (${n})`,
  timeline: (n) => `Zeitleiste der Ereignisse (${n})`,
  perQuestion: (n) => `Zeit pro Frage (${n})`,
  processedLocally:
    "Vollständig lokal in deinem Browser verarbeitet – keine Bilder wurden hochgeladen oder gespeichert.",
  statusFlagged: "Markiert",
  statusError: "Fehler",
  statusOk: "OK",
  awayFor: (d) => `(${d} weg)`,
  colItem: "Aufgabe",
  colGroup: "Stufe / Gruppe",
  colTime: "Zeit",
  colAway: "Weg",
  colFocusLosses: "Fokusverluste",
  colResult: "Ergebnis",
  answered: "Beantwortet",
  skipped: "Übersprungen",
  right: "Richtig",
  wrong: "Falsch",
  footer:
    "Die Fernüberwachung erkennt Tabwechsel, Fokusverluste, Versuche mit Zwischenablage und Tastenkürzeln sowie verdächtige Zeitmuster. Alles außerhalb des Webcam-Bildes (ein zweiter Bildschirm, ein Handy unter dem Tisch, jemand daneben) bleibt dem Browser verborgen; ergänze wichtige Ergebnisse daher um eine 3–5-minütige Kontrolle im Gespräch.",

  textHeading: "Talentloom – Integritätsbericht zum Eignungstest",
  textTest: (name) => `Test: ${name}`,
  textResult: (r) => `Ergebnis: ${r}`,
  textScore: (score, verdict) => `Integritätswert: ${score}/100 (${verdict})`,
  textDuration: (d) => `Dauer: ${d}`,
  textFocus: (n, away) => `Fokusverluste: ${n} (Zeit weg: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Gesperrte Aktionen (Kopieren/Einfügen/Menü): ${blocked} | Screenshot-/Entwicklertasten: ${keys} | Vollbild verlassen: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Modus: Schummelschutz AN${mouseOnly ? " · nur Maus/Touch" : " · Tastatur erlaubt"}${cam === null ? "" : ` · Kameraprüfung (ca. ${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Kameraprüfungen: ${done} durchgeführt, ${flagged} markiert (im Browser verarbeitet, keine Bilder gesendet oder gespeichert)`,
  textFindings: "Befunde:",
  textNoFindings: "Befunde: keine – sauberer Durchlauf.",
  textCameraLog: "Protokoll der Kameraprüfungen (keine Bilder aufbewahrt):",
  textTimeline: "Zeitleiste der Ereignisse:",
  textMore: (n) => `… und ${n} weitere Ereignisse`,

  page: (n) => `Seite ${n}`,
  statements: (from, to) => `Aussagen ${from}–${to}`,
  statementsDone: (n) => `${n} ${s(n, "Aussage", "Aussagen")} beantwortet`,
};
