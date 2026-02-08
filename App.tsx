
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar, BarChart3, Moon, 
  FileText, Compass, Zap,
  Facebook, Instagram, Github
} from 'lucide-react';
import { NamazEntry, ScheduleBlock, QuranEntry, HadithEntry, ExamEntry, DailyBlockInstance, CompletionType } from './types';
import { DEFAULT_SCHEDULE } from './constants';
import CalendarView from './components/CalendarView';
import IslamicReport from './components/IslamicReport';
import SubjectAnalytics from './components/SubjectAnalytics';
import MonthlyReport from './components/MonthlyReport';
import SystemIntelligence from './components/SystemIntelligence';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'cal' | 'study' | 'deen' | 'rep' | 'guide'>('cal');
  const today = new Date().toISOString().split('T')[0];
  
  const [blockInstances, setBlockInstances] = useState<DailyBlockInstance[]>(() => {
    const saved = localStorage.getItem('ritual_block_instances_v5');
    return saved ? JSON.parse(saved) : [];
  });

  const [namaz, setNamaz] = useState<NamazEntry[]>(() => {
    const saved = localStorage.getItem('ritual_namaz_v5');
    return saved ? JSON.parse(saved) : [];
  });
  const [quran, setQuran] = useState<QuranEntry[]>(() => {
    const saved = localStorage.getItem('ritual_quran_v5');
    return saved ? JSON.parse(saved) : [];
  });
  const [hadith, setHadith] = useState<HadithEntry[]>(() => {
    const saved = localStorage.getItem('ritual_hadith_v5');
    return saved ? JSON.parse(saved) : [];
  });
  const [exams, setExams] = useState<ExamEntry[]>(() => {
    const saved = localStorage.getItem('ritual_exams_v5');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const todayObj = new Date();
    const batchInstances: DailyBlockInstance[] = [];
    
    for (let i = 0; i < 31; i++) {
      const d = new Date(todayObj);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const existing = blockInstances.filter(bi => bi.date === dateStr);
      if (existing.length === 0) {
        DEFAULT_SCHEDULE.forEach(block => {
          const [sh, sm] = block.startTime.split(':').map(Number);
          const [eh, em] = block.endTime.split(':').map(Number);
          let duration = ((eh * 3600 + em * 60) - (sh * 3600 + sm * 60));
          if (duration < 0) duration += 24 * 3600;

          batchInstances.push({
            instanceId: `${block.id}_${dateStr}`,
            blockId: block.id,
            date: dateStr,
            title: block.title,
            category: block.category,
            subject: block.subject,
            startTime: block.startTime,
            endTime: block.endTime,
            plannedSeconds: duration,
            actualSeconds: 0,
            completed: false,
            completionType: 'time_pending', 
            focusScore: 0,
            manualOverride: false
          });
        });
      }
    }
    
    if (batchInstances.length > 0) {
      setBlockInstances(prev => [...prev, ...batchInstances]);
    }
  }, [blockInstances]);

  // Unified State Machine Automation
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const nowH = now.getHours();
      const nowM = now.getMinutes();
      const currentDec = nowH + nowM / 60;
      
      setBlockInstances(prev => {
        let changed = false;
        const next = prev.map(bi => {
          if (bi.date !== today || bi.manualOverride) return bi;

          const [sh, sm] = bi.startTime.split(':').map(Number);
          const [eh, em] = bi.endTime.split(':').map(Number);
          let startDec = sh + sm / 60;
          let endDec = eh + em / 60;
          if (endDec < startDec) endDec += 24;

          let newType: CompletionType = bi.completionType;

          if (currentDec < startDec) {
            newType = 'time_pending';
          } else if (currentDec >= startDec && currentDec < endDec) {
            newType = 'active';
          } else if (currentDec >= endDec) {
            // Only move to pending if the user hasn't explicitly set it to completed/missed
            newType = 'pending';
          }

          if (newType !== bi.completionType) {
            changed = true;
            return { ...bi, completionType: newType };
          }
          return bi;
        });
        return changed ? next : prev;
      });
    }, 10000); // Check every 10s for responsive state updates
    return () => clearInterval(interval);
  }, [today]);

  useEffect(() => localStorage.setItem('ritual_block_instances_v5', JSON.stringify(blockInstances)), [blockInstances]);
  useEffect(() => localStorage.setItem('ritual_namaz_v5', JSON.stringify(namaz)), [namaz]);
  useEffect(() => localStorage.setItem('ritual_quran_v5', JSON.stringify(quran)), [quran]);
  useEffect(() => localStorage.setItem('ritual_hadith_v5', JSON.stringify(hadith)), [hadith]);
  useEffect(() => localStorage.setItem('ritual_exams_v5', JSON.stringify(exams)), [exams]);

  const updateBlockStatus = useCallback((blockId: string, date: string, type: CompletionType) => {
    setBlockInstances(prev => prev.map(bi => {
      if (bi.blockId === blockId && bi.date === date) {
        let actual = 0;
        if (type === 'completed') actual = bi.plannedSeconds;
        else if (type === 'partial') actual = bi.plannedSeconds * 0.5;
        
        return { 
          ...bi, 
          completionType: type,
          completed: type === 'completed',
          actualSeconds: actual,
          focusScore: type === 'completed' ? 90 : type === 'partial' ? 50 : 0,
          manualOverride: true 
        };
      }
      return bi;
    }));
  }, []);

  const updateNamaz = (entry: NamazEntry) => {
    setNamaz(prev => {
      const idx = prev.findIndex(n => n.date === entry.date);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = entry;
        return next;
      }
      return [...prev, entry];
    });
  };

  const handleUpdateQuran = (ayahs: number) => {
    setQuran(prev => {
      const idx = prev.findIndex(q => q.date === today);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], ayahCount: ayahs };
        return next;
      }
      return [...prev, { id: crypto.randomUUID(), date: today, surah: 'Daily Entry', ayahCount: ayahs, seconds: 0, type: 'New' }];
    });
  };

  const handleUpdateHadith = (count: number) => {
    setHadith(prev => {
      const idx = prev.findIndex(h => h.date === today);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], count: count }; 
        return next;
      }
      return [...prev, { id: crypto.randomUUID(), date: today, book: 'Daily Log', topic: 'Daily Hadith', rating: 5, seconds: 0, count: count }];
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-slate-100 selection:bg-indigo-500/30 overflow-x-hidden">
      <nav className="hidden md:flex w-64 border-r border-white/5 flex-col bg-slate-900/40 backdrop-blur-xl z-50">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">LifeOS</span>
        </div>
        
        <div className="flex-1 px-4 space-y-1 mt-4">
          <NavButton active={activeTab === 'cal'} onClick={() => setActiveTab('cal')} icon={<Calendar size={20}/>} label="Routine" />
          <NavButton active={activeTab === 'study'} onClick={() => setActiveTab('study')} icon={<BarChart3 size={20}/>} label="Analytics" />
          <NavButton active={activeTab === 'deen'} onClick={() => setActiveTab('deen')} icon={<Moon size={20}/>} label="Spiritual" />
          <NavButton active={activeTab === 'rep'} onClick={() => setActiveTab('rep')} icon={<FileText size={20}/>} label="Registers" />
          <NavButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} icon={<Compass size={20}/>} label="Guide" />
        </div>

        <div className="p-8 border-t border-white/5 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
          Automated Authority Active
        </div>
      </nav>

      <main className="flex-1 relative flex flex-col overflow-y-auto pb-16 md:pb-0 scroll-smooth">
        <div className="p-4 md:p-12 max-w-6xl mx-auto flex-1 w-full overflow-x-hidden">
          {activeTab === 'cal' && <CalendarView schedule={DEFAULT_SCHEDULE} instances={blockInstances} onUpdateStatus={updateBlockStatus} />}
          {activeTab === 'study' && <SubjectAnalytics instances={blockInstances} exams={exams} namaz={namaz} quran={quran} hadith={hadith} />}
          {activeTab === 'deen' && (
            <IslamicReport 
              namaz={namaz} 
              quran={quran} 
              hadith={hadith} 
              onUpdateNamaz={updateNamaz} 
              onUpdateQuran={handleUpdateQuran}
              onUpdateHadith={handleUpdateHadith}
              onAddQuran={(q) => setQuran(p => [...p, q])} 
              onAddHadith={(h) => setHadith(p => [...p, h])} 
            />
          )}
          {activeTab === 'rep' && <MonthlyReport instances={blockInstances} namaz={namaz} exams={exams} quran={quran} hadith={hadith} />}
          {activeTab === 'guide' && <SystemIntelligence instances={blockInstances} namaz={namaz} quran={quran} hadith={hadith} />}
        </div>
        
        <footer className="w-full bg-slate-900/40 backdrop-blur-md border-t border-white/5 py-6 px-8 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-[11px] font-medium">
          <div className="order-2 md:order-1 flex items-center gap-4">
            <div className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-blue-600 rounded-full blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative w-9 h-9 rounded-full border border-white/10 overflow-hidden bg-slate-800">
                <img 
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Nouruz" 
                  alt="Nouruz Ahmed" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-slate-300 font-bold text-xs">Nouruz Ahmed</span>
              <span className="text-[9px] uppercase tracking-tighter text-slate-600 font-black">Performance Strategist</span>
            </div>
          </div>
          
          <div className="order-1 md:order-2 text-center">
            <div className="px-4 py-1.5 bg-white/5 rounded-full border border-white/5 uppercase tracking-[0.2em] font-black text-[9px] text-slate-500">
              Calendar System V5 <span className="text-indigo-500/50 mx-1">•</span> Performance Registry
            </div>
          </div>

          <div className="order-3 flex items-center gap-6">
            <a href="https://www.facebook.com/nouruzahmed/" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-blue-500 hover:bg-blue-500/10 transition-all">
              <Facebook size={18} />
            </a>
            <a href="https://instagram.com/nouruz_ahmed" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition-all">
              <Instagram size={18} />
            </a>
            <a href="https://github.com/nouruzahmed" target="_blank" rel="noopener noreferrer" className="p-2 bg-white/5 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-all">
              <Github size={18} />
            </a>
          </div>
        </footer>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-900/90 backdrop-blur-xl border-t border-white/5 flex justify-around items-center z-50 px-2">
        <MobTab active={activeTab === 'cal'} onClick={() => setActiveTab('cal')} icon={<Calendar size={20}/>} />
        <MobTab active={activeTab === 'study'} onClick={() => setActiveTab('study')} icon={<BarChart3 size={20}/>} />
        <MobTab active={activeTab === 'deen'} onClick={() => setActiveTab('deen')} icon={<Moon size={20}/>} />
        <MobTab active={activeTab === 'rep'} onClick={() => setActiveTab('rep')} icon={<FileText size={20}/>} />
      </nav>
    </div>
  );
};

const NavButton = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-200 group ${active ? 'bg-indigo-500/10 text-indigo-400 shadow-[inset_0_0_0_1px_rgba(99,102,241,0.2)]' : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'}`}>
    <span className={`${active ? 'text-indigo-400' : 'group-hover:scale-110 transition-transform'}`}>{icon}</span>
    <span className="font-semibold">{label}</span>
  </button>
);

const MobTab = ({ active, onClick, icon }: any) => (
  <button onClick={onClick} className={`p-3 rounded-xl transition-all ${active ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-500'}`}>
    {icon}
  </button>
);

export default App;
