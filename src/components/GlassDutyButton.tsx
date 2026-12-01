/*
From Uiverse.io by shokat_2650 - https://uiverse.io/shokat_2650/massive-snail-29
MIT License, Copyright (c) shokat_2650 (Shokat Javed)
*/
import React from 'react';

interface GlassDutyButtonProps {
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
  accent?: 'crimson' | 'neutral';
}

export const GlassDutyButton: React.FC<GlassDutyButtonProps> = ({
  onClick,
  icon,
  children,
  accent = 'neutral',
}) => {
  return (
    <div className={`uiverse-glass-btn-wrap uiverse-glass-btn-wrap--${accent}`}>
      <button type="button" className="uiverse-glass-btn" onClick={onClick}>
        <span className="uiverse-glass-btn-label">
          {icon}
          <span>{children}</span>
        </span>
      </button>
      <div className="uiverse-glass-btn-shadow" aria-hidden="true" />
    </div>
  );
};
