import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  HeartHandshake,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { LOCALES } from '../data/locales';
import { generateMotherCareResponse } from '../services/aiAssistantService';
import { AudioMeterHandle, startMicAudioMeter } from '../services/audioLevelService';
import {
  isSpeechRecognitionSupported,
  RecognitionController,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
} from '../services/speechService';
import { LanguageCode, MotherProfile, VoicePhase } from '../types';
import { MotherCareOrb, OrbVoiceState } from './MotherCareOrb';

interface VoiceAssistantModalProps {
  mother: MotherProfile;
  language: LanguageCode;
  onRequestAshaHelp: (
    message: string,
    urgency: 'routine' | 'priority' | 'urgent'
  ) => void;
  onClose: () => void;
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  mother,
  language,
  onRequestAshaHelp,
  onClose,
}) => {
  const t = LOCALES[language];
  const [phase, setPhase] = useState<VoicePhase>('greeting');
  const [recognizedText, setRecognizedText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyUrgency, setReplyUrgency] = useState<'routine' | 'priority' | 'urgent'>('routine');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [previewState, setPreviewState] = useState<
    'auto' | 'idle' | 'listening' | 'thinking' | 'speaking'
  >('auto');
  const [micNote, setMicNote] = useState('');
  const [ashaNotified, setAshaNotified] = useState(false);

  const recognitionRef = useRef<RecognitionController | null>(null);
  const micMeterRef = useRef<AudioMeterHandle | null>(null);
  const mountedRef = useRef(true);

  const stopMicMeter = () => {
    micMeterRef.current?.stop();
    micMeterRef.current = null;
  };

  const beginListening = () => {
    stopSpeaking();
    stopMicMeter();
    recognitionRef.current?.stop();
    setMicNote('');
    setRecognizedText('');
    setPhase('listening');

    void startMicAudioMeter((lvl) => {
      if (mountedRef.current) setVoiceLevel(lvl);
    }).then((handle) => {
      if (!mountedRef.current) {
        handle?.stop();
        return;
      }
      micMeterRef.current = handle;
    });

    if (!isSpeechRecognitionSupported()) {
      setMicNote('Voice typing is unavailable in this browser — tap a question below or type.');
      setPhase('confirming');
      return;
    }

    const controller = startSpeechRecognition(language, {
      onInterim: (interim) => {
        if (!mountedRef.current) return;
        setRecognizedText(interim);
      },
      onFinal: (finalText) => {
        if (!mountedRef.current) return;
        stopMicMeter();
        setRecognizedText(finalText);
        setPhase('confirming');
      },
      onError: (reason) => {
        if (!mountedRef.current) return;
        stopMicMeter();
        if (reason === 'not-allowed' || reason === 'service-not-allowed') {
          setMicNote('Microphone permission was denied. You can still type or tap a question.');
        } else {
          setMicNote('Could not hear clearly. You can type or tap a common question below.');
        }
        setPhase('confirming');
      },
      onEnd: () => {
        if (!mountedRef.current) return;
        stopMicMeter();
        setPhase((current) => (current === 'listening' ? 'confirming' : current));
      },
    });

    recognitionRef.current = controller;
  };

  useEffect(() => {
    mountedRef.current = true;
    setPhase('greeting');
    setIsAudioPlaying(false);

    let fallbackTimer: number | undefined;
    speakText(t.voiceGreeting, language, {
      onStart: () => {
        if (!mountedRef.current) return;
        setIsAudioPlaying(true);
        if (fallbackTimer) {
          window.clearTimeout(fallbackTimer);
          fallbackTimer = undefined;
        }
      },
      onLevel: (lvl) => {
        if (mountedRef.current) setVoiceLevel(lvl);
      },
      onEnd: () => {
        if (!mountedRef.current) return;
        setIsAudioPlaying(false);
        setVoiceLevel(0);
        beginListening();
      },
    });

    // Guard in case audio autoplay is blocked or offline
    fallbackTimer = window.setTimeout(() => {
      if (!mountedRef.current) return;
      setPhase((current) => {
        if (current === 'greeting') {
          setIsAudioPlaying(false);
          beginListening();
        }
        return current;
      });
    }, 5500);

    return () => {
      mountedRef.current = false;
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      stopMicMeter();
      recognitionRef.current?.stop();
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const submitQuery = async (queryText: string) => {
    const clean = queryText.trim();
    if (!clean) return;
    stopSpeaking();
    stopMicMeter();
    recognitionRef.current?.stop();
    setRecognizedText(clean);
    setPhase('processing');

    const response = await generateMotherCareResponse(clean, language, mother);
    if (!mountedRef.current) return;

    setReplyText(response.text);
    setReplyUrgency(response.urgency);
    setPhase('responding');
    setIsAudioPlaying(true);

    speakText(response.text, language, {
      onStart: () => {
        if (mountedRef.current) setIsAudioPlaying(true);
      },
      onLevel: (lvl) => {
        if (mountedRef.current) setVoiceLevel(lvl);
      },
      onEnd: () => {
        if (mountedRef.current) {
          setIsAudioPlaying(false);
          setVoiceLevel(0);
        }
      },
    });
  };

  const handleClose = () => {
    stopMicMeter();
    recognitionRef.current?.stop();
    stopSpeaking();
    onClose();
  };

  const handleRequestAsha = () => {
    const summary =
      recognizedText.trim() ||
      `Mother (${mother.name}, Week ${mother.pregnancyWeek}) requested ASHA assistance.`;
    onRequestAshaHelp(summary, replyUrgency === 'urgent' ? 'urgent' : 'priority');
    setAshaNotified(true);
    speakText(t.ashaHelpRequested, language, {
      onLevel: (lvl) => {
        if (mountedRef.current) setVoiceLevel(lvl);
      },
    });
  };

  const liveOrbState: OrbVoiceState = isAudioPlaying
    ? 'speaking'
    : phase === 'listening'
      ? 'listening'
      : phase === 'processing'
        ? 'thinking'
        : 'idle';

  const effectiveOrbState: OrbVoiceState =
    previewState === 'auto' ? liveOrbState : previewState;

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label={t.voiceReplyLabel}>
      <div className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h2 className="card-title-lg">{t.voiceReplyLabel}</h2>
            <p className="card-sub">
              {mother.name} • {t.weekLabel} {mother.pregnancyWeek}
            </p>
          </div>
          <button
            type="button"
            className="pill-icon-btn"
            onClick={handleClose}
            aria-label={t.close}
          >
            <X size={16} />
          </button>
        </div>

        <div className="sheet-body" style={{ alignItems: 'center', textAlign: 'center' }}>
          {/* Deep black stage for the fiery screen-blended Voice Orb */}
          <div className="voice-orb-stage">
            <MotherCareOrb state={effectiveOrbState} voiceLevel={voiceLevel}>
              <div
                style={{
                  width: 116,
                  height: 116,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                <Mic size={34} color="#FFFDFB" />
              </div>
            </MotherCareOrb>
          </div>

          {/* State Preview Toggles */}
          <div className="orb-preview-controls" role="group" aria-label="Voice orb state preview">
            {(['idle', 'listening', 'thinking', 'speaking'] as const).map((st) => {
              const active = effectiveOrbState === st;
              return (
                <button
                  key={st}
                  type="button"
                  className={`orb-state-pill ${active ? 'active' : ''}`}
                  onClick={() =>
                    setPreviewState((cur) => (cur === st ? 'auto' : st))
                  }
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </button>
              );
            })}
          </div>

          {phase === 'greeting' && (
            <div className="asha-card" style={{ width: '100%' }}>
              <p style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: 'var(--brand-crimson)' }}>
                {t.voiceGreeting}
              </p>
              <button
                type="button"
                className="secondary-btn"
                onClick={beginListening}
              >
                <Mic size={15} />
                <span>Speak Now</span>
              </button>
            </div>
          )}

          {phase === 'listening' && (
            <div className="asha-card" style={{ width: '100%' }}>
              <p style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: 'var(--brand-crimson)' }}>
                {t.voiceListening}
              </p>
              {recognizedText && (
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  “{recognizedText}”
                </p>
              )}
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  recognitionRef.current?.stop();
                  setPhase('confirming');
                }}
              >
                <Square size={14} />
                <span>Stop & Review</span>
              </button>
            </div>
          )}

          {phase === 'confirming' && (
            <div className="asha-card" style={{ width: '100%', textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                {t.voiceConfirmPrompt}
              </div>

              {micNote && (
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{micNote}</div>
              )}

              <textarea
                className="input-field"
                rows={2}
                placeholder={t.voiceEditPlaceholder}
                value={recognizedText}
                onChange={(e) => setRecognizedText(e.target.value)}
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button type="button" className="secondary-btn" onClick={beginListening}>
                  <RotateCcw size={15} />
                  <span>{t.speakAgain}</span>
                </button>
                <button
                  type="button"
                  className="primary-btn"
                  disabled={!recognizedText.trim()}
                  style={{ opacity: recognizedText.trim() ? 1 : 0.5 }}
                  onClick={() => submitQuery(recognizedText)}
                >
                  <Check size={16} />
                  <span>{t.confirmSend}</span>
                </button>
              </div>

              <div style={{ paddingTop: 6 }}>
                <div
                  style={{
                    fontSize: '0.77rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    marginBottom: 8,
                  }}
                >
                  {t.samplePromptsLabel}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {t.samplePrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="doc-preview-item"
                      onClick={() => setRecognizedText(prompt)}
                    >
                      <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {phase === 'processing' && (
            <div className="asha-card" style={{ width: '100%' }}>
              <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 700, color: 'var(--brand-crimson)' }}>
                {t.voiceProcessing}
              </p>
              {recognizedText && (
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                  “{recognizedText}”
                </p>
              )}
            </div>
          )}

          {phase === 'responding' && (
            <div className="asha-card" style={{ width: '100%', textAlign: 'left' }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                “{recognizedText}”
              </div>
              <p style={{ margin: 0, fontSize: '0.96rem', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                {replyText}
              </p>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {isAudioPlaying ? (
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ flex: 1 }}
                    onClick={() => {
                      stopSpeaking();
                      setIsAudioPlaying(false);
                    }}
                  >
                    <Square size={14} />
                    <span>{t.stopSpeaking}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="secondary-btn"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setIsAudioPlaying(true);
                      speakText(replyText, language, {
                        onEnd: () => setIsAudioPlaying(false),
                      });
                    }}
                  >
                    <Volume2 size={15} />
                    <span>{t.readAloud}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="secondary-btn"
                  style={{ flex: 1 }}
                  onClick={beginListening}
                >
                  <Mic size={15} />
                  <span>{t.speakAgain}</span>
                </button>
              </div>
            </div>
          )}

          {/* Always-accessible ASHA Worker Assistance action */}
          <div style={{ width: '100%', paddingTop: 2 }}>
            {ashaNotified ? (
              <div
                className="asha-card"
                style={{
                  background: 'var(--success-bg)',
                  borderColor: '#b7dfc4',
                  color: 'var(--success-text)',
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  textAlign: 'center',
                }}
              >
                {t.ashaHelpRequested}
              </div>
            ) : (
              <button
                type="button"
                className="primary-btn"
                style={{ width: '100%' }}
                onClick={handleRequestAsha}
              >
                <HeartHandshake size={18} />
                <span>{t.requestAshaHelp}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
