import { useState } from 'react';
import { Show, UserButton } from '@clerk/react';
import { AshaDashboardScreen } from './components/AshaDashboardScreen';
import { AuthGateScreen } from './components/AuthGateScreen';
import { EntryScreen } from './components/EntryScreen';
import { MotherHomeScreen } from './components/MotherHomeScreen';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import {
  INITIAL_FOLLOWUPS,
  INITIAL_HOME_VISITS,
  INITIAL_MOTHERS,
  INITIAL_REQUESTS,
} from './data/mockData';
import {
  AssistanceRequest,
  DutyRole,
  FollowUpRecord,
  HomeVisit,
  LanguageCode,
  MedicalDocument,
  MotherProfile,
} from './types';

interface AppProps {
  clerkEnabled: boolean;
}

export function App({ clerkEnabled }: AppProps) {
  const [duty, setDuty] = useState<DutyRole>('entry');
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [mothers, setMothers] = useState<MotherProfile[]>(INITIAL_MOTHERS);
  const [requests, setRequests] = useState<AssistanceRequest[]>(INITIAL_REQUESTS);
  const [visits, setVisits] = useState<HomeVisit[]>(INITIAL_HOME_VISITS);
  const [followUps, setFollowUps] = useState<FollowUpRecord[]>(INITIAL_FOLLOWUPS);
  const [voiceOpen, setVoiceOpen] = useState(false);

  // Active logged-in mother (Priya Sharma for demo)
  const activeMother = mothers[0];

  const handleAddDocument = (doc: Omit<MedicalDocument, 'id'>) => {
    const newDoc: MedicalDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
    };
    setMothers((prev) =>
      prev.map((m) =>
        m.id === activeMother.id ? { ...m, documents: [newDoc, ...m.documents] } : m
      )
    );
  };

  const handleToggleAppointment = (appointmentId: string) => {
    setMothers((prev) =>
      prev.map((m) =>
        m.id === activeMother.id
          ? {
              ...m,
              appointments: m.appointments.map((apt) =>
                apt.id === appointmentId ? { ...apt, completed: !apt.completed } : apt
              ),
            }
          : m
      )
    );
  };

  const handleRequestAshaHelp = (
    message: string,
    urgency: 'routine' | 'priority' | 'urgent'
  ) => {
    const newRequest: AssistanceRequest = {
      id: `req-${Date.now()}`,
      motherId: activeMother.id,
      motherName: activeMother.name,
      village: activeMother.village,
      pregnancyWeek: activeMother.pregnancyWeek,
      message,
      language,
      urgency,
      status: 'new',
      createdAt: 'Just now',
      source: 'voice',
    };
    setRequests((prev) => [newRequest, ...prev]);
  };

  const handleUpdateRequestStatus = (
    id: string,
    status: AssistanceRequest['status']
  ) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status } : req))
    );
  };

  const handleToggleVisitStatus = (id: string) => {
    setVisits((prev) =>
      prev.map((visit) =>
        visit.id === id
          ? {
              ...visit,
              status: visit.status === 'completed' ? 'upcoming' : 'completed',
            }
          : visit
      )
    );
  };

  const handleGrantConsent = (motherId: string) => {
    setMothers((prev) =>
      prev.map((m) => (m.id === motherId ? { ...m, consentGranted: true } : m))
    );
  };

  const handleAddFollowUp = (record: Omit<FollowUpRecord, 'id'>) => {
    const created: FollowUpRecord = {
      ...record,
      id: `fu-${Date.now()}`,
    };
    setFollowUps((prev) => [created, ...prev]);
    setMothers((prev) =>
      prev.map((m) =>
        m.id === record.motherId
          ? {
              ...m,
              bloodPressure: record.bp,
              hemoglobin: record.hemoglobin,
              weightKg: record.weightKg,
              nextVisitDate: record.nextFollowUpDate,
            }
          : m
      )
    );
  };

  return (
    <div className="app-viewport">
      <div className="mobile-shell">
        {duty === 'entry' && (
          <EntryScreen language={language} onSelectDuty={setDuty} />
        )}

        {duty !== 'entry' && clerkEnabled && (
          <>
            <Show when="signed-out">
              <AuthGateScreen
                duty={duty}
                language={language}
                clerkEnabled={clerkEnabled}
                onBack={() => setDuty('entry')}
              />
            </Show>

            <Show when="signed-in">
              {duty === 'mother' && (
                <MotherHomeScreen
                  mother={activeMother}
                  language={language}
                  onChangeLanguage={setLanguage}
                  onSwitchDuty={() => setDuty('entry')}
                  onOpenVoice={() => setVoiceOpen(true)}
                  onAddDocument={handleAddDocument}
                  onToggleAppointment={handleToggleAppointment}
                  userSlot={<UserButton />}
                />
              )}

              {duty === 'asha' && (
                <AshaDashboardScreen
                  language={language}
                  onChangeLanguage={setLanguage}
                  onSwitchDuty={() => setDuty('entry')}
                  mothers={mothers}
                  requests={requests}
                  visits={visits}
                  followUps={followUps}
                  onUpdateRequestStatus={handleUpdateRequestStatus}
                  onToggleVisitStatus={handleToggleVisitStatus}
                  onGrantConsent={handleGrantConsent}
                  onAddFollowUp={handleAddFollowUp}
                  userSlot={<UserButton />}
                />
              )}
            </Show>
          </>
        )}

        {duty !== 'entry' && !clerkEnabled && (
          <AuthGateScreen
            duty={duty}
            language={language}
            clerkEnabled={false}
            onBack={() => setDuty('entry')}
          />
        )}

        {voiceOpen && (
          <VoiceAssistantModal
            mother={activeMother}
            language={language}
            onRequestAshaHelp={handleRequestAshaHelp}
            onClose={() => setVoiceOpen(false)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
