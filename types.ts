
export enum FocusStatus {
  DEEP_FLOW = 'Deep Flow',
  STEADY = 'Steady',
  DISTRACTED = 'Distracted'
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
