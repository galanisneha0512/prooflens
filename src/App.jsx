import { useState } from 'react';
import { Footer } from './components/layout/Footer.jsx';
import { Header } from './components/layout/Header.jsx';
import { SignInModal } from './components/layout/SignInModal.jsx';
import { DEFAULT_GITHUB_USERNAME } from './data/offlineAudit.js';
import { useAmbientMusic } from './hooks/useAmbientMusic.js';
import { useAudit } from './hooks/useAudit.js';
import { useTheme } from './hooks/useTheme.js';
import { AuditWorkspacePage } from './pages/AuditWorkspacePage.jsx';
import { BatchScreenerPage } from './pages/BatchScreenerPage.jsx';
import { JobMatcherPage } from './pages/JobMatcherPage.jsx';
import { LandingPage } from './pages/LandingPage.jsx';
import { ReportDashboardPage } from './pages/ReportDashboardPage.jsx';

const VALID_PAGES = new Set(['landing', 'workspace', 'jobs', 'batch', 'report']);

export default function App() {
  const [route, setRoute] = useState(() => {
    try {
      const p = new URLSearchParams(window.location.search).get('page');
      return p && VALID_PAGES.has(p) ? p : 'landing';
    } catch {
      return 'landing';
    }
  });
  const [preselectedPresetId, setPreselectedPresetId] = useState(null);
  const [prefilledJobDesc, setPrefilledJobDesc] = useState('');
  const [prefilledUsername, setPrefilledUsername] = useState('');
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();
  const { isMusicEnabled, toggleMusic, musicMode, cycleMusicMode } = useAmbientMusic();
  const {
    savedAudits,
    activeReport,
    signedInHandle,
    openedSharedReport,
    isScanning,
    scanStep,
    auditError,
    setAuditError,
    executeAudit,
    updateRoadmapTask,
    editRoadmapTask,
    addRoadmapTask,
    deleteRoadmapTask,
    selectSavedAudit,
    saveReportToHistory,
    deleteSavedAudit,
    importAuditsBackup,
    signIn,
    signOut,
  } = useAudit();

  const [dismissedSharedRedirect, setDismissedSharedRedirect] = useState(false);
  const effectiveRoute = openedSharedReport && !dismissedSharedRedirect ? 'report' : route;

  const handleNavigate = (nextRoute, sectionId) => {
    setDismissedSharedRedirect(true);
    setRoute(nextRoute);
    if (sectionId) {
      setTimeout(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuickDemo = (presetId) => {
    setPreselectedPresetId(presetId);
    setPrefilledJobDesc('');
    handleNavigate('workspace');
  };

  const handleAuditWithLiveJob = (username, jobDesc) => {
    setPrefilledUsername(username);
    setPrefilledJobDesc(jobDesc);
    setPreselectedPresetId(null);
    handleNavigate('workspace');
  };

  const handleRunAudit = async (username, jobDescription, resumeText, githubToken) => {
    const report = await executeAudit(username, jobDescription, resumeText, githubToken);
    if (report) {
      handleNavigate('report');
    }
  };

  return (
    <div className="prooflens-backdrop min-h-screen pt-16 flex flex-col text-light-on-surface dark:text-dark-on-surface overflow-x-clip">
      {/* Decorative Engineering Grid & Warm+Cool Floating Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="prooflens-grid-overlay absolute inset-0" />
        <div className="animate-float-slow absolute -top-24 -left-24 w-[26rem] h-[26rem] rounded-full bg-royal-blue/12 dark:bg-royal-blue/20 blur-3xl" />
        <div className="animate-float-slow-delayed absolute top-1/4 -right-24 w-[24rem] h-[24rem] rounded-full bg-coral-accent/10 dark:bg-coral-accent/14 blur-3xl" />
        <div className="animate-float-slow absolute bottom-0 left-1/3 w-[22rem] h-[22rem] rounded-full bg-warm-amber/8 dark:bg-violet-accent/14 blur-3xl" />
      </div>

      <Header
        activeRoute={effectiveRoute}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        isMusicEnabled={isMusicEnabled}
        onToggleMusic={toggleMusic}
        musicMode={musicMode}
        onCycleMusicMode={cycleMusicMode}
        onNavigate={handleNavigate}
        onOpenAccountModal={() => setAccountModalOpen(true)}
        signedInHandle={signedInHandle}
      />

      {effectiveRoute === 'landing' && (
        <LandingPage onNavigate={handleNavigate} onQuickDemo={handleQuickDemo} />
      )}

      {effectiveRoute === 'workspace' && (
        <AuditWorkspacePage
          key={`${preselectedPresetId || 'custom'}-${prefilledJobDesc.slice(0, 16)}`}
          initialUsername={prefilledUsername || signedInHandle || DEFAULT_GITHUB_USERNAME}
          initialPresetId={preselectedPresetId}
          initialJobDescription={prefilledJobDesc}
          isScanning={isScanning}
          scanStep={scanStep}
          auditError={auditError}
          onClearError={() => setAuditError('')}
          onRunAudit={handleRunAudit}
        />
      )}

      {effectiveRoute === 'jobs' && (
        <JobMatcherPage
          initialUsername={signedInHandle || DEFAULT_GITHUB_USERNAME}
          onAuditWithJob={handleAuditWithLiveJob}
        />
      )}

      {effectiveRoute === 'batch' && (
        <BatchScreenerPage
          onOpenReport={(report) => {
            saveReportToHistory(report);
            handleNavigate('report');
          }}
        />
      )}

      {effectiveRoute === 'report' && (
        <ReportDashboardPage
          report={activeReport}
          onUpdateRoadmapTask={updateRoadmapTask}
          onEditRoadmapTask={editRoadmapTask}
          onAddRoadmapTask={addRoadmapTask}
          onDeleteRoadmapTask={deleteRoadmapTask}
          onNavigate={handleNavigate}
        />
      )}

      <Footer onNavigate={handleNavigate} />

      <SignInModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        signedInHandle={signedInHandle}
        onSignIn={signIn}
        onSignOut={signOut}
        savedAudits={savedAudits}
        onSelectAudit={(report) => {
          selectSavedAudit(report);
          handleNavigate('report');
        }}
        onDeleteAudit={deleteSavedAudit}
        onImportBackup={importAuditsBackup}
      />
    </div>
  );
}
