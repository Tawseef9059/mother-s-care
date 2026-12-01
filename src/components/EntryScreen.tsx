import React from 'react';
import { HeartHandshake, UserRound } from 'lucide-react';
import { LOCALES } from '../data/locales';
import { DutyRole, LanguageCode } from '../types';
import { GlassDutyButton } from './GlassDutyButton';
import { HeroGlowBackground } from './HeroGlowBackground';
import { MotherCareOrb } from './MotherCareOrb';

interface EntryScreenProps {
  language: LanguageCode;
  onSelectDuty: (role: Exclude<DutyRole, 'entry'>) => void;
}

export const EntryScreen: React.FC<EntryScreenProps> = ({ language, onSelectDuty }) => {
  const t = LOCALES[language];

  return (
    <main
      className="entry-screen entry-screen-hero"
      aria-label="MotherCare Voice Entry"
    >
      <HeroGlowBackground />
      <div className="entry-orb-wrap">
        <MotherCareOrb className="entry-orb" state="idle" variant="radial">
          <h1 className="entry-orb-title">{t.brandName}</h1>
        </MotherCareOrb>
      </div>

      <section className="entry-duty-section" aria-labelledby="duty-heading">
        <p id="duty-heading" className="entry-duty-label">
          {t.chooseDuty}
        </p>

        <div className="entry-duty-buttons">
          <GlassDutyButton
            accent="crimson"
            icon={<UserRound size={18} strokeWidth={2.3} />}
            onClick={() => onSelectDuty('mother')}
          >
            {t.motherRole}
          </GlassDutyButton>

          <GlassDutyButton
            accent="neutral"
            icon={<HeartHandshake size={18} strokeWidth={2.3} />}
            onClick={() => onSelectDuty('asha')}
          >
            {t.ashaRole}
          </GlassDutyButton>
        </div>
      </section>
    </main>
  );
};
