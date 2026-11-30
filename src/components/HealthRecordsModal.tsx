import React, { useRef, useState } from 'react';
import { FilePlus2, FileText, Volume2, X } from 'lucide-react';
import { LOCALES } from '../data/locales';
import { speakText, stopSpeaking } from '../services/speechService';
import { DocumentCategory, LanguageCode, MedicalDocument, MotherProfile } from '../types';

interface HealthRecordsModalProps {
  mother: MotherProfile;
  language: LanguageCode;
  initialTab?: 'reports' | 'records';
  onAddDocument: (doc: Omit<MedicalDocument, 'id'>) => void;
  onClose: () => void;
}

export const HealthRecordsModal: React.FC<HealthRecordsModalProps> = ({
  mother,
  language,
  initialTab = 'reports',
  onAddDocument,
  onClose,
}) => {
  const t = LOCALES[language];
  const [tab, setTab] = useState<'reports' | 'records'>(initialTab);
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('report');
  const [docSummary, setDocSummary] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFileName(file.name);
    if (!docTitle) {
      setDocTitle(file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    }
  };

  const handleSubmitDoc = (event: React.FormEvent) => {
    event.preventDefault();
    if (!docTitle.trim()) return;

    onAddDocument({
      title: docTitle.trim(),
      category: docCategory,
      date: 'Today',
      summary:
        docSummary.trim() ||
        'Uploaded by mother for ASHA worker and PHC doctor review.',
      highlight: selectedFileName ? 'Uploaded' : 'New Record',
      uploadedBy: `${mother.name} (Self)`,
      fileName: selectedFileName || undefined,
    });

    setDocTitle('');
    setDocSummary('');
    setSelectedFileName('');
    setShowUploadForm(false);
    setTab('reports');
  };

  const handleClose = () => {
    stopSpeaking();
    onClose();
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label={t.healthcareCardTitle}>
      <div className="sheet-panel">
        <div className="sheet-header">
          <div>
            <h2 className="card-title-lg">{t.healthcareCardTitle}</h2>
            <p className="card-sub">
              {mother.name} • {t.weekLabel} {mother.pregnancyWeek}
            </p>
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
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className={`asha-tab-btn ${tab === 'reports' ? 'active' : ''}`}
              style={{
                border: '1.4px solid var(--border-soft)',
                background: tab === 'reports' ? 'var(--brand-crimson)' : 'var(--surface)',
                color: tab === 'reports' ? '#fff' : 'var(--text-secondary)',
                padding: '10px 8px',
                borderRadius: 16,
              }}
              onClick={() => setTab('reports')}
            >
              {t.reportsTab}
            </button>
            <button
              type="button"
              className={`asha-tab-btn ${tab === 'records' ? 'active' : ''}`}
              style={{
                border: '1.4px solid var(--border-soft)',
                background: tab === 'records' ? 'var(--brand-crimson)' : 'var(--surface)',
                color: tab === 'records' ? '#fff' : 'var(--text-secondary)',
                padding: '10px 8px',
                borderRadius: 16,
              }}
              onClick={() => setTab('records')}
            >
              {t.recordsTab}
            </button>
          </div>

          {tab === 'reports' ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {mother.documents.length} Medical Documents
                </span>
                <button
                  type="button"
                  className="soft-pill-btn"
                  style={{ flex: 'none', padding: '6px 14px' }}
                  onClick={() => setShowUploadForm((prev) => !prev)}
                >
                  <FilePlus2 size={15} />
                  <span>{t.uploadDoc}</span>
                </button>
              </div>

              {showUploadForm && (
                <form className="asha-card" onSubmit={handleSubmitDoc}>
                  <strong style={{ fontSize: '0.88rem' }}>Upload Medical Report or Photo</strong>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Report name (e.g., Week 26 Blood Test)"
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    required
                  />
                  <div style={{ display: 'flex', gap: 8 }}>
                    <select
                      className="input-field"
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                    >
                      <option value="report">Blood / Lab Report</option>
                      <option value="scan">Ultrasound Scan</option>
                      <option value="prescription">Prescription</option>
                      <option value="record">MCP / Health Record</option>
                    </select>
                    <button
                      type="button"
                      className="secondary-btn"
                      style={{ whiteSpace: 'nowrap', borderRadius: 18 }}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {selectedFileName ? 'File Ready' : 'Choose File'}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                    />
                  </div>
                  {selectedFileName && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--brand-crimson)' }}>
                      Attached: {selectedFileName}
                    </span>
                  )}
                  <textarea
                    className="input-field"
                    rows={2}
                    placeholder="Short note (optional)"
                    value={docSummary}
                    onChange={(e) => setDocSummary(e.target.value)}
                  />
                  <button type="submit" className="primary-btn">
                    Save to Health Records
                  </button>
                </form>
              )}

              {mother.documents.map((doc) => (
                <div key={doc.id} className="asha-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ display: 'flex', gap: 9, alignItems: 'center' }}>
                      <FileText size={18} color="var(--brand-crimson)" />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{doc.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {doc.date} • {doc.uploadedBy}
                        </div>
                      </div>
                    </div>
                    {doc.highlight && <span className="badge badge-soft">{doc.highlight}</span>}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.45, color: 'var(--text-secondary)' }}>
                    {doc.summary}
                  </p>
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="audio-pill-btn"
                      onClick={() => speakText(`${doc.title}. ${doc.summary}`, language)}
                    >
                      <Volume2 size={14} />
                      <span>{t.listenSummary}</span>
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="asha-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '0.95rem' }}>Pregnancy Summary</strong>
                <button
                  type="button"
                  className="audio-pill-btn"
                  onClick={() =>
                    speakText(
                      `${mother.name}, Week ${mother.pregnancyWeek}. Hemoglobin ${mother.hemoglobin}, Blood pressure ${mother.bloodPressure}, Expected delivery ${mother.expectedDeliveryDate}.`,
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
                  <span className="vital-label">Stage</span>
                  <span className="vital-value">{t.weekLabel} {mother.pregnancyWeek}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Blood Group</span>
                  <span className="vital-value">{mother.bloodGroup}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Hemoglobin</span>
                  <span className="vital-value">{mother.hemoglobin}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Blood Pressure</span>
                  <span className="vital-value">{mother.bloodPressure}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Weight</span>
                  <span className="vital-value">{mother.weightKg}</span>
                </div>
                <div className="vital-chip">
                  <span className="vital-label">Due Date</span>
                  <span className="vital-value">{mother.expectedDeliveryDate}</span>
                </div>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Assigned ASHA Worker: <strong>{mother.assignedAsha}</strong> ({mother.village})
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
