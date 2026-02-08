import { Subject, Category, ScheduleBlock } from './types';

export const SUBJECTS: Subject[] = ['Biology', 'Physics', 'Chemistry', 'Math', 'Literature', 'Online Class', 'General'];

export const PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

export const CATEGORY_COLORS: Record<Category, string> = {
  Study: 'text-blue-400 border-blue-400 bg-blue-400/10',
  Deen: 'text-emerald-400 border-emerald-400 bg-emerald-400/10',
  Rest: 'text-slate-400 border-slate-400 bg-slate-400/10',
  Waste: 'text-rose-400 border-rose-400 bg-rose-400/10',
  Routine: 'text-amber-400 border-amber-400 bg-amber-400/10',
  Exam: 'text-rose-500 border-rose-500 bg-rose-500/10',
  Sleep: 'text-slate-600 border-slate-600 bg-slate-600/10'
};

export const SUBJECT_COLORS: Record<Subject, string> = {
  Biology: '#60a5fa',
  Physics: '#818cf8',
  Chemistry: '#f472b6',
  Math: '#fbbf24',
  Literature: '#a78bfa',
  'Online Class': '#2dd4bf',
  General: '#94a3b8'
};

export const DEFAULT_SCHEDULE: ScheduleBlock[] = [
  // Morning Block
  { id: 'm1', startTime: '05:30', endTime: '05:35', title: 'Wake up 🌅', category: 'Routine' },
  { id: 'm2', startTime: '05:30', endTime: '06:00', title: 'Fajr Prayer 🕋', category: 'Deen' },
  { id: 'm3', startTime: '06:00', endTime: '06:30', title: 'Exercise 🏃‍♂️', category: 'Routine' },
  { id: 'm4', startTime: '06:30', endTime: '06:45', title: 'Refresh ☕', category: 'Routine' },
  
  // Biology Deep Study (5 Pomodoros: 25+5)
  { id: 'b1', startTime: '06:45', endTime: '07:10', title: 'Bio Pomo 1 🧬', category: 'Study', subject: 'Biology' },
  { id: 'b2', startTime: '07:15', endTime: '07:40', title: 'Bio Pomo 2 🧬', category: 'Study', subject: 'Biology' },
  { id: 'b3', startTime: '07:45', endTime: '08:15', title: 'Bio Pomo 3 🧬', category: 'Study', subject: 'Biology' },
  { id: 'b4', startTime: '08:20', endTime: '08:50', title: 'Bio Pomo 4 🧬', category: 'Study', subject: 'Biology' },
  { id: 'b5', startTime: '08:55', endTime: '10:00', title: 'Bio Pomo 5 🧬', category: 'Study', subject: 'Biology' },
  
  // Break Fast (UPDATED TIME)
  { id: 'bf1', startTime: '10:05', endTime: '10:40', title: 'Break Fast 🍳', category: 'Routine' },

  // Online Class (10:45 - 12:50)
  { id: 'oc1', startTime: '10:45', endTime: '11:15', title: 'OC Pomo 1 💻', category: 'Study', subject: 'Online Class' },
  { id: 'oc2', startTime: '11:20', endTime: '11:50', title: 'OC Pomo 2 💻', category: 'Study', subject: 'Online Class' },
  { id: 'oc3', startTime: '11:55', endTime: '12:25', title: 'OC Pomo 3 💻', category: 'Study', subject: 'Online Class' },
  { id: 'oc4', startTime: '12:30', endTime: '12:50', title: 'OC Revision 📝', category: 'Study', subject: 'Online Class' },
  
  // Midday Reset
  { id: 'md1', startTime: '12:50', endTime: '14:30', title: 'Bath + Dhuhr + Lunch 🚿', category: 'Deen' },
  
  // Exam
  { id: 'ex1', startTime: '14:30', endTime: '15:30', title: 'Exam Prep 📚', category: 'Study', subject: 'General' },
  { id: 'ex2', startTime: '15:30', endTime: '16:30', title: 'Main Exam ✍️', category: 'Exam' },
  
  // Evening
  { id: 'ev1', startTime: '16:45', endTime: '18:50', title: 'Rest / Family 🏡', category: 'Rest' },
  
  // Physics / Chemistry (4 slots)
  { id: 'pc1', startTime: '19:00', endTime: '19:30', title: 'Phy/Chem Slot 1 🧪', category: 'Study', subject: 'Physics' },
  { id: 'pc2', startTime: '19:35', endTime: '20:05', title: 'Phy/Chem Slot 2 🧪', category: 'Study', subject: 'Physics' },
  { id: 'pc3', startTime: '20:10', endTime: '20:40', title: 'Phy/Chem Slot 3 🧪', category: 'Study', subject: 'Chemistry' },
  { id: 'pc4', startTime: '20:45', endTime: '21:15', title: 'Phy/Chem Slot 4 🧪', category: 'Study', subject: 'Chemistry' },
  
  // Dinner & Esa Prayer (UPDATED TIME)
  { id: 'dep1', startTime: '21:16', endTime: '21:55', title: 'Dinner & Esa Prayer 🍽️🕋', category: 'Routine' },

  // Night
  { id: 'nt1', startTime: '22:00', endTime: '23:30', title: 'Math Focus 📐', category: 'Study', subject: 'Math' },
  
  // Sleep
  { id: 'sl1', startTime: '23:30', endTime: '05:30', title: 'Deep Sleep 💤', category: 'Sleep' }
];