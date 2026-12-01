import React from 'react';
import { ArrowLeftRight, Globe } from 'lucide-react';
import { LANGUAGES, LOCALES } from '../data/locales';
import { LanguageCode } from '../types';
import { MotherCareOrb } from './MotherCareOrb';

interface TopHeaderBarProps {
  title: string;
  subtitle: string;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSwitchDuty: () => void;
  userSlot?: React.ReactNode;
}

export const TopHeaderBar: React.FC<TopHeaderBarProps> = ({
  title,
  subtitle,
  language,
  onChangeLanguage,
  onSwitchDuty,
  userSlot,
}) => {
  const t = LOCALES[language];

  return (
    <header className="top-bar-row">
      <div className="compact-header-pill">
        <MotherCareOrb
          state="idle"
          className=""
        >
          <span
            style={{
              width: 30,
              height: 30,
              display: 'block',
            }}
          />
        </MotherCareOrb>
        <div className="header-title-group">
          <span className="header-brand">{title}</span>
          <span className="header-user">{subtitle}</span>
        </div>
      </div>

      <div className="top-controls">
        <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
          <Globe
            size={13}
            style={{
              position: 'absolute',
              left: 9,
              color: 'var(--brand-crimson)',
              pointerEvents: 'none',
            }}
          />
          <select
            aria-label="Select language"
            className="pill-select"
            style={{ paddingLeft: 25 }}
            value={language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.nativeLabel}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          className="pill-icon-btn"
          onClick={onSwitchDuty}
          title={t.switchDuty}
        >
          <ArrowLeftRight size={13} />
          <span>{t.switchDuty}</span>
        </button>

        {userSlot}
      </div>
    </header>
  );
};
