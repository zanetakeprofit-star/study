
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Plus, Minus, Coffee, Brain } from 'lucide-react';
import { TimerMode, FocusStatus, FocusSession } from '../types';
import { formatTime, getTimeOfDay } from '../constants';
import EvaluationModal from './EvaluationModal';
import { saveSession } from '../services/storage';

const SOUNDS = {
  COMPLETION: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3', // Soft ding
  BREAK_START: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'  // Soft bubble/pop
};

const PERSISTENCE_KEY = 'focus_apple_active_timer';

const TimerView: React.FC = () => {
  const [mode, setMode] = useState<TimerMode>(TimerMode.CLASSIC);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(25 * 60);

  const playSound = (url: string) => {
    try {
      const audio = new Audio(url);
      audio.volume = 0.4;
      audio.play();
    } catch (e) {
      console.error("Audio play failed", e);
    }
  };

  // Helper to persist timer state for background continuity
  const persistState = useCallback((active: boolean, remaining: number, breakMode: boolean, total: number, timerMode: TimerMode) => {
    if (active) {
      const endTime = Date.now() + remaining * 1000;
      localStorage.setItem(PERSISTENCE_KEY, JSON.stringify({
        endTime,
        isBreak: breakMode,
        totalSeconds: total,
        mode: timerMode
      }));
    } else {
      localStorage.removeItem(PERSISTENCE_KEY);
    }
  }, []);

  const getInitialMinutes = useCallback((m: TimerMode, breakTime: boolean = false) => {
    if (breakTime) {
      if (m === TimerMode.CLASSIC) return 5;
      if (m === TimerMode.DEEP) return 10;
      return 5;
    }
    if (m === TimerMode.CLASSIC) return 25;
    if (m === TimerMode.DEEP) return 40;
    return customMinutes;
  }, [customMinutes]);

  const resetTimer = useCallback((newMode: TimerMode, isBreakMode: boolean = false) => {
    const mins = getInitialMinutes(newMode, isBreakMode);
    const seconds = mins * 60;
    setTimeLeft(seconds);
    setTotalSeconds(seconds);
    setIsActive(false);
    setIsBreak(isBreakMode);
    setMode(newMode);
    localStorage.removeItem(PERSISTENCE_KEY);
  }, [getInitialMinutes]);

  // Handle syncing from persisted state (for background/refresh)
  const syncFromBackground = useCallback(() => {
    const saved = localStorage.getItem(PERSISTENCE_KEY);
    if (saved) {
      const { endTime, isBreak: savedIsBreak, totalSeconds: savedTotal, mode: savedMode } = JSON.parse(saved);
      const remaining = Math.round((endTime - Date.now()) / 1000);
      
      setMode(savedMode);
      setTotalSeconds(savedTotal);
      setIsBreak(savedIsBreak);
      
      if (remaining > 0) {
        setTimeLeft(remaining);
        setIsActive(true);
      } else {
        // Finished while away
        setTimeLeft(0);
        setIsActive(false);
        if (!savedIsBreak) {
          setShowEvaluation(true);
        } else {
          resetTimer(savedMode, false);
        }
        localStorage.removeItem(PERSISTENCE_KEY);
      }
    }
  }, [resetTimer]);

  // Initial Sync and Visibility Listener
  useEffect(() => {
    syncFromBackground();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromBackground();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [syncFromBackground]);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          const next = prev - 1;
          if (next <= 0) {
            clearInterval(interval);
            return 0;
          }
          return next;
        });
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      setIsActive(false);
      localStorage.removeItem(PERSISTENCE_KEY);
      playSound(SOUNDS.COMPLETION);
      if (!isBreak) {
        setShowEvaluation(true);
      } else {
        resetTimer(mode, false);
      }
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isBreak, mode, resetTimer]);

  const toggleTimer = () => {
    const nextActive = !isActive;
    setIsActive(nextActive);
    persistState(nextActive, timeLeft, isBreak, totalSeconds, mode);
  };

  const handleEvaluationComplete = (status: FocusStatus) => {
    const session: FocusSession = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      duration: Math.round(totalSeconds / 60),
      mode: mode,
      period: getTimeOfDay(new Date()),
      status: status
    };
    saveSession(session);
    setShowEvaluation(false);
    
    setTimeout(() => {
      playSound(SOUNDS.BREAK_START);
      const breakMins = getInitialMinutes(mode, true);
      const breakSecs = breakMins * 60;
      setTimeLeft(breakSecs);
      setTotalSeconds(breakSecs);
      setIsBreak(true);
      setIsActive(true);
      persistState(true, breakSecs, true, breakSecs, mode);
    }, 500);
  };

  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="w-full max-w-md animate-scale-up">
      {/* Mode Selector */}
      <div className="flex gap-2 p-1.5 bg-gray-100/50 rounded-2xl mb-12">
        {Object.values(TimerMode).map((m) => (
          <button
            key={m}
            disabled={isActive}
            onClick={() => resetTimer(m, false)}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all ${
              mode === m 
              ? 'bg-white shadow-sm text-black scale-[1.02]' 
              : 'text-gray-400 hover:text-gray-700 disabled:opacity-50'
            }`}
          >
            {m === TimerMode.CUSTOM ? 'Custom' : m}
          </button>
        ))}
      </div>

      {/* Main Clock Card */}
      <div className="relative aspect-square w-full rounded-[48px] glass shadow-2xl shadow-black/5 flex items-center justify-center p-8 border border-white/40">
        <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="rgba(0,0,0,0.03)"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke={isBreak ? "#34C759" : "#1D1D1F"}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>

        <div className="text-center z-10">
          {!isBreak && mode === TimerMode.CUSTOM && !isActive ? (
            <div className="flex flex-col items-center gap-4">
              <div className="flex items-center gap-6">
                <button 
                  onClick={() => {
                    const next = Math.max(1, customMinutes - 1);
                    setCustomMinutes(next);
                    resetTimer(TimerMode.CUSTOM, false);
                  }}
                  className="w-12 h-12 rounded-full glass border border-gray-200 flex items-center justify-center hover:scale-110 active:scale-90 transition-all"
                >
                  <Minus className="w-6 h-6" />
                </button>
                <span className="text-7xl font-light tabular-nums tracking-tighter">{customMinutes}</span>
                <button 
                  onClick={() => {
                    const next = Math.min(120, customMinutes + 1);
                    setCustomMinutes(next);
                    resetTimer(TimerMode.CUSTOM, false);
                  }}
                  className="w-12 h-12 rounded-full glass border border-gray-200 flex items-center justify-center hover:scale-110 active:scale-90 transition-all"
                >
                  <Plus className="w-6 h-6" />
                </button>
              </div>
              <p className="text-gray-400 font-medium">Minutes</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="flex items-center gap-2 mb-2">
                {isBreak ? (
                  <Coffee className="w-5 h-5 text-green-500 animate-pulse" />
                ) : (
                  <Brain className="w-5 h-5 text-blue-500" />
                )}
                <span className={`text-xs font-bold tracking-[0.2em] uppercase ${isBreak ? 'text-green-500' : 'text-blue-500'}`}>
                  {isBreak ? 'Break Time' : 'Focus Session'}
                </span>
              </div>
              <h2 className="text-8xl font-light tabular-nums tracking-tighter text-[#1D1D1F]">
                {formatTime(timeLeft)}
              </h2>
              <p className="text-gray-400 mt-2 font-medium tracking-wide uppercase text-[10px]">
                {isActive ? (isBreak ? 'Enjoy your rest' : 'Keep Focusing') : 'Paused'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center items-center gap-8 mt-12">
        <button 
          onClick={() => resetTimer(mode, isBreak)}
          className="w-16 h-16 rounded-full glass flex items-center justify-center text-gray-400 hover:text-black hover:scale-110 active:scale-95 transition-all shadow-sm"
        >
          <RotateCcw className="w-6 h-6" />
        </button>

        <button 
          onClick={toggleTimer}
          className={`w-24 h-24 rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xl ${
            isActive 
            ? 'bg-[#1D1D1F] text-white' 
            : isBreak ? 'bg-[#34C759] text-white' : 'bg-[#007AFF] text-white'
          }`}
        >
          {isActive ? <Pause className="w-10 h-10 fill-current" /> : <Play className="w-10 h-10 fill-current ml-1" />}
        </button>

        <div className="w-16 h-16" />
      </div>

      {showEvaluation && <EvaluationModal onComplete={handleEvaluationComplete} />}
    </div>
  );
};

export default TimerView;
