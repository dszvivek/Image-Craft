/**
 * Custom React Hook Binding Canvas Element to PatternEngine
 */

import { useRef, useEffect, useState, useCallback } from 'react';
import { PatternEngine } from '../engine/PatternEngine';
import type { EngineConfig } from '../engine/PatternEngine';
import { loadSettings, saveSettings } from '../storage/ambientStorage';
import type { AmbientSettings } from '../storage/ambientStorage';
import '../patterns'; // ensure patterns register

export interface ModePreset {
  id: string;
  name: string;
  description: string;
  paletteId: string;
  patternId: string;
  intensity: number;
  speedMultiplier: number;
  timerMinutes?: number[];
}

export const MODES: Record<string, ModePreset> = {
  calm: {
    id: 'calm',
    name: 'Calm',
    description: 'Slow, organic flowing movement to unwind.',
    paletteId: 'lavender',
    patternId: 'aurora',
    intensity: 0.5,
    speedMultiplier: 0.6,
  },
  focus: {
    id: 'focus',
    name: 'Focus',
    description: 'Subtle ambient dark space for study & coding.',
    paletteId: 'deepspace',
    patternId: 'particlegalaxy',
    intensity: 0.3,
    speedMultiplier: 0.4,
    timerMinutes: [25, 45, 60],
  },
  break: {
    id: 'break',
    name: 'Break',
    description: 'Visual break session replacing stressful timers.',
    paletteId: 'ocean',
    patternId: 'ripples',
    intensity: 0.6,
    speedMultiplier: 0.8,
    timerMinutes: [2, 5, 10, 15],
  },
  sleep: {
    id: 'sleep',
    name: 'Sleep',
    description: 'Progressively darker & slower visual atmosphere.',
    paletteId: 'moonlight',
    patternId: 'gradientwaves',
    intensity: 0.2,
    speedMultiplier: 0.3,
    timerMinutes: [15, 30, 60],
  },
  ambient: {
    id: 'ambient',
    name: 'Ambient',
    description: 'Screen-saver living art for displays & tablets.',
    paletteId: 'cosmic',
    patternId: 'flowfield',
    intensity: 0.7,
    speedMultiplier: 1.0,
  },
  explore: {
    id: 'explore',
    name: 'Explore',
    description: 'Discover curated visual worlds and patterns.',
    paletteId: 'sunset',
    patternId: 'kaleidoscope',
    intensity: 0.8,
    speedMultiplier: 1.0,
  },
};

export function useAmbientEngine(initialMode = 'calm', initialSeed?: number) {
  const safeInitialMode = MODES[initialMode] ? initialMode : 'calm';
  const initialModePreset = MODES[safeInitialMode];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PatternEngine | null>(null);
  const [engine, setEngine] = useState<PatternEngine | null>(null);

  const [settings, setSettingsState] = useState<AmbientSettings>(() => {
    const saved = loadSettings();
    return {
      ...saved,
      patternId: initialModePreset.patternId,
      paletteId: initialModePreset.paletteId,
    };
  });
  const [activeMode, setActiveModeState] = useState<string>(safeInitialMode);
  const activeModeRef = useRef<string>(safeInitialMode);
  const [seed, setSeedState] = useState<number>(() =>
    initialSeed && !Number.isNaN(initialSeed)
      ? initialSeed
      : Math.floor(Math.random() * 89999999) + 10000000
  );
  const [isPaused, setIsPaused] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);

  const initialConfigRef = useRef({
    mode: safeInitialMode,
    paletteId: initialModePreset.paletteId,
    patternId: initialModePreset.patternId,
    seed,
    speedMultiplier: initialModePreset.speedMultiplier * settings.speedMultiplier,
    intensity: initialModePreset.intensity,
    reducedMotion: settings.reducedMotion,
    subtleInteraction: settings.subtleInteraction,
    sceneDuration: settings.sceneDuration,
  });

  // Initialize engine instance once
  useEffect(() => {
    const initCfg = initialConfigRef.current;

    // Detect prefers-reduced-motion OS setting
    const reducedMotionQuery = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    const isSystemReducedMotion = reducedMotionQuery ? reducedMotionQuery.matches : false;

    const engineConfig: Partial<EngineConfig> = {
      ...initCfg,
      reducedMotion: initCfg.reducedMotion || isSystemReducedMotion,
    };

    const instance = new PatternEngine(engineConfig);
    engineRef.current = instance;
    setEngine(instance);

    let lastWholeSecond = -1;
    instance.setOnTick((seconds) => {
      const whole = Math.floor(seconds);
      if (whole !== lastWholeSecond) {
        lastWholeSecond = whole;
        setElapsedTime(whole);
      }
    });

    instance.setOnPatternChange((patternId) => {
      setSettingsState((prev) => (prev.patternId === patternId ? prev : { ...prev, patternId }));
    });

    if (canvasRef.current) {
      instance.attachCanvas(canvasRef.current);
    }

    const handleResize = () => {
      instance.resize();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      instance.destroy();
      engineRef.current = null;
      setEngine(null);
    };
  }, []);

  const updateSettings = useCallback((newPartial: Partial<AmbientSettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newPartial };
      saveSettings(updated);
      if (engineRef.current) {
        const modePreset = MODES[activeModeRef.current] || MODES.calm;
        engineRef.current.setConfig({
          speedMultiplier: modePreset.speedMultiplier * updated.speedMultiplier,
          paletteId: updated.paletteId,
          patternId: updated.patternId,
          reducedMotion: updated.reducedMotion,
          subtleInteraction: updated.subtleInteraction,
          sceneDuration: updated.sceneDuration,
        });
      }
      return updated;
    });
  }, []);

  const changeMode = useCallback((modeId: string) => {
    const preset = MODES[modeId] || MODES.calm;
    activeModeRef.current = preset.id;
    setActiveModeState(preset.id);
    setSettingsState((prev) => {
      const updated = {
        ...prev,
        patternId: preset.patternId,
        paletteId: preset.paletteId,
      };
      if (engineRef.current) {
        engineRef.current.setConfig({
          mode: preset.id,
          paletteId: preset.paletteId,
          patternId: preset.patternId,
          intensity: preset.intensity,
          speedMultiplier: preset.speedMultiplier * updated.speedMultiplier,
        });
      }
      return updated;
    });
  }, []);

  const changeSeed = useCallback((newSeed: number) => {
    setSeedState(newSeed);
    if (engineRef.current) {
      engineRef.current.setConfig({ seed: newSeed });
    }
  }, []);

  const changePattern = useCallback((patternId: string) => {
    setSettingsState((prev) => ({ ...prev, patternId }));
    if (engineRef.current) {
      engineRef.current.switchPattern(patternId);
    }
  }, []);

  const changePalette = useCallback((paletteId: string) => {
    setSettingsState((prev) => ({ ...prev, paletteId }));
    if (engineRef.current) {
      engineRef.current.setConfig({ paletteId });
    }
  }, []);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => {
      const next = !prev;
      if (engineRef.current) {
        engineRef.current.setPaused(next);
      }
      return next;
    });
  }, []);

  const nextScene = useCallback(() => {
    const newSeed = Math.floor(Math.random() * 89999999) + 10000000;
    changeSeed(newSeed);
  }, [changeSeed]);

  return {
    canvasRef,
    engine,
    settings,
    updateSettings,
    activeMode,
    changeMode,
    seed,
    changeSeed,
    changePattern,
    changePalette,
    isPaused,
    togglePause,
    nextScene,
    elapsedTime,
  };
}
