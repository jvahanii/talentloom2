import type { IntegrityEventType, IntegrityFlag, IntegrityVerdict } from "../aptitudeIntegrity";

/**
 * Everything the anti-cheat mode says, in one language: the setting before a
 * test, the bar and notices during it, the camera findings and the integrity
 * report after it, also as copied text.
 */
export type IntegrityText = {
  // The setting before the test.
  legend: string;
  turnOn: string;
  /** `visualPuzzles`: the test shows its puzzles as pictures (matrix reasoning, Matrigma). */
  turnOnHelp: (visualPuzzles: boolean) => string;
  mouseOnly: string;
  mouseOnlyHelp: string;
  fullscreen: string;
  fullscreenHelp: string;
  camera: (seconds: number) => string;
  cameraHelp: string;
  testCamera: string;
  stopPreview: string;
  noWebcamApi: string;
  allowCamera: string;
  cannotOpenCamera: string;
  cameraReady: string;
  askingPermission: string;
  previewAria: string;

  // During the test.
  active: string;
  mouseOnlyBadge: string;
  startingCamera: string;
  loadingModels: string;
  cameraOn: (checks: number, flagged: number) => string;
  cameraDenied: string;
  cameraDisconnected: string;
  cameraUnavailable: string;
  eventsLogged: (n: number) => string;
  hideCamera: string;
  showCamera: string;
  retryCamera: string;
  enterFullscreen: string;
  monitoringOn: string;
  monitoringOnHelp: string;
  /** The note under a test's buttons. */
  noteMouseOnly: string;
  noteActive: string;
  paused: string;
  fullscreenExitedTitle: string;
  focusLeftTitle: string;
  fullscreenExitedHelp: string;
  focusLeftHelp: string;
  returnToFullscreen: string;
  resume: string;
  continueAnyway: string;

  // Short notices when something is recorded.
  /** `what`: the event's name, from `events`. */
  awayNotice: (what: string, seconds: number) => string;
  fullscreenExitNotice: string;
  copyBlocked: string;
  cutBlocked: string;
  pasteBlocked: string;
  menuBlocked: string;
  screenshotNotice: (keys: string) => string;
  devtoolsBlocked: string;
  shortcutsBlocked: string;
  cameraNotice: (finding: string) => string;
  cameraEnded: string;
  cameraEndedNotice: string;
  cameraCheckFailed: string;
  modelsFailed: string;
  cameraDeniedRetry: string;
  noWebcam: string;

  // What a camera check found.
  tagPhone: string;
  tagPeople: (n: number) => string;
  tagCovered: string;
  tagNobody: string;
  tagNoPicture: string;
  tagLookingAway: string;
  lensCovered: string;
  phoneSeen: (percent: number) => string;
  peopleSeen: (n: number) => string;
  nobodySeen: string;
  /** The camera sent the very same picture again and again, or none: shut, turned off or frozen. */
  noPicture: string;
  headDown: string;
  /** The phone watch: a phone was in view for about this many seconds. */
  phoneInView: (seconds: number) => string;
  /** The phone watch: the head stayed bent down for about this many seconds. */
  lookedDown: (seconds: number) => string;
  tagLookingDown: string;
  /** A camera finding and about how long it lasted. */
  lasted: (finding: string, seconds: number) => string;
  /** How long findings of one kind lasted in all, after their report finding. */
  totalTime: (duration: string) => string;
  headSideways: string;
  allClear: string;

  // The microphone: the setting, the bar, notices and the report.
  microphone: string;
  microphoneHelp: string;
  startingMicrophone: string;
  /** `flagged`: episodes of several voices so far. */
  microphoneOn: (flagged: number) => string;
  microphoneDenied: string;
  microphoneDisconnected: string;
  microphoneUnavailable: string;
  retryMicrophone: string;
  /** Before the test: the permission is being asked for, or was given. */
  askingMicrophone: string;
  microphoneReady: string;
  voicesNotice: string;
  microphoneEnded: string;
  microphoneEndedNotice: string;
  microphoneDeniedRetry: string;
  noMicrophone: string;
  /** What the microphone watch found: this many different voices. */
  voicesHeard: (n: number) => string;
  /** An episode of several voices: how many, for about how long. */
  voiceEpisode: (voices: number, seconds: number) => string;
  voicesTitle: (n: number) => string;
  voicesDetail: string;
  /** `duration`: all the talking heard, as a short duration. */
  talkingTitle: (duration: string) => string;
  talkingDetail: string;
  microphoneStoppedTitle: string;
  microphoneStoppedDetail: string;
  microphoneNotAllowedTitle: string;
  microphoneNotAllowedDetail: string;
  talkingHeard: string;
  voiceLog: (n: number) => string;
  textMicrophone: (talking: string, episodes: number) => string;
  textVoiceLog: string;

  // The report.
  events: Record<IntegrityEventType, string>;
  verdicts: Record<IntegrityVerdict, string>;
  severities: Record<IntegrityFlag["severity"], string>;
  summaryClean: string;
  summaryHigh: string;
  summaryMedium: string;
  summaryLow: string;
  /** `away`: the time away as a short duration, or null when none was measured. */
  focusLossTitle: (n: number) => string;
  focusLossDetail: (away: string | null, tabSwitches: number, focusLosses: number) => string;
  screenshotTitle: (n: number) => string;
  screenshotDetail: string;
  devtoolsTitle: (n: number) => string;
  devtoolsDetail: string;
  clipboardTitle: (n: number) => string;
  clipboardDetail: (copyCut: number, paste: number, menu: number) => string;
  fullscreenTitle: (n: number) => string;
  fullscreenDetail: string;
  automationTitle: string;
  automationDetail: string;
  awayThenRightTitle: (n: number) => string;
  /** `list`: the questions, each as `awayItem` gives it, already joined. */
  awayThenRightDetail: (list: string) => string;
  awayItem: (label: string, away: string) => string;
  motionlessTitle: (n: number) => string;
  motionlessDetail: string;
  tooFastTitle: (n: number) => string;
  tooFastDetail: string;
  phoneTitle: (n: number) => string;
  phoneDetail: string;
  peopleTitle: (n: number) => string;
  peopleDetail: string;
  coveredTitle: (n: number) => string;
  coveredDetail: string;
  nobodyTitle: (n: number) => string;
  nobodyDetail: string;
  lookingAwayTitle: (n: number) => string;
  lookingAwayDetail: string;
  cameraStoppedTitle: string;
  cameraStoppedDetail: string;
  /** The camera checks slowed down on a busy computer: the longest gap, and for how long. */
  slowedTitle: (seconds: number) => string;
  slowedDetail: (duration: string) => string;
  cameraNotAllowedTitle: string;
  cameraNotAllowedDetail: string;

  reportTitle: string;
  copyReport: string;
  copied: string;
  focusLosses: string;
  timeAway: string;
  blockedActions: string;
  shortcutKeys: string;
  cameraChecks: string;
  flaggedCount: (n: number) => string;
  snapshotsTitle: (n: number) => string;
  snapshotsHelp: string;
  clearSnapshots: string;
  /** `time`: when, as +mm:ss. */
  snapshotAlt: (time: string, label: string) => string;
  snapshotDialog: string;
  closePreview: string;
  cameraLog: (n: number) => string;
  timeline: (n: number) => string;
  perQuestion: (n: number) => string;
  processedLocally: string;
  statusFlagged: string;
  statusError: string;
  statusOk: string;
  awayFor: (duration: string) => string;
  colItem: string;
  colGroup: string;
  colTime: string;
  colAway: string;
  colFocusLosses: string;
  colResult: string;
  answered: string;
  skipped: string;
  right: string;
  wrong: string;
  footer: string;

  // The report as copied text.
  textHeading: string;
  textTest: (name: string) => string;
  textResult: (result: string) => string;
  textScore: (score: number, verdict: string) => string;
  textDuration: (duration: string) => string;
  textFocus: (n: number, away: string) => string;
  textBlocked: (blocked: number, keys: number, fullscreenExits: number) => string;
  /** `cameraSeconds`: the camera check interval, or null without the camera. */
  textMode: (mouseOnly: boolean, cameraSeconds: number | null) => string;
  textCamera: (done: number, flagged: number) => string;
  textFindings: string;
  textNoFindings: string;
  textCameraLog: string;
  textTimeline: string;
  textMore: (n: number) => string;

  // Labels for the personality test, whose report counts pages, not questions.
  page: (n: number) => string;
  statements: (from: number, to: number) => string;
  statementsDone: (n: number) => string;
};
