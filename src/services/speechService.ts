import { LANGUAGES } from '../data/locales';
import { LanguageCode } from '../types';
import { attachElementAudioMeter, AudioMeterHandle } from './audioLevelService';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

let activeAudio: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;
let activeTtsAbort: AbortController | null = null;
let activeAudioMeter: AudioMeterHandle | null = null;
let activeFallbackPulseTimer: number | null = null;
let speechGeneration = 0;

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return typeof window !== 'undefined' && getRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function getSpeechLocale(lang: LanguageCode): string {
  return LANGUAGES.find((item) => item.code === lang)?.speechLocale ?? 'en-IN';
}

function cleanupActiveAudio(): void {
  if (activeTtsAbort) {
    activeTtsAbort.abort();
    activeTtsAbort = null;
  }
  if (activeAudioMeter) {
    activeAudioMeter.stop();
    activeAudioMeter = null;
  }
  if (activeFallbackPulseTimer !== null) {
    window.clearInterval(activeFallbackPulseTimer);
    activeFallbackPulseTimer = null;
  }
  if (activeAudio) {
    activeAudio.onplay = null;
    activeAudio.onended = null;
    activeAudio.onerror = null;
    try {
      activeAudio.pause();
    } catch {
      // Ignore pause errors
    }
    activeAudio = null;
  }
  if (activeAudioUrl) {
    URL.revokeObjectURL(activeAudioUrl);
    activeAudioUrl = null;
  }
}

function speakWithBrowserFallback(
  text: string,
  lang: LanguageCode,
  generationId: number,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onLevel?: (level: number) => void }
): void {
  if (!isSpeechSynthesisSupported()) {
    callbacks?.onEnd?.();
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLocale = getSpeechLocale(lang);
    utterance.lang = targetLocale;
    utterance.rate = 0.94;
    utterance.pitch = 1.02;

    const voices = window.speechSynthesis.getVoices();
    const matchingVoice =
      voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(lang));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      if (generationId !== speechGeneration) return;
      callbacks?.onStart?.();
      if (callbacks?.onLevel) {
        let phase = 0;
        activeFallbackPulseTimer = window.setInterval(() => {
          phase += 0.45;
          const synthetic = 0.25 + 0.35 * Math.abs(Math.sin(phase));
          callbacks.onLevel?.(synthetic);
        }, 70);
      }
    };
    utterance.onend = () => {
      if (generationId === speechGeneration) {
        cleanupActiveAudio();
        callbacks?.onLevel?.(0);
        callbacks?.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (generationId === speechGeneration) {
        cleanupActiveAudio();
        callbacks?.onLevel?.(0);
        callbacks?.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    callbacks?.onEnd?.();
  }
}

/**
 * Speaks text using the ElevenLabs voice API (/api/tts) for the orb,
 * falling back smoothly to browser speechSynthesis if offline or blocked.
 */
export function speakText(
  text: string,
  lang: LanguageCode,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onLevel?: (level: number) => void }
): void {
  stopSpeaking();
  const generationId = ++speechGeneration;
  const controller = new AbortController();
  activeTtsAbort = controller;

  void (async () => {
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: lang }),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }

      const blob = await res.blob();
      if (generationId !== speechGeneration || controller.signal.aborted) {
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const audio = new Audio(objectUrl);
      activeAudioUrl = objectUrl;
      activeAudio = audio;

      if (callbacks?.onLevel) {
        activeAudioMeter = attachElementAudioMeter(audio, callbacks.onLevel);
      }

      audio.onplay = () => {
        if (generationId === speechGeneration) callbacks?.onStart?.();
      };
      audio.onended = () => {
        if (generationId === speechGeneration) {
          cleanupActiveAudio();
          callbacks?.onLevel?.(0);
          callbacks?.onEnd?.();
        }
      };
      audio.onerror = () => {
        if (generationId === speechGeneration) {
          cleanupActiveAudio();
          speakWithBrowserFallback(text, lang, generationId, callbacks);
        }
      };

      await audio.play();
    } catch (err) {
      if (controller.signal.aborted || generationId !== speechGeneration) {
        return;
      }
      void err;
      cleanupActiveAudio();
      speakWithBrowserFallback(text, lang, generationId, callbacks);
    }
  })();
}

export function stopSpeaking(): void {
  speechGeneration += 1;
  cleanupActiveAudio();
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel failures in restricted environments
    }
  }
}

export interface RecognitionController {
  stop: () => void;
}

/**
 * Starts browser speech recognition in the chosen language.
 * Ready to be swapped with a cloud multilingual ASR stream via the same callbacks.
 */
export function startSpeechRecognition(
  lang: LanguageCode,
  handlers: {
    onInterim: (text: string) => void;
    onFinal: (text: string) => void;
    onError: (reason: string) => void;
    onEnd: () => void;
  }
): RecognitionController | null {
  const Ctor = getRecognitionCtor();
  if (!Ctor) {
    handlers.onError('unsupported');
    return null;
  }

  const recognition = new Ctor();
  recognition.lang = getSpeechLocale(lang);
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = false;

  let finishedWithText = false;

  recognition.onresult = (event: SpeechRecognitionEventLike) => {
    let combined = '';
    let isFinal = false;
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      combined += result[0]?.transcript ?? '';
      if (result.isFinal) {
        isFinal = true;
      }
    }
    const cleaned = combined.trim();
    if (!cleaned) return;
    if (isFinal) {
      finishedWithText = true;
      handlers.onFinal(cleaned);
    } else {
      handlers.onInterim(cleaned);
    }
  };

  recognition.onerror = (event: { error: string }) => {
    handlers.onError(event.error);
  };

  recognition.onend = () => {
    if (!finishedWithText) {
      handlers.onEnd();
    }
  };

  try {
    recognition.start();
    return {
      stop: () => {
        try {
          recognition.stop();
        } catch {
          // Ignore stop when already ended
        }
      },
    };
  } catch {
    handlers.onError('start-failed');
    return null;
  }
}
