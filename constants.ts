
import { TimeOfDay, FocusStatus } from './types';

export const COLORS = {
  [FocusStatus.DEEP_FLOW]: '#34C759', // Apple Green
  [FocusStatus.STEADY]: '#FFCC00',   // Apple Yellow
  [FocusStatus.DISTRACTED]: '#FF3B30', // Apple Red
  PRIMARY: '#007AFF', // Apple Blue
  BACKGROUND: '#FBFBFD',
  TEXT: '#1D1D1F'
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
