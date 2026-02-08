
import React, { useMemo, useState } from 'react';
import { 
  BarChart3, CheckCircle2, Circle, AlertCircle, Clock, 
  Calendar as CalIcon, TrendingUp, Zap, Target, Flame, 
  Activity, PieChart, Moon, Award, TrendingDown,
  LayoutGrid, List, BookOpen, Star
} from 'lucide-react';
import { ExamEntry, DailyBlockInstance, Category, NamazEntry, NamazStatus, QuranEntry, HadithEntry } from '../types';
import { DEFAULT_SCHEDULE, PRAYERS } from '../constants';

interface SubjectAnalyticsProps {
  exams: ExamEntry[];
  instances: DailyBlockInstance[];
  namaz: NamazEntry[];
  quran: QuranEntry[];
  hadith: HadithEntry[];
}

type ViewMode = 'daily' | 'weekly' | 'monthly' | 'exams' | 'spiritual';

const format12h = (timeStr: string) => {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${h}:${m} ${ampm}`;
};

const SubjectAnalytics: React.FC<SubjectAnalyticsProps> = ({ exams, instances, namaz, quran, hadith }) => {
  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const today = new Date().toISOString().split('T')[0];

  const getDaysInRange = (days: number) => {
    const range = [];
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      range.push(d.toISOString().split('T')[0]);
    }
    return range.reverse();
  };

  const last7Days = useMemo(() => getDaysInRange(7), []);
  const last30Days = useMemo(() => getDaysInRange(30), []);

  const streaks = useMemo(() => {
    const streakMap: Record<string, number> = {};
    DEFAULT_SCHEDULE.forEach(block => {
      let count = 0;
      const sortedInstances = instances
        .filter(i => i.blockId === block.id)
        .sort((a, b) => b.date.localeCompare(a.date));
      
      for (const inst of sortedInstances) {
        if (inst.completed) count++;
        else if (inst.date === today) continue;
        else break;
      }
      streakMap[block.id] = count;
    });
    return streakMap;
  }, [instances, today]);

  const categoryStats = useMemo(() => {
    const cats: Category[] = ['Study', 'Deen', 'Rest', 'Exam', 'Sleep', 'Routine'];
    const data: Record<Category, number> = {} as any;
    cats.forEach(c => data[c] = 0);
    
    instances.filter(i => last30Days.includes(i.date)).forEach(i => {
      data[i.category] += i.actualSeconds;
    });
    
    const totalActual = Object.values(data).reduce((a, b) => a + b, 0);
    return cats.map(c => ({ 
      name: c, 
      value: totalActual > 0 ? (data[c] / totalActual) * 100 : 0,
      hours: (data[c] / 3600).toFixed(1)
    }));
  }, [instances, last30Days]);

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-500 w-full overflow-hidden">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
            <TrendingUp className="text-indigo-500" /> Performance Audit
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Routine Intelligence & Consistency Analytics</p>
        </div>
        
        <div className="flex bg-slate-900 p-1 rounded-xl border border-white/5 overflow-x-auto custom-scrollbar w-full md:w-auto">
          {(['daily', 'weekly', 'monthly', 'spiritual', 'exams'] as ViewMode[]).map(mode => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`flex-1 md:flex-none px-4 py-2 rounded-lg text-xs font-bold transition-all capitalize whitespace-nowrap ${
                viewMode === mode ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </header>

      {viewMode === 'daily' && <DailyView todayInstances={instances.filter(i => i.date === today)} todayNamaz={namaz.find(n => n.date === today)} />}
      {viewMode === 'weekly' && <WeeklyView streaks={streaks} instances={instances} last7Days={last7Days} namaz={namaz} />}
      {viewMode === 'monthly' && <MonthlyView last30Days={last30Days} categoryStats={categoryStats} instances={instances} namaz={namaz} />}
      {viewMode === 'spiritual' && <SpiritualDeepDive namaz={namaz} last30Days={last30Days} quran={quran} hadith={hadith} />}
      {viewMode === 'exams' && <ExamView instances={instances} exams={exams} />}
    </div>
  );
};

const DailyView = ({ todayInstances, todayNamaz }: any) => {
  const completed = todayInstances.filter((i: any) => i.completed).length;
  const pending = todayInstances.filter((i: any) => i.completionType === 'pending').length;
  const active = todayInstances.filter((i: any) => i.completionType === 'active').length;
  const timePending = todayInstances.filter((i: any) => i.completionType === 'time_pending').length;
  
  // Total auditable tasks: Those that have either passed or are currently active
  const auditableCount = todayInstances.length - timePending;
  const rate = auditableCount > 0 ? (completed / auditableCount * 100).toFixed(0) : '0';

  const statusColors: Record<NamazStatus, string> = {
    Jamaat: 'text-emerald-400',
    OnTime: 'text-blue-400',
    Late: 'text-amber-400',
    Missed: 'text-rose-400'
  };

  return (
    <div className="space-y-8">
      <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 md:p-10 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
           <h2 className="text-xl font-bold flex items-center gap-2 text-indigo-400"><CheckCircle2 /> Daily Adherence</h2>
           <div className="flex flex-wrap items-center gap-3">
             {active > 0 && (
               <div className="flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                 <Zap size={10} className="text-indigo-500" />
                 <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{active} Active</span>
               </div>
             )}
             {pending > 0 && (
               <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full animate-pulse">
                 <Clock size={10} className="text-amber-500" />
                 <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{pending} Pending Audit</span>
               </div>
             )}
             <div className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em]">{rate}% Core Score</div>
           </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {todayInstances.map((bi: any) => (
            <div key={bi.instanceId} className={`p-5 rounded-2xl border transition-all ${
              bi.completionType === 'completed' ? 'bg-emerald-500/5 border-emerald-500/20 shadow-lg' : 
              bi.completionType === 'partial' ? 'bg-blue-500/5 border-blue-500/20' : 
              bi.completionType === 'active' ? 'bg-indigo-500/10 border-indigo-500/30' :
              bi.completionType === 'pending' ? 'bg-amber-500/5 border-amber-500/30' : 
              'bg-slate-950/40 border-white/5 opacity-50'
            }`}>
              <div className="text-xs font-black text-slate-200 mb-1 truncate">{bi.title}</div>
              <div className="text-[10px] font-mono text-slate-600 mb-4">{format12h(bi.startTime)} - {format12h(bi.endTime)}</div>
              <div className={`text-[8px] font-black uppercase tracking-widest inline-block px-2 py-0.5 rounded-full ${
                bi.completionType === 'completed' ? 'bg-emerald-500/20 text-emerald-400' : 
                bi.completionType === 'partial' ? 'bg-blue-500/20 text-blue-400' : 
                bi.completionType === 'active' ? 'bg-indigo-500/20 text-indigo-400' :
                bi.completionType === 'pending' ? 'bg-amber-500/20 text-amber-500' : 
                bi.completionType === 'time_pending' ? 'bg-white/5 text-slate-600' : 'bg-rose-500/20 text-rose-400'
              }`}>
                {bi.completionType.replace('_', ' ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 md:p-10 shadow-xl">
        <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-emerald-400"><Moon size={20}/> Deen Registry (Today)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {PRAYERS.map(p => {
            const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
            const status = todayNamaz?.[key] || 'Missed';
            return (
              <div key={p} className="p-4 bg-slate-950 rounded-2xl border border-white/5 text-center">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{p}</div>
                <div className={`text-xs font-bold ${statusColors[status as NamazStatus] || 'text-slate-500'}`}>{status}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

const WeeklyView = ({ streaks, instances, last7Days, namaz }: any) => {
  const weeklyNamazStats = useMemo(() => {
    const stats: Record<string, Record<NamazStatus, number>> = {};
    PRAYERS.forEach(p => {
      stats[p] = { Jamaat: 0, OnTime: 0, Late: 0, Missed: 0 };
    });

    namaz.filter((n: any) => last7Days.includes(n.date)).forEach((n: any) => {
      PRAYERS.forEach(p => {
        const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
        const status = n[key] as NamazStatus;
        if (status) stats[p][status]++;
      });
    });
    return stats;
  }, [namaz, last7Days]);

  return (
    <div className="space-y-8">
      <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 md:p-10 overflow-x-auto shadow-2xl custom-scrollbar">
        <h2 className="text-xl font-bold mb-10 text-indigo-400 flex items-center gap-2"><Flame size={20} /> Continuity Streaks</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {DEFAULT_SCHEDULE.map(block => (
            <div key={block.id} className="p-6 bg-slate-950 rounded-2xl border border-white/5 flex items-center justify-between">
              <div className="text-xs font-bold text-slate-400 truncate pr-2">{block.title}</div>
              <div className="flex items-center gap-1.5 text-amber-500 font-black">
                <Flame size={14} fill="currentColor" /> {streaks[block.id] || 0}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-6 md:p-10 shadow-xl">
        <h2 className="text-xl font-bold mb-10 text-emerald-400 flex items-center gap-2"><Activity size={20} /> Spiritual Alignment (7D)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {PRAYERS.map(p => (
            <div key={p} className="space-y-4">
              <div className="text-xs font-black text-slate-200 uppercase tracking-widest text-center">{p}</div>
              <div className="flex flex-col gap-1.5">
                {(['Jamaat', 'OnTime', 'Late', 'Missed'] as NamazStatus[]).map(status => {
                  const count = weeklyNamazStats[p][status];
                  const pct = (count / 7) * 100;
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold text-slate-500">
                        <span>{status}</span>
                        <span>{count}</span>
                      </div>
                      <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-1000 ${
                            status === 'Jamaat' ? 'bg-emerald-500' : 
                            status === 'OnTime' ? 'bg-blue-500' : 
                            status === 'Late' ? 'bg-amber-500' : 'bg-rose-500'
                          }`} 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const MonthlyView = ({ last30Days, categoryStats, instances, namaz }: any) => {
  const monthlyJamaatAvg = useMemo(() => {
    let totalJamaat = 0;
    let totalPossible = last30Days.length * 5;
    
    namaz.filter((n: any) => last30Days.includes(n.date)).forEach((n: any) => {
      PRAYERS.forEach(p => {
        const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
        if (n[key] === 'Jamaat') totalJamaat++;
      });
    });
    return totalPossible > 0 ? (totalJamaat / totalPossible * 100).toFixed(1) : '0';
  }, [namaz, last30Days]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 bg-slate-900 border border-white/5 rounded-[2rem] p-8 md:p-12 shadow-2xl">
          <h2 className="text-2xl font-black mb-12 text-indigo-400 flex items-center gap-3"><PieChart /> Balanced Output (30D)</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
            {categoryStats.map((cat: any) => (
              <div key={cat.name} className="flex flex-col items-center">
                <div className="relative w-20 h-20 md:w-24 md:h-24 flex items-center justify-center mb-6">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-950" />
                    <circle cx="50%" cy="50%" r="40%" stroke="currentColor" strokeWidth="6" fill="transparent" 
                      strokeDasharray={`${cat.value * 2.51}, 251`} 
                      className="text-indigo-500" 
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute font-black text-xs text-white">{cat.value.toFixed(0)}%</span>
                </div>
                <div className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">{cat.name}</div>
                <div className="text-xs font-mono text-indigo-400 font-bold">{cat.hours}h</div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-emerald-600 rounded-[2rem] p-8 md:p-10 text-white shadow-2xl flex flex-col justify-center items-center text-center">
          <Moon size={48} className="mb-6 opacity-50" />
          <div className="text-5xl md:text-6xl font-black mb-2 tracking-tighter">{monthlyJamaatAvg}%</div>
          <p className="text-emerald-100 font-bold uppercase tracking-widest text-[10px]">Monthly Jamaat Ratio</p>
        </section>
      </div>
    </div>
  );
};

const SpiritualDeepDive = ({ namaz, last30Days, quran, hadith }: any) => {
  const stats = useMemo(() => {
    const prayerStats: Record<string, { total: number; jamaat: number; onTime: number; late: number; missed: number }> = {};
    PRAYERS.forEach(p => prayerStats[p] = { total: 0, jamaat: 0, onTime: 0, late: 0, missed: 0 });

    namaz.filter((n: any) => last30Days.includes(n.date)).forEach((n: any) => {
      PRAYERS.forEach(p => {
        const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
        const status = n[key];
        if (status) {
          prayerStats[p].total++;
          if (status === 'Jamaat') prayerStats[p].jamaat++;
          else if (status === 'OnTime') prayerStats[p].onTime++;
          else if (status === 'Late') prayerStats[p].late++;
          else if (status === 'Missed') prayerStats[p].missed++;
        }
      });
    });

    const results = PRAYERS.map(p => {
      const percentage = prayerStats[p].total > 0 ? (prayerStats[p].jamaat / prayerStats[p].total * 100) : 0;
      return { 
        name: p, 
        percentage, 
        jamaat: prayerStats[p].jamaat,
        onTime: prayerStats[p].onTime,
        late: prayerStats[p].late,
        missed: prayerStats[p].missed
      };
    });

    const sortedByPercentage = [...results].sort((a, b) => b.percentage - a.percentage);
    const best = sortedByPercentage[0] || { name: 'None', percentage: 0 };
    const weakest = sortedByPercentage[sortedByPercentage.length - 1] || { name: 'None', percentage: 0 };

    const overallJamaatCount = results.reduce((acc, r) => acc + r.jamaat, 0);
    const overallTotal = results.reduce((acc, r) => acc + prayerStats[r.name].total, 0);
    const overallAvg = overallTotal > 0 ? (overallJamaatCount / overallTotal * 100) : 0;

    const monthlyQuran = quran.filter((q: QuranEntry) => last30Days.includes(q.date))
      .reduce((sum: number, q: QuranEntry) => sum + q.ayahCount, 0);
    const monthlyHadith = hadith.filter((h: HadithEntry) => last30Days.includes(h.date))
      .reduce((sum: number, h: HadithEntry) => sum + (h.count || 0), 0);

    const quranAvg = last30Days.length > 0 ? (monthlyQuran / last30Days.length).toFixed(1) : '0';
    const hadithAvg = last30Days.length > 0 ? (monthlyHadith / last30Days.length).toFixed(1) : '0';

    return { results, best, weakest, overallAvg, monthlyQuran, monthlyHadith, quranAvg, hadithAvg };
  }, [namaz, last30Days, quran, hadith]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
        <section className="bg-emerald-600 rounded-[2rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden">
          <Award size={100} className="absolute -right-4 -top-4 opacity-10" />
          <h3 className="text-[10px] uppercase font-black tracking-widest text-emerald-100/70 mb-2">30D Accountability</h3>
          <div className="text-5xl md:text-6xl font-black tracking-tighter mb-4">{stats.overallAvg.toFixed(1)}%</div>
          <p className="text-sm font-medium">Jamaat Performance</p>
        </section>

        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-8 flex items-center gap-6 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
             <Award size={28} />
          </div>
          <div>
            <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Peak Core</div>
            <div className="text-xl font-black text-white">{stats.best.name}</div>
            <div className="text-xs font-bold text-emerald-400">{stats.best.percentage.toFixed(0)}%</div>
          </div>
        </section>

        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-8 flex items-center gap-6 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center text-rose-400 shrink-0">
             <TrendingDown size={28} />
          </div>
          <div>
            <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Needs Focus</div>
            <div className="text-xl font-black text-white">{stats.weakest.name}</div>
            <div className="text-xs font-bold text-rose-400">{stats.weakest.percentage.toFixed(0)}%</div>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-8 md:p-10 shadow-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
              <BookOpen size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Monthly Quran Progress</h3>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Growth Audit</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-5 bg-slate-950 rounded-2xl border border-white/5">
              <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Total Verses</div>
              <div className="text-2xl font-black text-blue-400">{stats.monthlyQuran}</div>
            </div>
            <div className="p-5 bg-slate-950 rounded-2xl border border-white/5">
              <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Daily Avg</div>
              <div className="text-2xl font-black text-blue-400">{stats.quranAvg}</div>
            </div>
          </div>
        </section>

        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-8 md:p-10 shadow-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Star size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Monthly Hadith Tally</h3>
              <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Wisdom Logs</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-5 bg-slate-950 rounded-2xl border border-white/5">
              <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Total Hadith</div>
              <div className="text-2xl font-black text-amber-400">{stats.monthlyHadith}</div>
            </div>
            <div className="p-5 bg-slate-950 rounded-2xl border border-white/5">
              <div className="text-[9px] uppercase font-black text-slate-500 tracking-widest mb-1">Daily Avg</div>
              <div className="text-2xl font-black text-amber-400">{stats.hadithAvg}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

const MetricRow = ({ label, count, color, bgColor }: { label: string, count: number, color: string, bgColor: string }) => (
  <div className={`flex items-center justify-between p-2.5 rounded-xl border border-white/5 bg-slate-950/50 hover:${bgColor} transition-colors group`}>
    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest group-hover:text-white transition-colors">{label}</span>
    <span className={`text-xs font-black ${color}`}>{count}</span>
  </div>
);

const ExamView = ({ instances, exams }: any) => {
  const examBlocks = ['ex1', 'ex2', 'ex3'];
  const relevantInsts = instances.filter(i => examBlocks.includes(i.blockId)).slice(-10).reverse();

  return (
    <div className="space-y-8">
       <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <section className="md:col-span-4 bg-indigo-600 rounded-[2rem] p-10 text-white shadow-2xl relative overflow-hidden">
             <Target size={120} className="absolute -right-8 -top-8 opacity-10" />
             <h3 className="text-6xl font-black mb-2 tracking-tighter">84%</h3>
             <p className="text-indigo-100 font-bold uppercase tracking-widest text-[10px]">Exam Session Average</p>
          </section>
          <section className="md:col-span-8 bg-slate-900 border border-white/5 rounded-[2rem] p-10 shadow-xl">
             <h2 className="text-xl font-bold mb-10 flex items-center gap-2 text-indigo-400"><Activity /> Session Audit Log</h2>
             <div className="space-y-4">
                {relevantInsts.map((bi: any) => (
                   <div key={bi.instanceId} className="p-6 bg-slate-950 rounded-[2rem] border border-white/5 flex items-center justify-between group hover:border-indigo-500/30 transition-all">
                      <div className="flex items-center gap-5">
                         <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black border transition-all ${
                            bi.completed ? 'bg-indigo-500 text-white' : 'bg-slate-900 text-slate-500 border-white/5'
                         }`}>Ex</div>
                         <div>
                            <div className="text-sm font-black text-slate-200">{bi.title}</div>
                            <div className="text-[10px] text-slate-600 font-mono">{bi.date}</div>
                         </div>
                      </div>
                      <div className="text-right">
                         <div className={`text-xs font-black uppercase tracking-widest ${bi.completed ? 'text-indigo-400' : 'text-slate-600'}`}>
                           {bi.completionType}
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </section>
       </div>
    </div>
  );
};

export default SubjectAnalytics;
