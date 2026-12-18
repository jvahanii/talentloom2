import type { IntegrityText } from "./types";

const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

export const es: IntegrityText = {
  legend: "Modo antitrampas e integridad",
  turnOn: "Activar el control antitrampas",
  turnOnHelp: (visual) =>
    `Recomendado para procesos de selección. Oculta «Mostrar respuesta», cubre la pantalla si el foco sale de la ventana, bloquea copiar y el clic derecho${visual ? ", dibuja los ejercicios en una superficie protegida" : ""} y elabora un informe de integridad al final.`,
  mouseOnly: "Solo ratón o pantalla táctil (atajos de teclado desactivados)",
  mouseOnlyHelp:
    "Dificulta el uso de herramientas que funcionan con atajos. Desmárcalo si necesitas el teclado por accesibilidad.",
  fullscreen: "Pedir pantalla completa",
  fullscreenHelp:
    "Pasa a pantalla completa al empezar y registra cuando se sale de ella hacia otra ventana o pantalla dividida.",
  camera: (sec) => `Comprobación local con la cámara (en el navegador, cada ~${sec} s)`,
  cameraHelp:
    "Se ejecuta localmente en tu navegador con MediaPipe (solo imagen, sin audio). Comprueba cuántas caras hay (0 o 2 o más), si se ve un móvil, si la cabeza está girada y si la lente está tapada. Las imágenes nunca salen de tu dispositivo: las que no tienen nada se descartan al instante y solo las marcadas aparecen temporalmente en el informe.",
  testCamera: "Probar la cámara",
  stopPreview: "Cerrar la vista previa",
  noWebcamApi: "Este navegador no admite cámara web.",
  allowCamera:
    "Se denegó el acceso a la cámara. Permítelo desde la barra de direcciones del navegador.",
  cannotOpenCamera:
    "No se pudo abrir la cámara web. Comprueba que ninguna otra aplicación la esté usando.",
  cameraReady:
    "La cámara está lista. Asegúrate de que tu cara esté bien iluminada y se vea con claridad. La vista previa se cierra al empezar la prueba.",
  askingPermission: "Pidiendo acceso a la cámara…",
  previewAria: "Vista previa de la cámara web",

  active: "Antitrampas activo",
  mouseOnlyBadge: "Solo ratón o táctil",
  startingCamera: "Iniciando la cámara…",
  loadingModels: "Cargando los modelos locales de visión…",
  cameraOn: (n, flagged) =>
    `Cámara activa · ${n} ${s(n, "comprobación", "comprobaciones")}${flagged > 0 ? ` (${flagged} ${s(flagged, "marcada", "marcadas")})` : ""}`,
  cameraDenied: "Acceso a la cámara denegado",
  cameraDisconnected: "Cámara desconectada",
  cameraUnavailable: "Cámara no disponible",
  eventsLogged: (n) =>
    n === 0 ? "Sin incidencias" : `${n} ${s(n, "evento registrado", "eventos registrados")}`,
  hideCamera: "Ocultar cámara",
  showCamera: "Mostrar cámara",
  retryCamera: "Reintentar cámara",
  enterFullscreen: "Pantalla completa",
  monitoringOn: "Supervisión local con cámara activa (solo en el navegador)",
  monitoringOnHelp:
    "Las imágenes se comprueban en tu dispositivo y nunca se suben. Solo las marcadas aparecen temporalmente en el informe final.",
  noteMouseOnly:
    "Modo antitrampas: solo ratón o táctil. Se registran los cambios de foco y los atajos bloqueados.",
  noteActive: "Modo antitrampas activo. Se registran los cambios de foco y los atajos bloqueados.",
  paused: "Prueba en pausa: pantalla cubierta",
  fullscreenExitedTitle: "Se salió de la pantalla completa",
  focusLeftTitle: "El foco salió de la ventana de la prueba",
  fullscreenExitedHelp:
    "Salir de la pantalla completa queda registrado en el informe de integridad. Vuelve a la pantalla completa para continuar.",
  focusLeftHelp:
    "Cambiar de pestaña, abrir otra aplicación o hacer clic fuera de la ventana de la prueba queda registrado en el informe de integridad. Quédate en esta ventana hasta terminar.",
  returnToFullscreen: "Volver a pantalla completa",
  resume: "Seguir con la prueba",
  continueAnyway: "Continuar de todos modos",

  awayNotice: (what, sec) => `${what} (${sec} s): registrado`,
  fullscreenExitNotice: "Se salió de la pantalla completa: queda en el informe",
  copyBlocked: "Copiar está desactivado en el modo antitrampas.",
  cutBlocked: "Cortar está desactivado en el modo antitrampas.",
  pasteBlocked: "Pegar está desactivado en el modo antitrampas.",
  menuBlocked: "El menú del clic derecho está desactivado en el modo antitrampas.",
  screenshotNotice: (keys) => `Atajo de captura de pantalla (${keys}) detectado y registrado.`,
  devtoolsBlocked:
    "Los atajos de las herramientas de desarrollo están desactivados en el modo antitrampas.",
  shortcutsBlocked: "Los atajos de copiar, imprimir y seleccionar todo están desactivados.",
  cameraNotice: (finding) => `Comprobación con la cámara: ${finding}`,
  cameraEnded: "La imagen de la cámara se cortó antes de terminar la prueba",
  cameraEndedNotice: "Cámara desconectada: queda en el informe de integridad.",
  cameraCheckFailed: "La comprobación con la cámara no pudo ejecutarse en este dispositivo.",
  modelsFailed: "No se pudieron cargar los modelos de visión en este navegador.",
  cameraDeniedRetry: "Se denegó el acceso a la cámara. Permítelo o vuelve a intentarlo.",
  noWebcam: "No se encontró ninguna cámara web, o la está usando otra aplicación.",

  tagPhone: "Móvil",
  tagPeople: (n) => `${n} personas`,
  tagCovered: "Cámara tapada/oscura",
  tagNobody: "No se ve a nadie",
  tagNoPicture: "Sin imagen de la cámara",
  tagLookingAway: "Cabeza girada",
  lensCovered: "La lente de la cámara parece tapada o la imagen está demasiado oscura.",
  phoneSeen: (p) => `Se ve un móvil en la imagen (confianza ${p} %)`,
  peopleSeen: (n) => `Se ven ${n} personas en la imagen`,
  nobodySeen: "No se ve a ninguna persona en la imagen",
  noPicture: "La cámara no envió ninguna imagen nueva (apagada, cerrada o congelada).",
  headDown: "Cabeza inclinada hacia abajo, fuera de la pantalla",
  phoneInView: (s) => `Teléfono visible durante unos ${s} s`,
  lookedDown: (s) => `Miró hacia abajo durante unos ${s} s, quizá un teléfono o apuntes`,
  tagLookingDown: "Mirando hacia abajo",
  lasted: (f, s) => `${f} (unos ${s} s)`,
  totalTime: (d) => `En total unos ${d}.`,
  headSideways: "Cabeza girada hacia un lado, fuera de la pantalla",
  allClear: "Una persona mirando a la pantalla (comprobado en el navegador).",

  microphone: "Escuchar otras voces (micrófono, en este dispositivo)",
  microphoneHelp:
    "El navegador escucha el micrófono para detectar si se habla y si hay más de una voz. No se graba, guarda ni envía ningún sonido: al informe solo llega cuándo se oyeron voces. Las voces de un vídeo o de la radio le suenan igual, y dos voces de tono muy parecido pueden contar como una.",
  startingMicrophone: "Iniciando el micrófono…",
  microphoneOn: (f) => `Micrófono activo${f > 0 ? ` · varias voces oídas ${f}×` : ""}`,
  microphoneDenied: "Acceso al micrófono denegado",
  microphoneDisconnected: "Micrófono desconectado",
  microphoneUnavailable: "Micrófono no disponible",
  retryMicrophone: "Reintentar micrófono",
  askingMicrophone: "Pidiendo acceso al micrófono…",
  microphoneReady: "Micrófono permitido. Solo se escucha durante la prueba.",
  voicesNotice: "Se oyó más de una voz: queda en el informe de integridad.",
  microphoneEnded: "El micrófono dejó de funcionar antes de acabar la prueba",
  microphoneEndedNotice: "Micrófono desconectado: queda en el informe de integridad.",
  microphoneDeniedRetry: "Se denegó el acceso al micrófono. Permítelo o vuelve a intentarlo.",
  noMicrophone: "No se encontró ningún micrófono, o lo está usando otra aplicación.",
  voicesHeard: (n) => `Se oyeron ${n} voces distintas`,
  voiceEpisode: (v, sec) => `${v} voces distintas durante unos ${sec} s`,
  voicesTitle: (n) => `Se oyó más de una voz (${n}×)`,
  voicesDetail:
    "El micrófono captó habla con voces claramente distintas durante la prueba. Puede ser alguien ayudando, una llamada o un vídeo o la radio sonando: pregúntalo antes de sacar conclusiones.",
  talkingTitle: (d) => `Se oyó hablar unos ${d} en total`,
  talkingDetail:
    "Hablar no prueba nada por sí solo: mucha gente lee o piensa en voz alta. No resta puntuación.",
  microphoneStoppedTitle: "El micrófono se cortó a mitad de la prueba",
  microphoneStoppedDetail:
    "El micrófono dejó de funcionar durante la prueba, así que después no se escucharon voces.",
  microphoneNotAllowedTitle: "No se dio permiso al micrófono",
  microphoneNotAllowedDetail:
    "La escucha con micrófono estaba activada, pero el navegador no pudo usar el micrófono, así que no se escucharon voces.",
  talkingHeard: "Habla oída",
  voiceLog: (n) => `Voces oídas (${n})`,
  textMicrophone: (talk, eps) =>
    `Micrófono: habla durante ${talk}, más de una voz ${eps}× (escuchado localmente en el navegador, ningún sonido grabado ni enviado)`,
  textVoiceLog: "Más de una voz (sin sonido guardado):",

  events: {
    tab_switch: "Cambió de pestaña en el navegador",
    window_blur: "El foco salió de la ventana de la prueba",
    fullscreen_exit: "Salió de la pantalla completa",
    copy_attempt: "Intento de copiar bloqueado",
    cut_attempt: "Intento de cortar bloqueado",
    paste_attempt: "Intento de pegar bloqueado",
    context_menu: "Menú del clic derecho bloqueado",
    screenshot_shortcut: "Atajo de captura de pantalla detectado",
    devtools_shortcut: "Atajo de herramientas de desarrollo detectado",
    keyboard_blocked: "Atajo de teclado ignorado (solo ratón)",
    automation_detected: "Señal de navegador automatizado",
    camera_phone_detected: "Cámara: se ve un móvil o una cámara",
    camera_multiple_people: "Cámara: varias personas en la imagen",
    camera_no_person: "Cámara: nadie en la imagen",
    camera_blocked: "Cámara: lente tapada u oscura",
    camera_looking_away: "Cámara: cabeza girada fuera de la pantalla",
    camera_stream_stopped: "La cámara se desconectó durante la prueba",
    voice_several: "Micrófono: se oyó más de una voz",
    microphone_stopped: "El micrófono se desconectó durante la prueba",
  },
  verdicts: {
    high: "Integridad alta",
    medium: "Conviene revisarlo",
    low: "Marcado: verificar en directo",
  },
  severities: { info: "INFO", warning: "AVISO", critical: "GRAVE" },
  summaryClean: "No se detectó ninguna anomalía durante la prueba.",
  summaryHigh: "Se registró algo de actividad, sin señales claras de ayuda externa.",
  summaryMedium:
    "Hubo cambios de foco, atajos o eventos de cámara. Revisa la cronología de abajo antes de fiarte de la puntuación.",
  summaryLow:
    "Se detectaron varias señales de integridad. Recomendamos una comprobación en directo de 3 a 5 minutos en una entrevista.",
  focusLossTitle: (n) => `Salió de la ventana de la prueba ${n} ${s(n, "vez", "veces")}`,
  focusLossDetail: (away, tabs, blurs) =>
    `${away === null ? "" : `Tiempo total fuera de la ventana: ${away} (`}${tabs} ${s(tabs, "cambio de pestaña", "cambios de pestaña")}, ${blurs} ${s(blurs, "pérdida", "pérdidas")} de foco de la ventana${away === null ? "" : ")"}.`,
  screenshotTitle: (n) => `Atajo de captura de pantalla detectado (${n}×)`,
  screenshotDetail:
    "Durante la prueba se pulsó una combinación de teclas de captura (como ImprPant o Recortes).",
  devtoolsTitle: (n) => `Atajo de herramientas de desarrollo detectado (${n}×)`,
  devtoolsDetail:
    "Durante la prueba se pulsó un atajo del inspector del navegador o de ver el código fuente.",
  clipboardTitle: (n) =>
    `${n} ${s(n, "intento bloqueado", "intentos bloqueados")} con el portapapeles o el menú`,
  clipboardDetail: (copyCut, paste, menu) =>
    `Copiar/cortar: ${copyCut}, pegar: ${paste}, clic derecho: ${menu}.`,
  fullscreenTitle: (n) => `Salió de la pantalla completa ${n} ${s(n, "vez", "veces")}`,
  fullscreenDetail:
    "Salir de la pantalla completa puede indicar un cambio a otra aplicación o a pantalla dividida.",
  automationTitle: "Navegador automatizado detectado",
  automationDetail:
    "El navegador indicó una sesión automatizada (WebDriver). Verifica el resultado en una conversación posterior.",
  awayThenRightTitle: (n) => `Respondió bien tras salir de la ventana en ${n} preguntas`,
  awayThenRightDetail: (list) => `Preguntas: ${list}.`,
  awayItem: (label, away) => `${label} (${away} fuera)`,
  motionlessTitle: (n) => `Pausas largas sin movimiento antes de ${n} respuestas correctas`,
  motionlessDetail:
    "Pausas repetidas de más de 14 s casi sin mover el ratón o el dedo antes de resolver ejercicios difíciles pueden darse al consultar otro dispositivo. Plantéate una breve comprobación en directo.",
  tooFastTitle: (n) => `${n} respuestas correctas en menos de 1,5 segundos`,
  tooFastDetail:
    "Varias respuestas correctas más rápidas de lo que suele tardarse en mirar el ejercicio.",
  phoneTitle: (n) => `Móvil o cámara visto en la imagen de la cámara (${n}×)`,
  phoneDetail:
    "El análisis periódico de imágenes vio un móvil, una cámara u otro dispositivo durante la prueba. Confírmalo siempre en una breve conversación.",
  peopleTitle: (n) => `Varias personas vistas en la imagen de la cámara (${n}×)`,
  peopleDetail:
    "Durante la prueba apareció más de una persona en la imagen. Averigua si alguien ayudó o solo pasaba por allí.",
  coveredTitle: (n) => `Cámara tapada, oscura o sin imagen (${n}×)`,
  coveredDetail:
    "La cámara estaba tapada, completamente oscura o no envió ninguna imagen nueva en una o más comprobaciones.",
  nobodyTitle: (n) => `No se veía a nadie en la imagen (${n}×)`,
  nobodyDetail: "La persona evaluada no se veía delante de la cámara en una o más comprobaciones.",
  lookingAwayTitle: (n) => `Cabeza girada fuera de la pantalla (${n}×)`,
  lookingAwayDetail:
    "La detección facial notó la cabeza girada hacia un lado o inclinada hacia abajo. Alguna mirada ocasional es normal; los giros repetidos pueden indicar una segunda pantalla o un móvil.",
  cameraStoppedTitle: "La imagen de la cámara se cortó a mitad de la prueba",
  cameraStoppedDetail: "El acceso a la cámara terminó antes de acabar la prueba.",
  slowedTitle: (s) => `Comprobaciones de cámara más espaciadas: hasta ${s} s entre una y otra`,
  slowedDetail: (d) =>
    `El ordenador estaba ocupado, así que la cámara se comprobó con menos frecuencia que cada 2 s durante ${d} de la prueba. Algunos momentos breves pueden haber pasado desapercibidos.`,
  cameraNotAllowedTitle: "No se dio permiso a la cámara",
  cameraNotAllowedDetail:
    "La comprobación con cámara estaba activada, pero el navegador no pudo usar la cámara web, así que no se hizo ninguna comprobación.",

  reportTitle: "Informe de integridad",
  copyReport: "Copiar informe",
  copied: "Informe copiado",
  focusLosses: "Pérdidas de foco",
  timeAway: "Tiempo fuera",
  blockedActions: "Copiar / menú bloqueado",
  shortcutKeys: "Captura / herramientas de desarrollo",
  cameraChecks: "Comprobaciones con cámara",
  flaggedCount: (n) => `(${n} ${s(n, "marcada", "marcadas")})`,
  snapshotsTitle: (n) => `Imágenes marcadas (${n})`,
  snapshotsHelp:
    "Se guardan temporalmente solo en la memoria del navegador (nunca se suben ni se guardan). Haz clic en una imagen para ampliarla.",
  clearSnapshots: "Borrar imágenes",
  snapshotAlt: (time, label) => `Imagen marcada en ${time}, ${label}`,
  snapshotDialog: "Imagen marcada de la cámara",
  closePreview: "Cerrar la vista previa",
  cameraLog: (n) => `Registro de comprobaciones con cámara (${n})`,
  timeline: (n) => `Cronología de eventos (${n})`,
  perQuestion: (n) => `Tiempo por pregunta (${n})`,
  processedLocally:
    "Procesado por completo en tu navegador: no se subió ni se guardó ninguna imagen.",
  statusFlagged: "Marcada",
  statusError: "Error",
  statusOk: "OK",
  awayFor: (d) => `(${d} fuera)`,
  colItem: "Ejercicio",
  colGroup: "Nivel / grupo",
  colTime: "Tiempo",
  colAway: "Fuera",
  colFocusLosses: "Pérdidas de foco",
  colResult: "Resultado",
  answered: "Respondida",
  skipped: "Saltada",
  right: "Bien",
  wrong: "Mal",
  footer:
    "La supervisión a distancia detecta cambios de pestaña, pérdidas de foco, intentos con el portapapeles y los atajos, y patrones de tiempo sospechosos. Todo lo que queda fuera de la imagen de la cámara (una segunda pantalla, un móvil bajo la mesa, alguien a un lado) es invisible para el navegador, así que completa los resultados importantes con una comprobación en directo de 3 a 5 minutos.",

  textHeading: "Talentloom: informe de integridad de la prueba de aptitud",
  textTest: (name) => `Prueba: ${name}`,
  textResult: (r) => `Resultado: ${r}`,
  textScore: (score, verdict) => `Puntuación de integridad: ${score}/100 (${verdict})`,
  textDuration: (d) => `Duración: ${d}`,
  textFocus: (n, away) => `Pérdidas de foco: ${n} (tiempo fuera: ${away})`,
  textBlocked: (blocked, keys, fs) =>
    `Acciones bloqueadas (copiar/pegar/menú): ${blocked} | Teclas de captura/desarrollo: ${keys} | Salidas de pantalla completa: ${fs}`,
  textMode: (mouseOnly, cam) =>
    `Modo: antitrampas ACTIVADO${mouseOnly ? " · solo ratón/táctil" : " · teclado permitido"}${cam === null ? "" : ` · comprobación con cámara (~${cam} s)`}`,
  textCamera: (done, flagged) =>
    `Comprobaciones con cámara: ${done} hechas, ${flagged} marcadas (procesado en el navegador, ninguna imagen enviada ni guardada)`,
  textFindings: "Hallazgos:",
  textNoFindings: "Hallazgos: ninguno, prueba limpia.",
  textCameraLog: "Registro de comprobaciones con cámara (sin imágenes guardadas):",
  textTimeline: "Cronología de eventos:",
  textMore: (n) => `…y ${n} eventos más`,

  page: (n) => `Página ${n}`,
  statements: (from, to) => `Afirmaciones ${from}–${to}`,
  statementsDone: (n) => `${n} ${s(n, "afirmación respondida", "afirmaciones respondidas")}`,
};
