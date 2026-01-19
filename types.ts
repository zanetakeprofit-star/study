
export enum FocusStatus {
  GRADE_A = '100 pts',
  GRADE_B = '80 pts',
  GRADE_C = '60 pts',
  GRADE_D = '40 pts'
}

export enum TimeOfDay {
  MORNING = 'Morning',
  AFTERNOON = 'Afternoon',
  EVENING = 'Evening'
}

export interface FocusSession {
  id: string;
  timestamp: string; // ISO string
  duration: number; // minutes
  mode: string;
  period: TimeOfDay;
  status: FocusStatus;
}

export enum TimerMode {
  CLASSIC = '25+5',
  DEEP = '40+10',
  CUSTOM = 'Custom'
}

export type View = 'timer' | 'analytics';
