import { Compass, Menu, Moon, Music, Sun, Users, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';

export function Header({
  activeRoute,
  isDark,
  onToggleTheme,
  isMusicEnabled,
  onToggleMusic,
  musicMode,
  onCycleMusicMode,
  onNavigate,
  onOpenAccountModal,
  signedInHandle,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (route, sectionId) => {
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  const navLinkClass = (isActive) =>
    `font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change cursor-pointer ${
      isActive
        ? 'text-light-primary dark:text-dark-primary'
        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
    }`;

  const modeLabel = musicMode === 'anthem' ? 'Anthem' : musicMode === 'drive' ? 'Drive' : 'Chill';

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-low/90 backdrop-blur-md border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
        {/* Left: Brand Mark */}
        <button
          type="button"
          onClick={() => handleNav('landing', 'top')}
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-md bg-gradient-to-br from-royal-blue via-violet-accent to-coral-accent text-white flex items-center justify-center shadow-sm">
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
              <path d="m8.5 11 1.7 1.7 3.3-3.4" />
            </svg>
          </span>
          <span className="font-headline text-title-md sm:text-title-lg text-light-on-surface dark:text-dark-on-surface tracking-tight">
            ProofLens
          </span>
        </button>

        {/* Center: Desktop Nav Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
          <button
            type="button"
            onClick={() => handleNav('landing', 'top')}
            className={navLinkClass(activeRoute === 'landing')}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'how-it-works')}
            className={navLinkClass(false)}
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleNav('workspace')}
            className={navLinkClass(activeRoute === 'workspace')}
          >
            Audit Studio
          </button>
          <button
            type="button"
            onClick={() => handleNav('jobs')}
            className={`${navLinkClass(activeRoute === 'jobs')} inline-flex items-center gap-1.5`}
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Job Matcher</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('batch')}
            className={`${navLinkClass(activeRoute === 'batch')} inline-flex items-center gap-1.5`}
          >
            <Users className="w-4 h-4" aria-hidden="true" />
            <span>Batch Screener</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('report')}
            className={navLinkClass(activeRoute === 'report')}
          >
            Report
          </button>
        </nav>

        {/* Right: Music, Theme, History, Primary CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Enable/Disable Energetic Music Button */}
          <div className="inline-flex items-center rounded-md border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
            <button
              type="button"
              onClick={onToggleMusic}
              aria-label={isMusicEnabled ? 'Mute background music' : 'Play energetic music'}
              aria-pressed={isMusicEnabled}
              title={isMusicEnabled ? 'Music: ON (Click to mute)' : 'Music: OFF (Click to play energetic synth)'}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[40px] px-2.5 sm:px-3 transition-colors cursor-pointer ${
                isMusicEnabled
                  ? 'bg-light-verified-container/90 dark:bg-dark-verified-container/80 text-light-on-verified-container dark:text-dark-on-verified-container'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high'
              }`}
            >
              {isMusicEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-light-verified dark:text-dark-verified" aria-hidden="true" />
                  <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                    <span className="w-0.5 h-3 bg-current rounded-full eq-bar-1" />
                    <span className="w-0.5 h-3 bg-current rounded-full eq-bar-2" />
                    <span className="w-0.5 h-3 bg-current rounded-full eq-bar-3" />
                  </span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden xl:inline font-label text-label-md">Music</span>
                </>
              )}
            </button>
            {isMusicEnabled && (
              <button
                type="button"
                onClick={onCycleMusicMode}
                title="Cycle track: Anthem (128 BPM), Drive (118 BPM), Chill"
                className="min-h-[38px] sm:min-h-[40px] px-2 sm:px-2.5 bg-light-surface-container-low dark:bg-dark-surface-container-high border-l border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm text-light-primary dark:text-dark-primary inline-flex items-center gap-1 cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{modeLabel}</span>
              </button>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className="inline-flex items-center justify-center w-[38px] h-[38px] sm:w-[40px] sm:h-[40px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>

          <button
            type="button"
            onClick={onOpenAccountModal}
            className="hidden md:inline-flex items-center justify-center min-h-[40px] px-3 py-2 rounded-md font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {signedInHandle ? `History (@${signedInHandle})` : 'History'}
          </button>

          <button
            type="button"
            onClick={() => handleNav('workspace')}
            className="hidden sm:inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="font-label text-label-lg">Start Audit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            className="lg:hidden inline-flex items-center justify-center w-[38px] h-[38px] sm:w-[40px] sm:h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/98 dark:bg-dark-surface-container-low/98 backdrop-blur-md px-4 py-4 flex flex-col gap-1.5 shadow-lg max-h-[82dvh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => handleNav('landing', 'top')}
            className={`min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left ${
              activeRoute === 'landing' ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => handleNav('landing', 'how-it-works')}
            className="min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleNav('workspace')}
            className={`min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left ${
              activeRoute === 'workspace' ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''
            }`}
          >
            Audit Studio
          </button>
          <button
            type="button"
            onClick={() => handleNav('jobs')}
            className={`min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left ${
              activeRoute === 'jobs' ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''
            }`}
          >
            Live Job Matcher
          </button>
          <button
            type="button"
            onClick={() => handleNav('batch')}
            className={`min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left ${
              activeRoute === 'batch' ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''
            }`}
          >
            Batch Screener (Recruiters)
          </button>
          <button
            type="button"
            onClick={() => handleNav('report')}
            className={`min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left ${
              activeRoute === 'report' ? 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary' : ''
            }`}
          >
            Report &amp; Roadmap
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAccountModal();
            }}
            className="min-h-[44px] px-3 flex items-center rounded-md font-label text-label-lg text-left"
          >
            History &amp; Backup ({signedInHandle ? `@${signedInHandle}` : 'Saved'})
          </button>
          {isMusicEnabled && (
            <button
              type="button"
              onClick={onCycleMusicMode}
              className="min-h-[44px] px-3 flex items-center justify-between rounded-md bg-light-surface-container-low dark:bg-dark-surface-container font-label text-label-md"
            >
              <span>Music Track Mode</span>
              <span className="font-mono text-light-primary dark:text-dark-primary">{modeLabel} (Tap to switch)</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNav('workspace')}
            className="mt-2 min-h-[46px] px-4 flex items-center justify-center rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg"
          >
            Start Audit
          </button>
        </div>
      )}
    </header>
  );
}
