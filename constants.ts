
import { TimeOfDay, FocusStatus } from './types';

export const COLORS = {
  [FocusStatus.GRADE_A]: '#34C759', // Apple Green
  [FocusStatus.GRADE_B]: '#007AFF', // Apple Blue
  [FocusStatus.GRADE_C]: '#FFCC00', // Apple Yellow
  [FocusStatus.GRADE_D]: '#FF3B30', // Apple Red
  PRIMARY: '#007AFF',
  BACKGROUND: '#FBFBFD',
  TEXT: '#1D1D1F'
};

export const GRADE_SCORES: Record<FocusStatus, number> = {
  [FocusStatus.GRADE_A]: 100,
  [FocusStatus.GRADE_B]: 80,
  [FocusStatus.GRADE_C]: 60,
  [FocusStatus.GRADE_D]: 40,
};

export const getTimeOfDay = (date: Date): TimeOfDay => {
  const hour = date.getHours();
  if (hour >= 6 && hour < 12) return TimeOfDay.MORNING;
  if (hour >= 12 && hour < 18) return TimeOfDay.AFTERNOON;
  return TimeOfDay.EVENING;
};

export const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

/**
 * Calculates the Focus Efficiency Index (FEI).
 * Formula: (Σ Session Duration * Session Score) / (Σ Session Duration)
 * Represents the weighted quality of study time.
 */
export const calculateEfficiency = (sessions: {duration: number, status: FocusStatus}[]): number => {
  if (sessions.length === 0) return 0;
  const totalWeightedScore = sessions.reduce((acc, s) => acc + (s.duration * GRADE_SCORES[s.status]), 0);
  const totalDuration = sessions.reduce((acc, s) => acc + s.duration, 0);
  return Math.round(totalWeightedScore / totalDuration);
};
