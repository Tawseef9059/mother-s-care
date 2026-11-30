import React from 'react';
import orbAsset from '../assets/voice-orb.png';

interface MotherCareOrbProps {
  className?: string;
  state?: 'idle' | 'listening' | 'processing' | 'responding';
  variant?: 'voice' | 'radial';
  children?: React.ReactNode;
}

export const MotherCareOrb: React.FC<MotherCareOrbProps> = ({
  className = '',
  state = 'idle',
  variant = 'voice',
  children,
}) => {
  const animClass =
    state === 'listening'
      ? 'orb-listening'
      : state === 'processing'
        ? 'orb-processing'
        : 'orb-breathe';

  if (variant === 'radial') {
    return (
      <div className={`radial-orb-stage ${className}`}>
        <div className="radial-orb-ambient" aria-hidden="true" />
        <div className={`radial-orb-core ${animClass}`}>
          <span className="radial-orb-aura" aria-hidden="true" />
          <span className="radial-orb-ribbon radial-orb-ribbon-a" aria-hidden="true" />
          <span className="radial-orb-ribbon radial-orb-ribbon-b" aria-hidden="true" />
          <span className="radial-orb-highlight" aria-hidden="true" />
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={`orb-shell ${animClass} ${className}`}>
      <img src={orbAsset} alt="" className="orb-image" aria-hidden="true" />
      {children}
    </div>
  );
};
