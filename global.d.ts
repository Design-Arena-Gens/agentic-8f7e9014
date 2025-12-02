declare interface SpeechRecognition extends EventTarget {
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onend: (() => void) | null;
  continuous: boolean;
  interimResults: boolean;
  lang: string;
}

declare interface SpeechRecognitionResult {
  0: { transcript: string };
}

declare interface SpeechRecognitionEvent extends Event {
  results: ArrayLike<SpeechRecognitionResult>;
}

declare var webkitSpeechRecognition: {
  new (): SpeechRecognition;
};
declare var SpeechRecognition: {
  new (): SpeechRecognition;
};

