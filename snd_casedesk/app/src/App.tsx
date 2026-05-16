import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { initI18n } from '@/i18n';
import { AppLayout } from '@/components/layout/AppLayout';
import { api } from '@/api/client';

// Pages
import DashboardPage from '@/pages/DashboardPage';
import CasesPage from '@/pages/CasesPage';
import CaseDetailPage from '@/pages/CaseDetailPage';
import NewCasePage from '@/pages/NewCasePage';
import DocumentsPage from '@/pages/DocumentsPage';
import AudioNotesPage from '@/pages/AudioNotesPage';
import VerdictsPage from '@/pages/VerdictsPage';
import AskSNDPage from '@/pages/AskSNDPage';
import MemoryReviewPage from '@/pages/MemoryReviewPage';
import AuditLogsPage from '@/pages/AuditLogsPage';
import SettingsPage from '@/pages/SettingsPage';

function App() {
  const [backendReady, setBackendReady] = useState<boolean | null>(null);

  useEffect(() => {
    initI18n();

    // Check backend health
    api.get('/health')
      .then(() => setBackendReady(true))
      .catch(() => setBackendReady(false));
  }, []);

  if (backendReady === null) {
    return (
      <div className="min-h-screen bg-[#1A1A2E] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-coral animate-pulse mx-auto mb-4" />
          <p className="text-[#94A3B8] font-heading text-lg">SND | سند</p>
          <p className="text-[#475569] text-sm mt-2">Connecting to backend...</p>
        </div>
      </div>
    );
  }

  if (backendReady === false) {
    return (
      <div className="min-h-screen bg-[#1A1A2E] flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="w-16 h-16 rounded-full bg-[#EF4444]/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl text-[#EF4444]">!</span>
          </div>
          <h1 className="text-white font-heading text-xl mb-2">Backend Not Connected</h1>
          <p className="text-[#94A3B8] text-sm mb-4">
            The SND CaseDesk backend is not running. Please start it first.
          </p>
          <div className="bg-[#252540] rounded-lg p-4 text-left text-sm text-[#94A3B8] border border-[#2D2D4A]">
            <p className="font-medium text-white mb-2">Run these commands:</p>
            <code className="block bg-[#1A1A2E] rounded p-2 text-xs mb-2 font-mono">
              cd C:\SND_CaseDesk\backend<br />
              .venv\Scripts\activate<br />
              uvicorn main:app --host 0.0.0.0 --port 8000 --reload
            </code>
            <p className="text-xs text-[#475569]">Then refresh this page.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/cases" element={<CasesPage />} />
          <Route path="/cases/new" element={<NewCasePage />} />
          <Route path="/cases/:caseId" element={<CaseDetailPage />} />
          <Route path="/documents" element={<DocumentsPage />} />
          <Route path="/audio" element={<AudioNotesPage />} />
          <Route path="/verdicts" element={<VerdictsPage />} />
          <Route path="/ask-snd" element={<AskSNDPage />} />
          <Route path="/memory-review" element={<MemoryReviewPage />} />
          <Route path="/audit-logs" element={<AuditLogsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default App;
