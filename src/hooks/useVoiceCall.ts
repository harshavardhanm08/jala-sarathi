"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LanguageCode } from "@/types/jala-sarathi";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
}

export function useVoiceCall(language: LanguageCode, sarvamConfigured = false) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [vhfChimeEnabled, setVhfChimeEnabled] = useState(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [callSeconds, setCallSeconds] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const speakSeqRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const playVhfChime = useCallback(() => {
    if (!vhfChimeEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1318.5, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.23);
    } catch {
      // Ignore Web Audio restriction errors
    }
  }, [vhfChimeEnabled]);

  const stopSpeaking = useCallback(() => {
    speakSeqRef.current += 1;
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.currentTime = 0;
      activeAudioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  const speakText = useCallback(
    async (text: string, overrideLang?: LanguageCode) => {
      if (!text.trim()) return;
      stopSpeaking();
      const seq = speakSeqRef.current;
      const targetLang = overrideLang ?? language;

      try {
        const res = await fetch("/api/voice/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, language: targetLang }),
        });

        if (seq !== speakSeqRef.current) return;

        if (res.ok) {
          const data = (await res.json()) as {
            fallback?: boolean;
            audioBase64?: string | null;
          };
          if (seq !== speakSeqRef.current) return;
          if (!data.fallback && data.audioBase64) {
            const audio = new Audio(`data:audio/wav;base64,${data.audioBase64}`);
            activeAudioRef.current = audio;
            audio.onplay = () => {
              if (seq === speakSeqRef.current) setIsSpeaking(true);
            };
            audio.onended = () => {
              if (seq === speakSeqRef.current) setIsSpeaking(false);
            };
            audio.onerror = () => {
              if (seq === speakSeqRef.current) setIsSpeaking(false);
            };
            await audio.play();
            return;
          }
        }
      } catch {
        // Fallback to browser SpeechSynthesis
      }

      if (seq !== speakSeqRef.current) return;

      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = targetLang === "te" ? "te-IN" : "en-IN";
        utterance.rate = 0.96;
        utterance.onstart = () => {
          if (seq === speakSeqRef.current) setIsSpeaking(true);
        };
        utterance.onend = () => {
          if (seq === speakSeqRef.current) setIsSpeaking(false);
        };
        utterance.onerror = () => {
          if (seq === speakSeqRef.current) setIsSpeaking(false);
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setIsSpeaking(false);
      }
    },
    [language, stopSpeaking],
  );

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startBrowserSpeechFallback = useCallback(
    (onTranscript: (text: string) => void) => {
      if (typeof window === "undefined") return false;
      const win = window as WindowWithSpeech;
      const SpeechCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
      if (!SpeechCtor) {
        setVoiceNotice(
          "Mic speech recognition unavailable in this browser. Type your question or tap a quick sample below.",
        );
        setIsListening(false);
        return false;
      }

      const rec = new SpeechCtor();
      rec.lang = language === "te" ? "te-IN" : "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results[0]?.[0]?.transcript?.trim();
        if (transcript) {
          onTranscript(transcript);
        }
        setIsListening(false);
      };
      rec.onerror = () => {
        setVoiceNotice("Could not capture speech. Try typing or tapping a sample question.");
        setIsListening(false);
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      return true;
    },
    [language],
  );

  const toggleListening = useCallback(
    async (onTranscript: (text: string) => void) => {
      setVoiceNotice(null);
      if (isListening) {
        stopListening();
        return;
      }

      stopSpeaking();
      playVhfChime();

      if (
        !sarvamConfigured ||
        typeof navigator === "undefined" ||
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      ) {
        setIsListening(true);
        startBrowserSpeechFallback(onTranscript);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;
        audioChunksRef.current = [];
        setIsListening(true);

        recorder.ondataavailable = (ev) => {
          if (ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = async () => {
          const blob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          if (streamRef.current) {
            for (const track of streamRef.current.getTracks()) {
              track.stop();
            }
            streamRef.current = null;
          }

          if (blob.size < 100) {
            setIsListening(false);
            return;
          }

          try {
            const fd = new FormData();
            fd.append("audio", blob, "voice.webm");
            fd.append("language", language);

            const res = await fetch("/api/voice/stt", {
              method: "POST",
              body: fd,
            });
            const data = (await res.json()) as {
              fallback?: boolean;
              transcript?: string | null;
            };

            if (!data.fallback && data.transcript) {
              onTranscript(data.transcript);
              setIsListening(false);
              return;
            }
          } catch {
            // Fall through to browser speech fallback
          }

          setVoiceNotice(
            "Server STT key not active — using browser speech or typed/sample input.",
          );
          setIsListening(false);
        };

        recorder.start();
      } catch {
        setIsListening(true);
        startBrowserSpeechFallback(onTranscript);
      }
    },
    [
      isListening,
      language,
      playVhfChime,
      sarvamConfigured,
      startBrowserSpeechFallback,
      stopListening,
      stopSpeaking,
    ],
  );

  const resetTimer = useCallback(() => {
    setCallSeconds(0);
    setVoiceNotice(null);
    stopListening();
    stopSpeaking();
  }, [stopListening, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    vhfChimeEnabled,
    setVhfChimeEnabled,
    voiceNotice,
    callSeconds,
    toggleListening,
    speakText,
    stopSpeaking,
    resetTimer,
  };
}
