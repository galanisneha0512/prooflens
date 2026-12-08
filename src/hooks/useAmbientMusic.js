import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * High-clarity, motivating Web Audio API synthesizer with DynamicsCompressor.
 * Defaults to ON ("anthem" mode) and auto-resumes on first user interaction
 * to satisfy browser autoplay rules cleanly.
 */

const ANTHEM_PROGRESSION = [
  { bass: 130.81, chord: [261.63, 329.63, 392.0], lead: [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 1046.5] },
  { bass: 98.0, chord: [246.94, 293.66, 392.0], lead: [493.88, 587.33, 783.99, 587.33, 659.25, 587.33, 493.88, 587.33] },
  { bass: 110.0, chord: [220.0, 261.63, 329.63], lead: [440.0, 523.25, 659.25, 523.25, 587.33, 659.25, 880.0, 783.99] },
  { bass: 87.31, chord: [174.61, 220.0, 261.63], lead: [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 523.25] },
];

export function useAmbientMusic() {
  const [isMusicEnabled, setIsMusicEnabled] = useState(true);
  const [musicMode, setMusicMode] = useState('anthem');
  const [volume, setVolume] = useState(0.75);

  const ctxRef = useRef(null);
  const masterGainRef = useRef(null);
  const noiseBufferRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);
  const modeRef = useRef(musicMode);
  const enabledRef = useRef(isMusicEnabled);
  const hasStartedAudioRef = useRef(false);

  useEffect(() => {
    modeRef.current = musicMode;
  }, [musicMode]);

  useEffect(() => {
    enabledRef.current = isMusicEnabled;
  }, [isMusicEnabled]);

  useEffect(() => {
    if (masterGainRef.current && ctxRef.current && isMusicEnabled) {
      masterGainRef.current.gain.setTargetAtTime(volume * 0.9, ctxRef.current.currentTime, 0.06);
    }
  }, [volume, isMusicEnabled]);

  const ensureNoiseBuffer = useCallback((ctx) => {
    if (noiseBufferRef.current) return noiseBufferRef.current;
    const bufferSize = Math.floor(ctx.sampleRate * 0.15);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBufferRef.current = buffer;
    return buffer;
  }, []);

  const triggerStep = useCallback((ctx, masterGain) => {
    const step = stepRef.current;
    stepRef.current += 1;
    const now = ctx.currentTime;
    const barIdx = Math.floor(step / 8) % ANTHEM_PROGRESSION.length;
    const stepInBar = step % 8;
    const prog = ANTHEM_PROGRESSION[barIdx];

    if (modeRef.current === 'chill') {
      if (stepInBar !== 0) return;
      prog.chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.24, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + 1.9);
      });
      return;
    }

    if (step % 2 === 0) {
      const kickOsc = ctx.createOscillator();
      const kickGain = ctx.createGain();
      kickOsc.type = 'sine';
      kickOsc.frequency.setValueAtTime(150, now);
      kickOsc.frequency.exponentialRampToValueAtTime(46, now + 0.12);
      kickGain.gain.setValueAtTime(0.65, now);
      kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      kickOsc.connect(kickGain);
      kickGain.connect(masterGain);
      kickOsc.start(now);
      kickOsc.stop(now + 0.18);
    }

    if (modeRef.current === 'anthem' && (stepInBar === 2 || stepInBar === 6)) {
      const noise = ctx.createBufferSource();
      noise.buffer = ensureNoiseBuffer(ctx);
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(1850, now);
      bandpass.Q.setValueAtTime(1.1, now);
      const clapGain = ctx.createGain();
      clapGain.gain.setValueAtTime(0.32, now);
      clapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      noise.connect(bandpass);
      bandpass.connect(clapGain);
      clapGain.connect(masterGain);
      noise.start(now);
      noise.stop(now + 0.14);
    }

    const bassOsc = ctx.createOscillator();
    const bassFilter = ctx.createBiquadFilter();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sawtooth';
    bassOsc.frequency.setValueAtTime(step % 2 === 1 ? prog.bass * 2 : prog.bass, now);
    bassFilter.type = 'lowpass';
    bassFilter.frequency.setValueAtTime(920, now);
    bassGain.gain.setValueAtTime(0.28, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    bassOsc.connect(bassFilter);
    bassFilter.connect(bassGain);
    bassGain.connect(masterGain);
    bassOsc.start(now);
    bassOsc.stop(now + 0.21);

    if (stepInBar === 0 || stepInBar === 4) {
      prog.chord.forEach((freq) => {
        const stab = ctx.createOscillator();
        const stabFilter = ctx.createBiquadFilter();
        const stabGain = ctx.createGain();
        stab.type = 'sawtooth';
        stab.frequency.setValueAtTime(freq, now);
        stabFilter.type = 'lowpass';
        stabFilter.frequency.setValueAtTime(2800, now);
        stabGain.gain.setValueAtTime(0.14, now);
        stabGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        stab.connect(stabFilter);
        stabFilter.connect(stabGain);
        stabGain.connect(masterGain);
        stab.start(now);
        stab.stop(now + 0.36);
      });
    }

    const leadFreq = prog.lead[stepInBar];
    const leadOsc = ctx.createOscillator();
    const leadGain = ctx.createGain();
    leadOsc.type = modeRef.current === 'anthem' ? 'square' : 'triangle';
    leadOsc.frequency.setValueAtTime(leadFreq, now);
    const leadFilter = ctx.createBiquadFilter();
    leadFilter.type = 'lowpass';
    leadFilter.frequency.setValueAtTime(3400, now);

    leadGain.gain.setValueAtTime(0.001, now);
    leadGain.gain.linearRampToValueAtTime(modeRef.current === 'anthem' ? 0.18 : 0.22, now + 0.015);
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    leadOsc.connect(leadFilter);
    leadFilter.connect(leadGain);
    leadGain.connect(masterGain);
    leadOsc.start(now);
    leadOsc.stop(now + 0.22);
  }, [ensureNoiseBuffer]);

  const stopMusic = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (masterGainRef.current && ctxRef.current) {
      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.15);
    }
    if (ctxRef.current && ctxRef.current.state === 'running') {
      setTimeout(() => {
        ctxRef.current?.suspend().catch(() => {});
      }, 170);
    }
    setIsMusicEnabled(false);
  }, []);

  const startMusic = useCallback(async () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, ctx.currentTime);
        compressor.knee.setValueAtTime(18, ctx.currentTime);
        compressor.ratio.setValueAtTime(4, ctx.currentTime);
        compressor.attack.setValueAtTime(0.005, ctx.currentTime);
        compressor.release.setValueAtTime(0.15, ctx.currentTime);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);

        master.connect(compressor);
        compressor.connect(ctx.destination);

        ctxRef.current = ctx;
        masterGainRef.current = master;
      }

      if (ctxRef.current.state === 'suspended') {
        await ctxRef.current.resume();
      }

      const now = ctxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(volume * 0.9, now + 0.12);

      hasStartedAudioRef.current = true;
      triggerStep(ctxRef.current, masterGainRef.current);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        if (ctxRef.current && masterGainRef.current && ctxRef.current.state === 'running') {
          triggerStep(ctxRef.current, masterGainRef.current);
        }
      }, 234);

      setIsMusicEnabled(true);
    } catch {
      setIsMusicEnabled(false);
    }
  }, [triggerStep, volume]);

  // Auto-start Anthem on first user interaction when default-enabled
  useEffect(() => {
    const unlock = () => {
      if (enabledRef.current && !hasStartedAudioRef.current) {
        startMusic();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [startMusic]);

  const toggleMusic = useCallback(() => {
    if (isMusicEnabled && hasStartedAudioRef.current) {
      stopMusic();
    } else if (isMusicEnabled && !hasStartedAudioRef.current) {
      startMusic();
    } else {
      startMusic();
    }
  }, [isMusicEnabled, startMusic, stopMusic]);

  const cycleMusicMode = useCallback(() => {
    setMusicMode((prev) => (prev === 'anthem' ? 'drive' : prev === 'drive' ? 'chill' : 'anthem'));
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return { isMusicEnabled, toggleMusic, musicMode, cycleMusicMode, volume, setVolume };
}
