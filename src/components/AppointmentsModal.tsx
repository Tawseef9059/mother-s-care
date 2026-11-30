import React from 'react';
import { CalendarCheck2, CheckCircle2, Circle, Volume2, X } from 'lucide-react';
import { LOCALES } from '../data/locales';
import { speakText, stopSpeaking } from '../services/speechService';
import { AppointmentItem, LanguageCode } from '../types';

interface AppointmentsModalProps {
  appointments: AppointmentItem[];
  language: LanguageCode;
  onToggleAppointment: (id: string) => void;
  onClose: () => void;
}

export const AppointmentsModal: React.FC<AppointmentsModalProps> = ({
  appointments,
  language,
  onToggleAppointment,
  onClose,
}) => {
  const t = LOCALES[language];

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label={t.appointmentsTitle}>
      <div className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h2 className="card-title-lg">{t.appointmentsTitle}</h2>
            <p className="card-sub">{t.appointmentsSubtitle}</p>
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

        <div className="sheet-body">
          {appointments.map((apt) => (
            <div
              key={apt.id}
              className="asha-card"
              style={{
                opacity: apt.completed ? 0.78 : 1,
                background: apt.completed ? 'var(--surface-soft)' : 'var(--surface)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <button
                    type="button"
                    onClick={() => onToggleAppointment(apt.id)}
                    aria-label={`Mark ${apt.title} completed`}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 2,
                      color: apt.completed ? 'var(--success-text)' : 'var(--brand-crimson)',
                    }}
                  >
                    {apt.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        textDecoration: apt.completed ? 'line-through' : 'none',
                      }}
                    >
                      {apt.title}
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                      <CalendarCheck2 size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                      {apt.dateLabel} • {apt.timeLabel}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{apt.location}</div>
                  </div>
                </div>

                <button
                  type="button"
                  className="audio-pill-btn"
                  onClick={() =>
                    speakText(`${apt.title}, ${apt.dateLabel} at ${apt.timeLabel}. ${apt.notes}`, language)
                  }
                >
                  <Volume2 size={13} />
                  <span>{t.listenSummary}</span>
                </button>
              </div>
              <p style={{ margin: 0, paddingLeft: 34, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {apt.notes}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
