
import { FocusSession } from '../types';

const STORAGE_KEY = 'focus_apple_sessions';

export const saveSession = (session: FocusSession) => {
  const existing = getSessions();
  const updated = [session, ...existing];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getSessions = (): FocusSession[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

export const exportToCSV = (sessions: FocusSession[]) => {
  if (sessions.length === 0) return;

  const headers = ['Timestamp', 'Duration (min)', 'Mode', 'Period', 'Status'];
  const rows = sessions.map(s => [
    s.timestamp,
    s.duration.toString(),
    s.mode,
    s.period,
    s.status
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(e => e.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `focus_apple_data_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
