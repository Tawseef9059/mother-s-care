import React from 'react';

/**
 * Pure CSS GPU-accelerated atmospheric glow backdrop (#050404 base,
 * elliptical crimson halo, 50%/66% amber core, and bottom horizon mask).
 */
export const HeroGlowBackground: React.FC = () => {
  return (
    <div className="hero-glow-backdrop" aria-hidden="true">
      <div className="hero-glow-layer-wrap">
        <div className="hero-glow-halo" />
        <div className="hero-glow-amber-core" />
      </div>
      <div className="hero-glow-horizon-mask" />
    </div>
  );
};
