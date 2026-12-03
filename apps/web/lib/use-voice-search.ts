"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type VoiceSearchState =
  | "idle"
  | "listening"
  | "no-speech"
  | "denied"
  | "unsupported";

export type VoiceLang = "en-IN" | "ml-IN";

interface BrowserSpeechRecognitionAlternative {
  transcript: string;
}

interface BrowserSpeechRecognitionResult {
  0: BrowserSpeechRecognitionAlternative;
}

interface BrowserSpeechRecognitionEvent {
  results: ArrayLike<BrowserSpeechRecognitionResult>;
}

interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

export interface UseVoiceSearchOptions {
  onTranscript: (text: string) => void;
}

const subscribeNoop = () => () => {};

/**
 * Browser Web Speech API hook supporting English (en-IN) and Malayalam (ml-IN).
 * Stores zero audio; exposes 5 explicit states including hiding controls when unsupported.
 */
export function useVoiceSearch({ onTranscript }: UseVoiceSearchOptions) {
  const [internalState, setInternalState] = useState<Exclude<VoiceSearchState, "unsupported">>("idle");
  const [lang, setLang] = useState<VoiceLang>("en-IN");

  const isSupported = useSyncExternalStore(
    subscribeNoop,
    () => Boolean(getSpeechRecognitionConstructor()),
    () => false
  );

  const voiceState: VoiceSearchState = isSupported ? internalState : "unsupported";

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const completedWithResultRef = useRef<boolean>(false);
  const errorHandledRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors on unmounted recognition
      }
      recognitionRef.current = null;
    };
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop failures when inactive
    }
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionConstructor();
    if (!Ctor) {
      return;
    }

    if (internalState === "listening") {
      stopListening();
      return;
    }

    try {
      const recognition = new Ctor();
      recognitionRef.current = recognition;
      completedWithResultRef.current = false;
      errorHandledRef.current = false;

      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onstart = () => {
        setInternalState("listening");
      };

      recognition.onresult = (event: BrowserSpeechRecognitionEvent) => {
        const transcript = event.results?.[0]?.[0]?.transcript?.trim() || "";
        if (!transcript) {
          errorHandledRef.current = true;
          setInternalState("no-speech");
          return;
        }
        completedWithResultRef.current = true;
        setInternalState("idle");
        onTranscript(transcript);
      };

      recognition.onerror = (event: BrowserSpeechRecognitionErrorEvent) => {
        errorHandledRef.current = true;
        const code = event?.error || "";
        if (code === "not-allowed" || code === "service-not-allowed") {
          setInternalState("denied");
        } else {
          setInternalState("no-speech");
        }
      };

      recognition.onend = () => {
        if (!completedWithResultRef.current && !errorHandledRef.current) {
          setInternalState("no-speech");
        }
      };

      setInternalState("listening");
      recognition.start();
    } catch {
      setInternalState("denied");
    }
  }, [lang, onTranscript, stopListening, internalState]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === "en-IN" ? "ml-IN" : "en-IN"));
    if (internalState === "no-speech" || internalState === "denied") {
      setInternalState("idle");
    }
  }, [internalState]);

  return {
    voiceState,
    lang,
    setLang,
    toggleLanguage,
    isSupported,
    startListening,
    stopListening
  };
}
