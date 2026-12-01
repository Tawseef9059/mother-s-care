import React from 'react';
import { HeartHandshake, UserRound } from 'lucide-react';
import entryBg from '../assets/entry-bg.jpg';
import { LOCALES } from '../data/locales';
import { DutyRole, LanguageCode } from '../types';
import { MotherCareOrb } from './MotherCareOrb';

interface EntryScreenProps {
  language: LanguageCode;
  onSelectDuty: (role: Exclude<DutyRole, 'entry'>) => void;
}

export const EntryScreen: React.FC<EntryScreenProps> = ({ language, onSelectDuty }) => {
  const t = LOCALES[language];

  return (
    <main
      className="entry-screen entry-screen-bg"
      style={{ backgroundImage: `url(${entryBg})` }}
      aria-label="MotherCare Voice Entry"
    >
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
          <button
            type="button"
            className="duty-btn duty-btn-mother"
            onClick={() => onSelectDuty('mother')}
          >
            <UserRound size={19} strokeWidth={2.3} />
            <span>{t.motherRole}</span>
          </button>

          <button
            type="button"
            className="duty-btn duty-btn-asha"
            onClick={() => onSelectDuty('asha')}
          >
            <HeartHandshake size={19} strokeWidth={2.3} />
            <span>{t.ashaRole}</span>
          </button>
        </div>
      </section>
    </main>
  );
};
