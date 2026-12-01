import React, { useState } from 'react';
import { SignIn, SignUp } from '@clerk/react';
import { ArrowLeft } from 'lucide-react';
import { LOCALES } from '../data/locales';
import { DutyRole, LanguageCode } from '../types';
import { HeroGlowBackground } from './HeroGlowBackground';

interface AuthGateScreenProps {
  duty: Exclude<DutyRole, 'entry'>;
  language: LanguageCode;
  clerkEnabled: boolean;
  onBack: () => void;
}

export const AuthGateScreen: React.FC<AuthGateScreenProps> = ({
  duty,
  language,
  clerkEnabled,
  onBack,
}) => {
  const t = LOCALES[language];
  const [mode, setMode] = useState<'sign-in' | 'sign-up'>('sign-in');
  const dutyLabel = duty === 'mother' ? t.motherRole : t.ashaRole;

  return (
    <main
      className="entry-screen entry-screen-hero"
      style={{
        justifyContent: 'flex-start',
        gap: 16,
        overflowY: 'auto',
      }}
      aria-label="Sign in to MotherCare Voice"
    >
      <HeroGlowBackground />
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
        }}
      >
        <button
          type="button"
          className="pill-icon-btn"
          onClick={onBack}
          style={{ background: 'rgba(255, 255, 255, 0.92)' }}
        >
          <ArrowLeft size={14} />
          <span>{t.switchDuty}</span>
        </button>

        <span
          className="badge"
          style={{
            background: 'rgba(255, 255, 255, 0.92)',
            color: 'var(--brand-crimson)',
            padding: '6px 12px',
          }}
        >
          {dutyLabel}
        </span>
      </div>

      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          marginTop: 4,
        }}
      >
        {clerkEnabled ? (
          <>
            {mode === 'sign-in' ? (
              <SignIn routing="hash" />
            ) : (
              <SignUp routing="hash" />
            )}
            <button
              type="button"
              className="pill-icon-btn"
              style={{ background: 'rgba(255, 255, 255, 0.92)' }}
              onClick={() => setMode((m) => (m === 'sign-in' ? 'sign-up' : 'sign-in'))}
            >
              {mode === 'sign-in'
                ? 'New here? Create an account'
                : 'Already have an account? Sign in'}
            </button>
          </>
        ) : (
          <div className="asha-card" style={{ width: '100%', textAlign: 'center' }}>
            <strong style={{ color: 'var(--brand-crimson)' }}>
              Clerk Key Needed
            </strong>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Run <code>npx -y clerk@latest auth login</code> in your terminal or add{' '}
              <code>VITE_CLERK_PUBLISHABLE_KEY</code> to <code>.env</code> to enable sign-in.
            </p>
          </div>
        )}
      </div>
    </main>
  );
};
