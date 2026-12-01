import React, { useState } from 'react';
import {
  BellRing,
  CalendarCheck,
  CheckCircle2,
  ClipboardPlus,
  Home,
  Lock,
  Phone,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { LOCALES } from '../data/locales';
import {
  AssistanceRequest,
  FollowUpRecord,
  HomeVisit,
  LanguageCode,
  MotherProfile,
} from '../types';
import { TopHeaderBar } from './TopHeaderBar';

interface AshaDashboardScreenProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSwitchDuty: () => void;
  mothers: MotherProfile[];
  requests: AssistanceRequest[];
  visits: HomeVisit[];
  followUps: FollowUpRecord[];
  onUpdateRequestStatus: (id: string, status: AssistanceRequest['status']) => void;
  onToggleVisitStatus: (id: string) => void;
  onAddHomeVisit: (visit: Omit<HomeVisit, 'id'>) => void;
  onGrantConsent: (motherId: string) => void;
  onAddFollowUp: (record: Omit<FollowUpRecord, 'id'>) => void;
  userSlot?: React.ReactNode;
}

type AshaTab = 'requests' | 'mothers' | 'visits' | 'followups';

const DEMO_ASHA_PIN = '1234';

export const AshaDashboardScreen: React.FC<AshaDashboardScreenProps> = ({
  language,
  onChangeLanguage,
  onSwitchDuty,
  mothers,
  requests,
  visits,
  followUps,
  onUpdateRequestStatus,
  onToggleVisitStatus,
  onAddHomeVisit,
  onGrantConsent,
  onAddFollowUp,
  userSlot,
}) => {
  const t = LOCALES[language];
  const [activeTab, setActiveTab] = useState<AshaTab>('requests');
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [selectedMotherId, setSelectedMotherId] = useState<string | null>(null);
  const [pendingAuthMotherId, setPendingAuthMotherId] = useState<string | null>(null);

  // Follow-up entry form state
  const [showFollowUpForm, setShowFollowUpForm] = useState(false);
  const [fuMotherId, setFuMotherId] = useState(mothers[0]?.id ?? '');
  const [fuBp, setFuBp] = useState('116/76 mmHg');
  const [fuHb, setFuHb] = useState('11.2 g/dL');
  const [fuWeight, setFuWeight] = useState('57.0 kg');
  const [fuIron, setFuIron] = useState('30');
  const [fuNotes, setFuNotes] = useState('');
  const [fuNextDate, setFuNextDate] = useState('12 Dec 2026');

  // Schedule home visit form state
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [visitMotherId, setVisitMotherId] = useState(mothers[0]?.id ?? '');
  const [visitDate, setVisitDate] = useState('Tomorrow');
  const [visitTime, setVisitTime] = useState('10:30 AM');
  const [visitPurpose, setVisitPurpose] = useState('');

  const selectedMother = mothers.find((m) => m.id === selectedMotherId) ?? null;
  const openRequestsCount = requests.filter((r) => r.status !== 'visited').length;

  const handleOpenMotherRecord = (mother: MotherProfile) => {
    if (isAuthorized && mother.consentGranted) {
      setSelectedMotherId(mother.id);
      return;
    }
    setPendingAuthMotherId(mother.id);
    setPinInput('');
    setPinError('');
  };

  const handleVerifyAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() !== DEMO_ASHA_PIN) {
      setPinError('Incorrect ASHA PIN. Use demo PIN 1234.');
      return;
    }
    setIsAuthorized(true);
    if (pendingAuthMotherId) {
      onGrantConsent(pendingAuthMotherId);
      setSelectedMotherId(pendingAuthMotherId);
      setPendingAuthMotherId(null);
    }
  };

  const handleCreateFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    const target = mothers.find((m) => m.id === fuMotherId);
    if (!target) return;

    onAddFollowUp({
      motherId: target.id,
      motherName: target.name,
      date: 'Today',
      bp: fuBp.trim() || target.bloodPressure,
      hemoglobin: fuHb.trim() || target.hemoglobin,
      weightKg: fuWeight.trim() || target.weightKg,
      ironTabletsGiven: Number(fuIron) || 0,
      notes: fuNotes.trim() || 'Routine maternal check-in completed.',
      nextFollowUpDate: fuNextDate.trim() || 'Next week',
    });

    setFuNotes('');
    setShowFollowUpForm(false);
  };

  const handleCreateVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = mothers.find((m) => m.id === visitMotherId);
    if (!target) return;

    onAddHomeVisit({
      motherId: target.id,
      motherName: target.name,
      village: target.village,
      scheduledDate: visitDate.trim() || 'Tomorrow',
      scheduledTime: visitTime.trim() || '10:30 AM',
      purpose: visitPurpose.trim() || 'Routine maternal health & nutrition check-in',
      status: 'upcoming',
    });

    setVisitPurpose('');
    setShowVisitForm(false);
  };

  return (
    <main className="asha-screen" aria-label="ASHA Worker Dashboard">
      <TopHeaderBar
        title={t.ashaHeaderTitle}
        subtitle={t.ashaHeaderSubtitle}
        language={language}
        onChangeLanguage={onChangeLanguage}
        onSwitchDuty={onSwitchDuty}
        userSlot={userSlot}
      />

      {/* Simple Summary Pill Strip */}
      <div className="vitals-mini-grid">
        <div className="vital-chip">
          <span className="vital-label">Open Help</span>
          <span className="vital-value">{openRequestsCount}</span>
        </div>
        <div className="vital-chip">
          <span className="vital-label">Mothers</span>
          <span className="vital-value">{mothers.length}</span>
        </div>
        <div className="vital-chip">
          <span className="vital-label">Home Visits</span>
          <span className="vital-value">
            {visits.filter((v) => v.status === 'upcoming').length} Due
          </span>
        </div>
      </div>

      {/* Mobile Tab Switcher */}
      <nav className="asha-tab-bar" aria-label="ASHA Sections">
        <button
          type="button"
          className={`asha-tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          <BellRing size={13} />
          <span>{t.ashaTabs.requests}</span>
        </button>
        <button
          type="button"
          className={`asha-tab-btn ${activeTab === 'mothers' ? 'active' : ''}`}
          onClick={() => setActiveTab('mothers')}
        >
          <Users size={13} />
          <span>{t.ashaTabs.mothers}</span>
        </button>
        <button
          type="button"
          className={`asha-tab-btn ${activeTab === 'visits' ? 'active' : ''}`}
          onClick={() => setActiveTab('visits')}
        >
          <Home size={13} />
          <span>{t.ashaTabs.visits}</span>
        </button>
        <button
          type="button"
          className={`asha-tab-btn ${activeTab === 'followups' ? 'active' : ''}`}
          onClick={() => setActiveTab('followups')}
        >
          <CalendarCheck size={13} />
          <span>{t.ashaTabs.followups}</span>
        </button>
      </nav>

      {/* 1. Assistance Requests */}
      {activeTab === 'requests' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {requests.map((req) => (
            <div key={req.id} className="asha-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: '0.96rem' }}>{req.motherName}</strong>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {req.village} • Week {req.pregnancyWeek} • {req.createdAt}
                  </div>
                </div>
                <span
                  className={`badge ${
                    req.urgency === 'urgent'
                      ? 'badge-urgent'
                      : req.urgency === 'priority'
                        ? 'badge-priority'
                        : 'badge-normal'
                  }`}
                >
                  {req.urgency.toUpperCase()}
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-primary)', lineHeight: 1.45 }}>
                “{req.message}”
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-soft">
                  Status: {req.status === 'new' ? 'Needs Response' : req.status === 'accepted' ? 'Accepted' : 'Visited'}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {req.status === 'new' && (
                    <button
                      type="button"
                      className="secondary-btn"
                      style={{ minHeight: 36, padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() => onUpdateRequestStatus(req.id, 'accepted')}
                    >
                      Accept
                    </button>
                  )}
                  {req.status !== 'visited' && (
                    <button
                      type="button"
                      className="primary-btn"
                      style={{ minHeight: 36, padding: '6px 12px', fontSize: '0.78rem' }}
                      onClick={() => onUpdateRequestStatus(req.id, 'visited')}
                    >
                      Mark Visited
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 2. Registered Pregnant Women + Authorised Patient Info */}
      {activeTab === 'mothers' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '2px 4px',
              fontSize: '0.78rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {isAuthorized ? <ShieldCheck size={15} color="var(--success-text)" /> : <Lock size={14} />}
              {isAuthorized ? 'ASHA Session Authorised' : 'Tap a mother to verify authorisation'}
            </span>
          </div>

          {mothers.map((m) => (
            <div key={m.id} className="asha-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: '0.96rem' }}>{m.name}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    Week {m.pregnancyWeek} • {m.village}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Next Check-up: {m.nextVisitDate}
                  </div>
                </div>
                <span
                  className={`badge ${
                    m.riskLevel === 'high'
                      ? 'badge-urgent'
                      : m.riskLevel === 'attention'
                        ? 'badge-priority'
                        : 'badge-normal'
                  }`}
                >
                  {m.riskLevel === 'attention' ? 'Monitor BP/Hb' : 'Steady'}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {m.consentGranted && isAuthorized ? 'Full record unlocked' : 'Requires PIN & Consent'}
                </span>
                <button
                  type="button"
                  className="soft-pill-btn"
                  style={{ flex: 'none', padding: '7px 14px' }}
                  onClick={() => handleOpenMotherRecord(m)}
                >
                  {m.consentGranted && isAuthorized ? (
                    <ShieldCheck size={15} />
                  ) : (
                    <Lock size={14} />
                  )}
                  <span>View Patient Info</span>
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 3. Upcoming Home Visits & Appointment Tracking */}
      {activeTab === 'visits' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setShowVisitForm((prev) => !prev)}
          >
            <ClipboardPlus size={17} />
            <span>{showVisitForm ? 'Close Visit Form' : 'Schedule Home Visit'}</span>
          </button>

          {showVisitForm && (
            <form className="asha-card" onSubmit={handleCreateVisit}>
              <strong style={{ fontSize: '0.92rem' }}>Schedule Home Visit</strong>
              <select
                className="input-field"
                value={visitMotherId}
                onChange={(e) => setVisitMotherId(e.target.value)}
              >
                {mothers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.village})
                  </option>
                ))}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  className="input-field"
                  placeholder="Date (e.g. Fri, 04 Dec)"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="Time (e.g. 10:30 AM)"
                  value={visitTime}
                  onChange={(e) => setVisitTime(e.target.value)}
                />
              </div>
              <input
                className="input-field"
                placeholder="Purpose (e.g. BP & iron tablet refill)"
                value={visitPurpose}
                onChange={(e) => setVisitPurpose(e.target.value)}
              />
              <button type="submit" className="primary-btn">
                Save Home Visit
              </button>
            </form>
          )}

          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', paddingLeft: 4 }}>
            Upcoming Home Visits
          </div>
          {visits.map((visit) => (
            <div key={visit.id} className="asha-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <strong style={{ fontSize: '0.94rem' }}>{visit.motherName}</strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {visit.scheduledDate} • {visit.scheduledTime}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{visit.village}</div>
                </div>
                <span
                  className={`badge ${
                    visit.status === 'completed' ? 'badge-normal' : 'badge-soft'
                  }`}
                >
                  {visit.status === 'completed' ? 'Completed' : 'Scheduled'}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                {visit.purpose}
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className={visit.status === 'completed' ? 'secondary-btn' : 'primary-btn'}
                  style={{ minHeight: 38, padding: '6px 14px', fontSize: '0.79rem' }}
                  onClick={() => onToggleVisitStatus(visit.id)}
                >
                  <CheckCircle2 size={15} />
                  <span>{visit.status === 'completed' ? 'Reopen Visit' : 'Mark Completed'}</span>
                </button>
              </div>
            </div>
          ))}

          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', paddingLeft: 4, marginTop: 4 }}>
            ANC & PHC Appointment Tracking
          </div>
          {mothers.map((m) => {
            const nextCheckup = m.appointments.find((a) => a.kind === 'checkup') ?? m.appointments[0];
            if (!nextCheckup) return null;
            return (
              <div key={`apt-track-${m.id}`} className="asha-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{m.name}</strong>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-secondary)' }}>
                      {nextCheckup.title} • {nextCheckup.dateLabel} ({nextCheckup.timeLabel})
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {nextCheckup.location}
                    </div>
                  </div>
                  <span className={`badge ${nextCheckup.completed ? 'badge-normal' : 'badge-priority'}`}>
                    {nextCheckup.completed ? 'Attended' : 'Due'}
                  </span>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* 4. Appointment Tracking & Follow-Up Records */}
      {activeTab === 'followups' && (
        <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setShowFollowUpForm((prev) => !prev)}
          >
            <ClipboardPlus size={17} />
            <span>{showFollowUpForm ? 'Close Follow-Up Form' : 'Log New Follow-Up Record'}</span>
          </button>

          {showFollowUpForm && (
            <form className="asha-card" onSubmit={handleCreateFollowUp}>
              <strong style={{ fontSize: '0.92rem' }}>New Home / ANC Follow-Up</strong>
              <select
                className="input-field"
                value={fuMotherId}
                onChange={(e) => setFuMotherId(e.target.value)}
              >
                {mothers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Week {m.pregnancyWeek})
                  </option>
                ))}
              </select>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <input
                  className="input-field"
                  placeholder="BP (e.g. 116/76)"
                  value={fuBp}
                  onChange={(e) => setFuBp(e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="Hb (e.g. 11.2 g/dL)"
                  value={fuHb}
                  onChange={(e) => setFuHb(e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="Weight (kg)"
                  value={fuWeight}
                  onChange={(e) => setFuWeight(e.target.value)}
                />
                <input
                  className="input-field"
                  placeholder="IFA Tablets Given"
                  type="number"
                  value={fuIron}
                  onChange={(e) => setFuIron(e.target.value)}
                />
              </div>
              <input
                className="input-field"
                placeholder="Next Follow-Up Date"
                value={fuNextDate}
                onChange={(e) => setFuNextDate(e.target.value)}
              />
              <textarea
                className="input-field"
                rows={2}
                placeholder="Visit observations & counselling notes"
                value={fuNotes}
                onChange={(e) => setFuNotes(e.target.value)}
              />
              <button type="submit" className="primary-btn">
                Save Follow-Up Record
              </button>
            </form>
          )}

          {/* Follow-up entries */}
          {followUps.map((rec) => (
            <div key={rec.id} className="asha-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.92rem' }}>{rec.motherName}</strong>
                <span className="badge badge-soft">{rec.date}</span>
              </div>
              <div className="vitals-mini-grid">
                <div className="vital-chip">
                  <span className="vital-label">BP</span>
                  <span className="vital-value">{rec.bp}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Hb</span>
                  <span className="vital-value">{rec.hemoglobin}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">IFA Given</span>
                  <span className="vital-value">{rec.ironTabletsGiven} tabs</span>
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                {rec.notes}
              </p>
              <div style={{ fontSize: '0.75rem', color: 'var(--brand-crimson)', fontWeight: 700 }}>
                Next Follow-up: {rec.nextFollowUpDate}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Authorisation PIN Modal for Patient Medical Records */}
      {pendingAuthMotherId && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="ASHA Authorisation">
          <div className="sheet-panel">
            <div className="sheet-header">
              <div>
                <h2 className="card-title-lg">Authorise Patient Access</h2>
                <p className="card-sub">Confirm ASHA PIN & mother consent before viewing clinical records</p>
              </div>
              <button
                type="button"
                className="pill-icon-btn"
                onClick={() => setPendingAuthMotherId(null)}
              >
                <X size={16} />
              </button>
            </div>
            <form className="sheet-body" onSubmit={handleVerifyAuth}>
              <div className="asha-card" style={{ background: 'var(--surface-soft)' }}>
                <div style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                  Demo ASHA PIN: <strong>1234</strong>
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  Patient consent & role-based access ensure maternal records remain private.
                </div>
              </div>
              <input
                type="password"
                inputMode="numeric"
                className="input-field"
                placeholder="Enter 4-digit ASHA PIN (1234)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                required
              />
              {pinError && (
                <div style={{ fontSize: '0.8rem', color: 'var(--urgent-text)', fontWeight: 600 }}>
                  {pinError}
                </div>
              )}
              <button type="submit" className="primary-btn">
                <ShieldCheck size={17} />
                <span>Verify & View Patient Record</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Authorised Patient Detail Modal */}
      {selectedMother && (
        <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label={selectedMother.name}>
          <div className="sheet-panel">
            <div className="sheet-header">
              <div>
                <h2 className="card-title-lg">{selectedMother.name}</h2>
                <p className="card-sub">
                  Age {selectedMother.age} • Week {selectedMother.pregnancyWeek} • {selectedMother.village}
                </p>
              </div>
              <button
                type="button"
                className="pill-icon-btn"
                onClick={() => setSelectedMotherId(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="sheet-body">
              <div className="vitals-mini-grid">
                <div className="vital-chip">
                  <span className="vital-label">Blood Group</span>
                  <span className="vital-value">{selectedMother.bloodGroup}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Hb</span>
                  <span className="vital-value">{selectedMother.hemoglobin}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">BP</span>
                  <span className="vital-value">{selectedMother.bloodPressure}</span>
                </div>
              </div>

              <div className="asha-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Contact</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{selectedMother.phone}</div>
                  </div>
                  <a
                    href={`tel:${selectedMother.phone.replace(/\s+/g, '')}`}
                    className="soft-pill-btn"
                    style={{ flex: 'none', textDecoration: 'none', padding: '7px 14px' }}
                  >
                    <Phone size={14} />
                    <span>Call</span>
                  </a>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Expected Delivery: <strong>{selectedMother.expectedDeliveryDate}</strong>
                </div>
              </div>

              <strong style={{ fontSize: '0.86rem' }}>Medical Documents ({selectedMother.documents.length})</strong>
              {selectedMother.documents.map((doc) => (
                <div key={doc.id} className="asha-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.88rem' }}>{doc.title}</strong>
                    <span className="badge badge-soft">{doc.date}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.81rem', color: 'var(--text-secondary)' }}>
                    {doc.summary}
                  </p>
                </div>
              ))}

              <strong style={{ fontSize: '0.86rem' }}>Appointments ({selectedMother.appointments.length})</strong>
              {selectedMother.appointments.map((apt) => (
                <div key={apt.id} className="asha-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong style={{ fontSize: '0.86rem' }}>{apt.title}</strong>
                    <span className="badge badge-soft">{apt.dateLabel}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {apt.timeLabel} • {apt.location}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
