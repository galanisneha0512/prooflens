import { useEffect, useState } from 'react';
import { AuditForm } from '../components/input/AuditForm.jsx';
import { PresetPicker } from '../components/input/PresetPicker.jsx';
import { DEFAULT_GITHUB_USERNAME } from '../data/offlineAudit.js';
import { ROLE_TEMPLATES } from '../data/presets.js';
import { lookupGitHubProfile } from '../services/githubClient.js';
import { validateGitHubUsername, validateJobDescription } from '../utils/validators.js';

export function AuditWorkspacePage({
  initialUsername = DEFAULT_GITHUB_USERNAME,
  initialPresetId = null,
  initialJobDescription = '',
  isScanning,
  scanStep,
  auditError,
  onClearError,
  onRunAudit,
}) {
  const [username, setUsername] = useState(initialUsername || DEFAULT_GITHUB_USERNAME);
  const [jobDescription, setJobDescription] = useState(() => {
    if (initialJobDescription) return initialJobDescription;
    if (initialPresetId) {
      const found = ROLE_TEMPLATES.find((t) => t.id === initialPresetId);
      return found ? found.jobDescription : '';
    }
    return '';
  });
  const [resumeText, setResumeText] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(initialPresetId || null);
  const [usernameError, setUsernameError] = useState('');
  const [jdError, setJdError] = useState('');
  const [profilePreview, setProfilePreview] = useState(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const userValidation = validateGitHubUsername(username);
  const isUsernameValid = userValidation.valid;

  useEffect(() => {
    if (!username.trim() || !userValidation.valid) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setIsLookingUp(true);
      const found = await lookupGitHubProfile(userValidation.value);
      if (!cancelled) {
        setProfilePreview(found);
        setIsLookingUp(false);
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [username, userValidation.valid, userValidation.value]);

  const handleUsernameChange = (val) => {
    setUsername(val);
    onClearError?.();
    if (!val.trim()) {
      setUsernameError('');
      setProfilePreview(null);
      return;
    }
    const check = validateGitHubUsername(val);
    setUsernameError(check.valid ? '' : check.error);
    if (!check.valid) {
      setProfilePreview(null);
    }
  };

  const handleSelectTemplate = (template) => {
    setSelectedTemplate(template.id);
    setJobDescription(template.jobDescription);
    setJdError('');
    onClearError?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userCheck = validateGitHubUsername(username);
    const jdCheck = validateJobDescription(jobDescription);

    if (!userCheck.valid) setUsernameError(userCheck.error);
    if (!jdCheck.valid) setJdError(jdCheck.error);

    if (!userCheck.valid || !jdCheck.valid) return;

    await onRunAudit(userCheck.value, jdCheck.value, resumeText, githubToken);
  };

  return (
    <main className="relative z-10 flex-1 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 animate-fade-up">
          <h1 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Audit Studio
          </h1>
          <p className="mt-2 font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
            Enter any public GitHub username, paste a target Job Description, and optionally attach your resume for a Truth Check.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <AuditForm
            username={username}
            onUsernameChange={handleUsernameChange}
            jobDescription={jobDescription}
            onJobDescriptionChange={(val) => {
              setJobDescription(val);
              if (val.trim().length >= 20) setJdError('');
              setSelectedTemplate(null);
              onClearError?.();
            }}
            resumeText={resumeText}
            onResumeTextChange={setResumeText}
            githubToken={githubToken}
            onGithubTokenChange={setGithubToken}
            usernameError={usernameError}
            jdError={jdError}
            submitError={auditError}
            isScanning={isScanning}
            scanStep={scanStep}
            isLookingUp={isLookingUp}
            profilePreview={isUsernameValid ? profilePreview : null}
            isUsernameValid={isUsernameValid}
            onSubmit={handleSubmit}
          />

          <PresetPicker selectedTemplate={selectedTemplate} onSelectTemplate={handleSelectTemplate} />
        </div>
      </div>
    </main>
  );
}
