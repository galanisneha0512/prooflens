import { useEffect, useState } from 'react';
import { DEFAULT_GITHUB_USERNAME, DEFAULT_OFFLINE_REPORT } from '../data/offlineAudit.js';
import { runProofAudit } from '../services/auditClient.js';
import { loadSharedReportFromLocation } from '../utils/shareLink.js';
import {
  loadAuditsFromStorage,
  loadHandleFromStorage,
  saveAuditsToStorage,
  saveHandleToStorage,
} from '../utils/storage.js';

export function useAudit() {
  const [savedAudits, setSavedAudits] = useState([DEFAULT_OFFLINE_REPORT]);
  const [activeReport, setActiveReport] = useState(DEFAULT_OFFLINE_REPORT);
  const [signedInHandle, setSignedInHandle] = useState(DEFAULT_GITHUB_USERNAME);
  const [storageReady, setStorageReady] = useState(false);
  const [openedSharedReport, setOpenedSharedReport] = useState(false);

  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState('');
  const [auditError, setAuditError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [audits, handle, sharedReport] = await Promise.all([
        loadAuditsFromStorage(DEFAULT_OFFLINE_REPORT),
        loadHandleFromStorage(),
        loadSharedReportFromLocation(),
      ]);
      if (!mounted) return;
      if (sharedReport) {
        setSavedAudits([sharedReport, ...audits.filter((a) => a.id !== sharedReport.id)].slice(0, 15));
        setActiveReport(sharedReport);
        setOpenedSharedReport(true);
      } else {
        setSavedAudits(audits);
        setActiveReport(audits[0] || DEFAULT_OFFLINE_REPORT);
      }
      if (handle) setSignedInHandle(handle);
      setStorageReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    saveAuditsToStorage(savedAudits);
  }, [savedAudits, storageReady]);

  const executeAudit = async (username, jobDescription, resumeText = '', githubToken = '') => {
    setAuditError('');
    setIsScanning(true);
    setScanStep('Connecting to GitHub REST API...');

    const result = await runProofAudit(
      username,
      jobDescription,
      resumeText,
      (stepText) => {
        setScanStep(stepText);
      },
      githubToken
    );

    setIsScanning(false);

    if (result.error || !result.report) {
      setAuditError(result.error || 'Unable to complete audit. Please try again.');
      return null;
    }

    setActiveReport(result.report);
    setSavedAudits((prev) => [result.report, ...prev.filter((r) => r.id !== result.report.id)].slice(0, 15));
    return result.report;
  };

  const syncReportUpdate = (updater) => {
    setActiveReport((prev) => {
      const updated = updater(prev);
      setSavedAudits((list) => list.map((item) => (item.id === updated.id ? updated : item)));
      return updated;
    });
  };

  const updateRoadmapTask = (taskId, completed) => {
    syncReportUpdate((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((task) => (task.id === taskId ? { ...task, completed } : task)),
    }));
  };

  const editRoadmapTask = (taskId, patch) => {
    syncReportUpdate((prev) => ({
      ...prev,
      roadmap: prev.roadmap.map((task) => (task.id === taskId ? { ...task, ...patch } : task)),
    }));
  };

  const addRoadmapTask = (newTask) => {
    syncReportUpdate((prev) => ({
      ...prev,
      roadmap: [...prev.roadmap, newTask],
    }));
  };

  const deleteRoadmapTask = (taskId) => {
    syncReportUpdate((prev) => ({
      ...prev,
      roadmap: prev.roadmap.filter((task) => task.id !== taskId),
    }));
  };

  const selectSavedAudit = (report) => {
    setActiveReport(report);
  };

  const saveReportToHistory = (report) => {
    setActiveReport(report);
    setSavedAudits((prev) => [report, ...prev.filter((r) => r.id !== report.id)].slice(0, 15));
  };

  const deleteSavedAudit = (id) => {
    setSavedAudits((prev) => {
      const next = prev.filter((item) => item.id !== id);
      if (activeReport.id === id) {
        setActiveReport(next[0] || DEFAULT_OFFLINE_REPORT);
      }
      return next.length > 0 ? next : [DEFAULT_OFFLINE_REPORT];
    });
  };

  const importAuditsBackup = (importedList) => {
    if (!Array.isArray(importedList) || importedList.length === 0) return;
    setSavedAudits(importedList.slice(0, 15));
    setActiveReport(importedList[0]);
  };

  const signIn = (handle) => {
    setSignedInHandle(handle);
    saveHandleToStorage(handle);
  };

  const signOut = () => {
    setSignedInHandle(DEFAULT_GITHUB_USERNAME);
    saveHandleToStorage('');
  };

  return {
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
  };
}
