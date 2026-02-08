
export type Category = 'Study' | 'Deen' | 'Rest' | 'Waste' | 'Routine' | 'Exam' | 'Sleep';

export type Subject = 'Biology' | 'Physics' | 'Chemistry' | 'Math' | 'Literature' | 'Online Class' | 'General';

export type NamazStatus = 'Jamaat' | 'OnTime' | 'Late' | 'Missed';

export type CompletionType = 'completed' | 'partial' | 'missed' | 'pending' | 'active' | 'time_pending';

export interface ScheduleBlock {
  id: string;
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
  category: Category;
  title: string;
  subject?: Subject;
  description?: string;
}

/**
 * The Primary Truth: An instance of a schedule block for a specific date.
 * All tracking and completion data must be attached to this.
 */
export interface DailyBlockInstance {
  instanceId: string; // blockId_YYYY-MM-DD
  blockId: string;
  date: string;       // YYYY-MM-DD
  title: string;
  category: Category;
  subject?: Subject;
  startTime: string;
  endTime: string;
  plannedSeconds: number;
  actualSeconds: number;
  completed: boolean;
  completionType: CompletionType;
  focusScore: number;
  manualOverride: boolean; // Protects user-set state from automation
}

export interface TimeSlice {
  id: string;
  timestamp: number;
  blockId: string;    
  category: Category;
  subject?: Subject;
  isFocused: boolean;
  isWaste: boolean;
}

export interface NamazEntry {
  date: string; 
  fajr: NamazStatus;
  dhuhr: NamazStatus;
  asr: NamazStatus;
  maghrib: NamazStatus;
  isha: NamazStatus;
}

export interface QuranEntry {
  id: string;
  date: string;
  surah: string;
  ayahCount: number;
  seconds: number;
  type: 'New' | 'Revision';
}

export interface HadithEntry {
  id: string;
  date: string;
  book: string;
  topic: string;
  rating: number; 
  seconds: number;
  count?: number; 
}

export interface ExamEntry {
  id: string;
  date: string;
  subject: Subject;
  marks: number; 
}
