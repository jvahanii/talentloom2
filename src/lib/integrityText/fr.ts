import type { IntegrityText } from "./types";

/** French counts 0 and 1 in the singular. */
const s = (n: number, one: string, many: string) => (n <= 1 ? one : many);

export const fr: IntegrityText = {
  legend: "Mode anti-triche et intégrité",
  turnOn: "Activer la surveillance anti-triche",
  turnOnHelp: (visual) =>
    `Recommandé pour les évaluations de recrutement. Masque « Voir la réponse », cache l'écran si le focus quitte la fenêtre, bloque la copie et le clic droit${visual ? ", affiche les exercices sur une surface protégée" : ""} et établit un rapport d'intégrité à la fin.`,
  mouseOnly: "Souris ou tactile uniquement (raccourcis clavier désactivés)",
  mouseOnlyHelp:
    "Complique l'usage d'outils pilotés par raccourcis. Décochez si le clavier est nécessaire pour des raisons d'accessibilité.",
  fullscreen: "Demander le plein écran",
  fullscreenHelp:
    "Passe en plein écran au démarrage et signale les sorties vers une autre fenêtre ou un écran partagé.",
  camera: (sec) => `Vérification locale par webcam (dans le navigateur, toutes les ~${sec} s)`,
  cameraHelp:
    "Fonctionne localement dans votre navigateur avec MediaPipe (image seule, pas de son). Vérifie le nombre de visages (0 ou 2 et plus), la présence d'un téléphone, une tête détournée et un objectif masqué. Les images ne quittent jamais votre appareil : celles sans anomalie sont supprimées aussitôt, et seules les images signalées apparaissent temporairement dans le rapport.",
  testCamera: "Tester la caméra",
  stopPreview: "Fermer l'aperçu",
  noWebcamApi: "Ce navigateur ne prend pas en charge la webcam.",
  allowCamera:
    "Accès à la caméra refusé. Autorisez la caméra depuis la barre d'adresse du navigateur.",
  cannotOpenCamera:
    "Impossible d'ouvrir la webcam. Vérifiez qu'aucune autre application ne l'utilise.",
  cameraReady:
    "La caméra est prête. Veillez à ce que votre visage soit bien éclairé et bien visible. L'aperçu se ferme quand vous commencez le test.",
  askingPermission: "Demande d'accès à la caméra…",
  previewAria: "Aperçu de la webcam",

  active: "Anti-triche actif",
  mouseOnlyBadge: "Souris ou tactile uniquement",
  startingCamera: "Démarrage de la caméra…",
  loadingModels: "Chargement des modèles de vision locaux…",
  cameraOn: (n, flagged) =>
    `Caméra active · ${n} ${s(n, "vérification", "vérifications")}${flagged > 0 ? ` (${flagged} ${s(flagged, "signalée", "signalées")})` : ""}`,
  cameraDenied: "Accès à la caméra refusé",
  cameraDisconnected: "Caméra déconnectée",
  cameraUnavailable: "Caméra indisponible",
  eventsLogged: (n) =>
    n === 0
      ? "Aucun signalement"
      : `${n} ${s(n, "événement enregistré", "événements enregistrés")}`,
  hideCamera: "Masquer la caméra",
  showCamera: "Afficher la caméra",
  retryCamera: "Réessayer la caméra",
  enterFullscreen: "Plein écran",
  monitoringOn: "Surveillance locale par webcam active (navigateur uniquement)",
  monitoringOnHelp:
    "Les images sont vérifiées sur votre appareil et jamais envoyées. Seules les images signalées apparaissent temporairement dans le rapport final.",
  noteMouseOnly:
    "Mode anti-triche : souris ou tactile uniquement. Les changements de focus et les raccourcis bloqués sont enregistrés.",
  noteActive:
    "Mode anti-triche actif. Les changements de focus et les raccourcis bloqués sont enregistrés.",
  paused: "Test en pause, écran masqué",
  fullscreenExitedTitle: "Le mode plein écran a été quitté",
  focusLeftTitle: "Le focus a quitté la fenêtre du test",
  fullscreenExitedHelp:
    "Quitter le plein écran est consigné dans le rapport d'intégrité. Revenez en plein écran pour continuer.",
  focusLeftHelp:
    "Changer d'onglet, ouvrir une autre application ou cliquer hors de la fenêtre du test est consigné dans le rapport d'intégrité. Restez dans cette fenêtre jusqu'à la fin.",
  returnToFullscreen: "Revenir en plein écran",
  resume: "Reprendre le test",
  continueAnyway: "Continuer quand même",

  awayNotice: (what, sec) => `${what} (${sec} s) : enregistré`,
  fullscreenExitNotice: "Plein écran quitté : consigné dans le rapport",
  copyBlocked: "La copie est désactivée en mode anti-triche.",
  cutBlocked: "Couper est désactivé en mode anti-triche.",
  pasteBlocked: "Coller est désactivé en mode anti-triche.",
  menuBlocked: "Le menu du clic droit est désactivé en mode anti-triche.",
  screenshotNotice: (keys) => `Raccourci de capture d'écran (${keys}) détecté et enregistré.`,
  devtoolsBlocked:
    "Les raccourcis des outils de développement sont désactivés en mode anti-triche.",
  shortcutsBlocked: "Les raccourcis de copie, d'impression et de sélection totale sont désactivés.",
  cameraNotice: (finding) => `Vérification par caméra : ${finding}`,
  cameraEnded: "Le flux de la webcam s'est arrêté avant la fin du test",
  cameraEndedNotice: "Caméra déconnectée : consigné dans le rapport d'intégrité.",
  cameraCheckFailed: "La vérification par caméra n'a pas pu s'exécuter sur cet appareil.",
  modelsFailed: "Impossible de charger les modèles de vision dans ce navigateur.",
  cameraDeniedRetry: "Accès à la caméra refusé. Autorisez la caméra ou réessayez.",
  noWebcam: "Aucune webcam détectée, ou une autre application l'utilise.",

  tagPhone: "Téléphone",
  tagPeople: (n) => `${n} personnes`,
  tagCovered: "Caméra masquée/sombre",
  tagNobody: "Personne de visible",
  tagNoPicture: "Pas d'image de la caméra",
  tagLookingAway: "Tête détournée",
  lensCovered: "L'objectif semble masqué ou l'image est trop sombre.",
  phoneSeen: (p) => `Téléphone détecté dans l'image (confiance ${p} %)`,
  peopleSeen: (n) => `${n} personnes détectées dans l'image`,
  nobodySeen: "Personne n'est visible dans l'image",
  noPicture: "La caméra n'a envoyé aucune nouvelle image (éteinte, obturée ou figée).",
  headDown: "Tête penchée vers le bas, hors de l'écran",
  phoneInView: (s) => `Téléphone visible pendant environ ${s} s`,
  lookedDown: (s) =>
    `A regardé vers le bas pendant environ ${s} s, peut-être un téléphone ou des notes`,
  tagLookingDown: "Regard vers le bas",
  lasted: (f, s) => `${f} (environ ${s} s)`,
  totalTime: (d) => `Au total environ ${d}.`,
  headSideways: "Tête tournée sur le côté, hors de l'écran",
  allClear: "Une personne face à l'écran (vérifié dans le navigateur).",

  microphone: "Écouter d'autres voix (micro, sur cet appareil)",
  microphoneHelp:
    "Le navigateur écoute le micro pour repérer la parole et plus d'une voix. Aucun son n'est enregistré, conservé ni envoyé : seul le moment où des voix ont été entendues figure dans le rapport. Les voix d'une vidéo ou de la radio lui semblent identiques, et deux voix de hauteur très proche peuvent compter pour une.",
  startingMicrophone: "Démarrage du micro…",
  microphoneOn: (f) => `Micro actif${f > 0 ? ` · plusieurs voix entendues ${f}×` : ""}`,
  microphoneDenied: "Accès au micro refusé",
  microphoneDisconnected: "Micro déconnecté",
  microphoneUnavailable: "Micro indisponible",
  retryMicrophone: "Réessayer le micro",
  askingMicrophone: "Demande d'accès au micro…",
  microphoneReady: "Micro autorisé. Il n'est écouté que pendant le test.",
  voicesNotice: "Plus d'une voix a été entendue : consigné dans le rapport d'intégrité.",
  microphoneEnded: "Le micro s'est arrêté avant la fin du test",
  microphoneEndedNotice: "Micro déconnecté : consigné dans le rapport d'intégrité.",
  microphoneDeniedRetry: "Accès au micro refusé. Autorisez le micro ou réessayez.",
  noMicrophone: "Aucun micro détecté, ou une autre application l'utilise.",
  voicesHeard: (n) => `${n} voix différentes entendues`,
  voiceEpisode: (v, sec) => `${v} voix différentes pendant environ ${sec} s`,
  voicesTitle: (n) => `Plus d'une voix entendue (${n}×)`,
  voicesDetail:
    "Le micro a capté des paroles de voix nettement différentes pendant le test. Il peut s'agir d'une aide, d'un appel, ou d'une vidéo ou d'une radio en fond : posez la question avant de conclure.",
  talkingTitle: (d) => `Paroles entendues pendant environ ${d} au total`,
  talkingDetail:
    "Parler ne prouve rien en soi : beaucoup de gens lisent ou réfléchissent à voix haute. N'est pas déduit du score.",
  microphoneStoppedTitle: "Micro interrompu en cours de test",
  microphoneStoppedDetail:
    "Le micro s'est arrêté pendant le test ; les voix n'ont plus été écoutées ensuite.",
  microphoneNotAllowedTitle: "L'accès au micro n'a pas été accordé",
  microphoneNotAllowedDetail:
    "L'écoute par micro était activée, mais le navigateur n'a pas eu accès au micro, si bien qu'aucune voix n'a été écoutée.",
  talkingHeard: "Paroles entendues",
  voiceLog: (n) => `Voix entendues (${n})`,
  textMicrophone: (talk, eps) =>
    `Micro : paroles pendant ${talk}, plus d'une voix ${eps}× (écouté localement dans le navigateur, aucun son enregistré ni envoyé)`,
  textVoiceLog: "Plus d'une voix (aucun son conservé) :",

  events: {
    tab_switch: "Changement d'onglet du navigateur",
    window_blur: "Le focus a quitté la fenêtre du test",
    fullscreen_exit: "Sortie du plein écran",
    copy_attempt: "Tentative de copie bloquée",
    cut_attempt: "Tentative de couper bloquée",
    paste_attempt: "Tentative de coller bloquée",
    context_menu: "Menu du clic droit bloqué",
    screenshot_shortcut: "Raccourci de capture d'écran détecté",
    devtools_shortcut: "Raccourci des outils de développement détecté",
    keyboard_blocked: "Raccourci clavier ignoré (souris uniquement)",
    automation_detected: "Signal de navigateur automatisé",
    camera_phone_detected: "Caméra : téléphone ou appareil photo visible",
    camera_multiple_people: "Caméra : plusieurs personnes dans l'image",
    camera_no_person: "Caméra : personne dans l'image",
    camera_blocked: "Caméra : objectif masqué ou sombre",
    camera_looking_away: "Caméra : tête détournée de l'écran",
    camera_stream_stopped: "Caméra déconnectée pendant le test",
    voice_several: "Micro : plus d'une voix entendue",
    microphone_stopped: "Micro déconnecté pendant le test",
  },
  verdicts: {
    high: "Intégrité élevée",
    medium: "Vérification conseillée",
    low: "Signalé : à vérifier de vive voix",
  },
  severities: { info: "INFO", warning: "ATTENTION", critical: "CRITIQUE" },
  summaryClean: "Aucune anomalie d'intégrité n'a été détectée pendant ce test.",
  summaryHigh: "Une activité mineure a été enregistrée, sans signe net d'aide extérieure.",
  summaryMedium:
    "Des changements de focus, des raccourcis ou des événements caméra ont eu lieu. Consultez la chronologie ci-dessous avant de vous fier au score.",
  summaryLow:
    "Plusieurs signaux d'intégrité ont été détectés. Nous recommandons une vérification en direct de 3 à 5 minutes lors d'un entretien.",
  focusLossTitle: (n) => `A quitté la fenêtre du test ${n} fois`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Temps total hors de la fenêtre du test : ${away} (`}${tabs} ${s(tabs, "changement", "changements")} d'onglet, ${blurs} ${s(blurs, "perte", "pertes")} de focus de la fenêtre${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Raccourci de capture d'écran détecté (${n}×)`,
  screenshotDetail:
    "Une combinaison de touches de capture d'écran (comme Impr. écran ou l'Outil Capture) a été utilisée pendant le test.",
  devtoolsTitle: (n) => `Raccourci des outils de développement détecté (${n}×)`,
  devtoolsDetail:
    "Un raccourci de l'inspecteur du navigateur ou d'affichage du code source a été utilisé pendant le test.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "tentative bloquée", "tentatives bloquées")} de presse-papiers ou de menu`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Copier/couper : ${copyCut}, coller : ${paste}, clic droit : ${menu}.`,
  fullscreenTitle: (n) => `A quitté le plein écran ${n} fois`,
  fullscreenDetail:
    "Quitter le plein écran peut indiquer un passage à une autre application ou à un écran partagé.",
  automationTitle: "Navigateur automatisé détecté",
  automationDetail:
    "Le navigateur a signalé une session automatisée (WebDriver). Vérifiez le résultat lors d'un échange de suivi.",
  awayThenRightTitle: (n) => `Bonne réponse après avoir quitté la fenêtre sur ${n} questions`,
  awayThenRightDetail: (list) => `Questions : ${list}.`,
  awayItem: (label, away) => `${label} (${away} hors fenêtre)`,
  motionlessTitle: (n) => `Longues pauses immobiles avant ${n} bonnes réponses`,
  motionlessDetail:
    "Des pauses répétées de plus de 14 s presque sans mouvement de souris ou tactile avant de résoudre des exercices difficiles peuvent survenir lorsqu'on consulte un autre appareil. Envisagez une courte vérification en direct.",
  tooFastTitle: (n) => `${n} bonnes réponses en moins de 1,5 seconde`,
  tooFastDetail:
    "Plusieurs bonnes réponses plus rapides que le temps habituel pour regarder l'exercice.",
  phoneTitle: (n) => `Téléphone ou appareil photo repéré dans l'image (${n}×)`,
  phoneDetail:
    "L'analyse d'image périodique a repéré un téléphone, un appareil photo ou un autre appareil pendant le test. Confirmez toujours lors d'un bref échange.",
  peopleTitle: (n) => `Plusieurs personnes repérées dans l'image (${n}×)`,
  peopleDetail:
    "Plus d'une personne est apparue dans l'image pendant le test. Vérifiez si quelqu'un a aidé ou est simplement passé.",
  coveredTitle: (n) => `Webcam masquée, sombre ou sans image (${n}×)`,
  coveredDetail:
    "La caméra était masquée, entièrement sombre ou n'envoyait aucune nouvelle image lors d'une ou plusieurs vérifications.",
  nobodyTitle: (n) => `Personne de visible dans l'image (${n}×)`,
  nobodyDetail:
    "La personne testée n'était pas visible devant la caméra lors d'une ou plusieurs vérifications.",
  lookingAwayTitle: (n) => `Tête détournée de l'écran (${n}×)`,
  lookingAwayDetail:
    "La détection du visage a remarqué la tête tournée sur le côté ou penchée vers le bas. Un coup d'œil occasionnel est normal ; des mouvements répétés peuvent indiquer un second écran ou un téléphone.",
  cameraStoppedTitle: "Flux de la webcam interrompu en cours de test",
  cameraStoppedDetail: "L'accès à la caméra a pris fin avant la fin du test.",
  slowedTitle: (s) =>
    `Vérifications de la caméra espacées : jusqu'à ${s} s entre deux vérifications`,
  slowedDetail: (d) =>
    `L'ordinateur était chargé : la caméra a été vérifiée moins souvent que toutes les 2 s pendant ${d} du test. De brefs moments ont pu passer inaperçus.`,
  cameraNotAllowedTitle: "L'accès à la caméra n'a pas été accordé",
  cameraNotAllowedDetail:
    "La vérification par caméra était activée, mais le navigateur n'a pas eu accès à la webcam, si bien qu'aucune vérification n'a pu être faite.",

  reportTitle: "Rapport d'intégrité",
  copyReport: "Copier le rapport",
  copied: "Rapport copié",
  focusLosses: "Pertes de focus",
  timeAway: "Temps hors fenêtre",
  blockedActions: "Copie / menu bloqués",
  shortcutKeys: "Capture / outils de dév.",
  cameraChecks: "Vérifications caméra",
  flaggedCount: (n) => `(${n} ${s(n, "signalée", "signalées")})`,
  snapshotsTitle: (n) => `Images signalées (${n})`,
  snapshotsHelp:
    "Conservées temporairement dans la mémoire du navigateur uniquement (jamais envoyées ni enregistrées). Cliquez sur une image pour l'agrandir.",
  clearSnapshots: "Effacer les images",
  snapshotAlt: (time, label) => `Image signalée à ${time}, ${label}`,
  snapshotDialog: "Image de webcam signalée",
  closePreview: "Fermer l'aperçu",
  cameraLog: (n) => `Journal des vérifications caméra (${n})`,
  timeline: (n) => `Chronologie des événements (${n})`,
  perQuestion: (n) => `Temps par question (${n})`,
  processedLocally:
    "Traité entièrement dans votre navigateur : aucune image n'a été envoyée ni enregistrée.",
  statusFlagged: "Signalée",
  statusError: "Erreur",
  statusOk: "OK",
  awayFor: (d) => `(${d} hors fenêtre)`,
  colItem: "Exercice",
  colGroup: "Niveau / groupe",
  colTime: "Temps",
  colAway: "Hors fenêtre",
  colFocusLosses: "Pertes de focus",
  colResult: "Résultat",
  answered: "Répondu",
  skipped: "Passée",
  right: "Juste",
  wrong: "Faux",
  footer:
    "La surveillance à distance détecte les changements d'onglet, les pertes de focus, les tentatives de presse-papiers et de raccourcis, ainsi que les rythmes de réponse suspects. Tout ce qui se trouve hors du champ de la webcam (un second écran, un téléphone sous le bureau, quelqu'un sur le côté) reste invisible pour le navigateur : complétez donc les résultats importants par une vérification en direct de 3 à 5 minutes.",

  textHeading: "Talentloom – rapport d'intégrité du test d'aptitude",
  textTest: (name) => `Test : ${name}`,
  textResult: (r) => `Résultat : ${r}`,
  textScore: (score, verdict) => `Score d'intégrité : ${score}/100 (${verdict})`,
  textDuration: (d) => `Durée : ${d}`,
  textFocus: (n, away) => `Pertes de focus : ${n} (temps hors fenêtre : ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Actions bloquées (copier/coller/menu) : ${blocked} | Touches de capture/outils de dév. : ${keys} | Sorties du plein écran : ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Mode : anti-triche ACTIVÉ${mouseOnly ? " · souris/tactile uniquement" : " · clavier autorisé"}${cam === null ? "" : ` · vérification caméra (~${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Vérifications caméra : ${done} effectuées, ${flagged} signalées (traité dans le navigateur, aucune image envoyée ni enregistrée)`,
  textFindings: "Constats :",
  textNoFindings: "Constats : aucun, session propre.",
  textCameraLog: "Journal des vérifications caméra (aucune image conservée) :",
  textTimeline: "Chronologie des événements :",
  textMore: (n) => `…et ${n} autres événements`,

  page: (n) => `Page ${n}`,
  statements: (from, to) => `Affirmations ${from}–${to}`,
  statementsDone: (n) => `${n} ${s(n, "affirmation complétée", "affirmations complétées")}`,
};
