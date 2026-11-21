/**
 * پوشش تایپ‌دار Web Speech API برای جست‌وجوی صوتی.
 * تایپ‌های سراسری مرورگر را تغییر نمی‌دهد (همه تایپ‌ها محلی هستند).
 */

export interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
  readonly confidence: number;
}

export interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternativeLike;
  [index: number]: SpeechRecognitionAlternativeLike;
}

export interface SpeechRecognitionResultListLike {
  readonly length: number;
  item(index: number): SpeechRecognitionResultLike;
  [index: number]: SpeechRecognitionResultLike;
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultListLike;
}

export interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

/** نمونه SpeechRecognition مرورگر را برمی‌گرداند؛ اگر پشتیبانی نشود null */
export function getSpeechRecognition(): SpeechRecognitionLike | null {
  const Ctor = getConstructor();
  return Ctor ? new Ctor() : null;
}

/** آیا مرورگر جست‌وجوی صوتی را پشتیبانی می‌کند؟ */
export function isSpeechSupported(): boolean {
  return getConstructor() !== null;
}
