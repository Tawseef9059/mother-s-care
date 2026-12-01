import React, { useState } from 'react';
import { CalendarHeart, ChevronRight, FilePlus2, FileText, Mic, Volume2 } from 'lucide-react';
import { LOCALES } from '../data/locales';
import { speakText } from '../services/speechService';
import { LanguageCode, MedicalDocument, MotherProfile } from '../types';
import { AppointmentsModal } from './AppointmentsModal';
import { HealthRecordsModal } from './HealthRecordsModal';
import { MotherCareOrb } from './MotherCareOrb';
import { TopHeaderBar } from './TopHeaderBar';

interface MotherHomeScreenProps {
  mother: MotherProfile;
  language: LanguageCode;
  ashaRequested?: boolean;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSwitchDuty: () => void;
  onOpenVoice: () => void;
  onAddDocument: (doc: Omit<MedicalDocument, 'id'>) => void;
  onToggleAppointment: (appointmentId: string) => void;
  userSlot?: React.ReactNode;
}

export const MotherHomeScreen: React.FC<MotherHomeScreenProps> = ({
  mother,
  language,
  ashaRequested = false,
  onChangeLanguage,
  onSwitchDuty,
  onOpenVoice,
  onAddDocument,
  onToggleAppointment,
  userSlot,
}) => {
  const t = LOCALES[language];
  const [showRecordsModal, setShowRecordsModal] = useState(false);
  const [recordsInitialTab, setRecordsInitialTab] = useState<'reports' | 'records'>('reports');
  const [showAppointmentsModal, setShowAppointmentsModal] = useState(false);

  const nextAppointment =
    mother.appointments.find((a) => !a.completed) ?? mother.appointments[0];
  const careReminder =
    mother.appointments.find((a) => a.kind === 'reminder' || a.kind === 'care');

  const openRecords = (tab: 'reports' | 'records') => {
    setRecordsInitialTab(tab);
    setShowRecordsModal(true);
  };

  return (
    <main className="mother-screen" aria-label="Mother Home Screen">
      {/* 1. Compact Rounded Header */}
      <TopHeaderBar
        title={t.brandName}
        subtitle={`${mother.name.split(' ')[0]} • ${t.weekLabel} ${mother.pregnancyWeek}`}
        language={language}
        onChangeLanguage={onChangeLanguage}
        onSwitchDuty={onSwitchDuty}
        userSlot={userSlot}
      />

      {/* 2. Large Vertically Oriented Rounded Healthcare Card (Wireframe 2) */}
      <section className="healthcare-vertical-card" aria-label={t.healthcareCardTitle}>
        <div className="card-kicker-row">
          <div>
            <h2 className="card-title-lg">{t.healthcareCardTitle}</h2>
            <p className="card-sub">{t.healthcareCardSubtitle}</p>
          </div>
          <button
            type="button"
            className="audio-pill-btn"
            onClick={() =>
              speakText(
                `${mother.name}, ${t.weekLabel} ${mother.pregnancyWeek}. Hemoglobin ${mother.hemoglobin}, Blood Pressure ${mother.bloodPressure}.`,
                language
              )
            }
          >
            <Volume2 size={14} />
            <span>{t.listenSummary}</span>
          </button>
        </div>

        <div className="vitals-mini-grid">
          <div className="vital-chip">
            <span className="vital-label">Hb</span>
            <span className="vital-value">{mother.hemoglobin}</span>
          </div>
          <div className="vital-chip">
            <span className="vital-label">BP</span>
            <span className="vital-value">{mother.bloodPressure}</span>
          </div>
          <div className="vital-chip">
            <span className="vital-label">{t.weekLabel}</span>
            <span className="vital-value">{mother.pregnancyWeek} / 40</span>
          </div>
        </div>

        <div className="doc-preview-list">
          {mother.documents.slice(0, 2).map((doc) => (
            <button
              key={doc.id}
              type="button"
              className="doc-preview-item"
              onClick={() => openRecords('reports')}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                <FileText size={16} color="var(--brand-crimson)" style={{ flexShrink: 0 }} />
                <div style={{ minWidth: 0 }}>
                  <div className="doc-preview-name">{doc.title}</div>
                  <div className="doc-preview-meta">
                    {doc.date} {doc.highlight ? `• ${doc.highlight}` : ''}
                  </div>
                </div>
              </div>
              <ChevronRight size={15} color="var(--text-muted)" style={{ flexShrink: 0 }} />
            </button>
          ))}
        </div>

        <div className="card-action-row">
          <button
            type="button"
            className="soft-pill-btn"
            onClick={() => openRecords('records')}
          >
            <span>{t.recordsTab}</span>
          </button>
          <button
            type="button"
            className="soft-pill-btn"
            onClick={() => openRecords('reports')}
          >
            <FilePlus2 size={15} />
            <span>{t.uploadDoc}</span>
          </button>
        </div>
      </section>

      {/* 3. Wide Horizontal Rounded Appointments & Care Section (Wireframe 2) */}
      <button
        type="button"
        className="appointments-horizontal-card"
        onClick={() => setShowAppointmentsModal(true)}
      >
        <div className="card-kicker-row" style={{ width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarHeart size={19} color="var(--brand-crimson)" />
            <span className="card-title-lg" style={{ fontSize: '1rem' }}>
              {t.appointmentsTitle}
            </span>
          </div>
          {nextAppointment && (
            <span className="apt-date-badge">{nextAppointment.dateLabel}</span>
          )}
        </div>

        {nextAppointment && (
          <div className="apt-highlight-pill" style={{ width: '100%' }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {nextAppointment.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                {nextAppointment.timeLabel} • {nextAppointment.location}
              </div>
            </div>
            <ChevronRight size={17} color="var(--brand-crimson)" style={{ flexShrink: 0 }} />
          </div>
        )}

        {careReminder && (
          <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', paddingLeft: 2 }}>
            Reminder: <strong>{careReminder.title}</strong> ({careReminder.timeLabel})
          </div>
        )}
      </button>

      {/* 4 & 5. Subtle Horizontal Divider + Centered Circular Mic Button */}
      <div className="voice-dock">
        <button
          type="button"
          className="mic-orb-button"
          onClick={onOpenVoice}
          aria-label={t.tapToSpeak}
        >
          <MotherCareOrb state="idle" className="entry-orb-mini">
            <span
              style={{
                width: 82,
                height: 82,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                zIndex: 2,
              }}
            >
              <Mic size={31} color="#FFFDFB" strokeWidth={2.2} />
            </span>
          </MotherCareOrb>
        </button>
        <p className="mic-caption">
          {ashaRequested ? t.ashaHelpRequested : t.tapToSpeak}
        </p>
      </div>

      {showRecordsModal && (
        <HealthRecordsModal
          mother={mother}
          language={language}
          initialTab={recordsInitialTab}
          onAddDocument={onAddDocument}
          onClose={() => setShowRecordsModal(false)}
        />
      )}

      {showAppointmentsModal && (
        <AppointmentsModal
          appointments={mother.appointments}
          language={language}
          onToggleAppointment={onToggleAppointment}
          onClose={() => setShowAppointmentsModal(false)}
        />
      )}
    </main>
  );
};
