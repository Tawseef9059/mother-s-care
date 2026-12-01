import React from 'react';
import orbTexture from '../assets/voice-orb-texture.jpg';

export type OrbVoiceState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'processing'
  | 'responding';

interface MotherCareOrbProps {
  className?: string;
  state?: OrbVoiceState;
  variant?: 'voice' | 'radial';
  /** Normalized audio amplitude (0..1) from Web Audio API AnalyserNode */
  voiceLevel?: number;
  children?: React.ReactNode;
}

function normalizeOrbState(
  state: OrbVoiceState
): 'idle' | 'listening' | 'thinking' | 'speaking' {
  if (state === 'processing') return 'thinking';
  if (state === 'responding') return 'speaking';
  return state;
}

export const MotherCareOrb: React.FC<MotherCareOrbProps> = ({
  className = '',
  state = 'idle',
  variant = 'voice',
  voiceLevel = 0,
  children,
}) => {
  const normalizedState = normalizeOrbState(state);

  if (variant === 'radial') {
    const radialAnimClass =
      normalizedState === 'listening'
        ? 'orb-listening'
        : normalizedState === 'thinking'
          ? 'orb-processing'
          : 'orb-breathe';

    return (
      <div className={`radial-orb-stage ${className}`}>
        <div className="radial-orb-ambient" aria-hidden="true" />
        <div className={`radial-orb-core ${radialAnimClass}`}>
          <span className="radial-orb-aura" aria-hidden="true" />
          <span className="radial-orb-ribbon radial-orb-ribbon-a" aria-hidden="true" />
          <span className="radial-orb-ribbon radial-orb-ribbon-b" aria-hidden="true" />
          <span className="radial-orb-highlight" aria-hidden="true" />
          {children}
        </div>
      </div>
    );
  }

  const clampedLevel = Math.min(1, Math.max(0, voiceLevel));

  return (
    <div
      className={`voice-orb-root voice-orb--${normalizedState} ${className}`}
      style={{ '--voice-level': clampedLevel.toFixed(3) } as React.CSSProperties}
    >
      {/* Multi-layered fiery radial aura behind the orb */}
      <span className="voice-orb-aura voice-orb-aura-crimson" aria-hidden="true" />
      <span className="voice-orb-aura voice-orb-aura-orange" aria-hidden="true" />
      <span className="voice-orb-aura voice-orb-aura-core" aria-hidden="true" />

      {/* Organic CSS ripple rings */}
      <span className="voice-orb-ring voice-orb-ring-1" aria-hidden="true" />
      <span className="voice-orb-ring voice-orb-ring-2" aria-hidden="true" />

      {/* Core sphere with screen-blended & radially masked texture */}
      <div className="voice-orb-sphere">
        <span className="voice-orb-swirl" aria-hidden="true" />
        <img
          src={orbTexture}
          alt=""
          className="voice-orb-texture"
          aria-hidden="true"
        />
        {children}
      </div>
    </div>
  );
};
