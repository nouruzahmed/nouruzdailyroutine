
import React, { useMemo } from 'react';
import { TimeSlice, Subject } from '../types';
import { SUBJECTS } from '../constants';

interface RegisterGridProps {
  slices: TimeSlice[];
}

const RegisterGrid: React.FC<RegisterGridProps> = ({ slices }) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const dailyStats = useMemo(() => {
    const stats: Record<string, any> = {};
    
    slices.forEach(s => {
      // Fix: Use s.timestamp as s.startTime does not exist on TimeSlice (Line 19)
      const date = new Date(s.timestamp).toISOString().split('T')[0];
      if (!stats[date]) {
        stats[date] = { study: {}, deen: 0, waste: 0, total: 0 };
        SUBJECTS.forEach(sub => stats[date].study[sub] = 0);
      }
      
      // Fix: Each slice represents 1 second of tracked time as per Dashboard.tsx logic (Line 25)
      const duration = 1;
      if (s.category === 'Study' && s.subject) {
        stats[date].study[s.subject] += duration;
      } else if (s.category === 'Deen') {
        stats[date].deen += duration;
      } else if (s.category === 'Waste') {
        stats[date].waste += duration;
      }
      stats[date].total += duration;
    });
    
    return stats;
  }, [slices]);

  const formatHours = (sec: number) => (sec / 3600).toFixed(1);

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Monthly Register</h1>
          <p className="text-slate-400">Handwritten-style performance ledger.</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-blue-400">
            {new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date())}
          </div>
        </div>
      </header>

      <div className="overflow-x-auto pb-4">
        <table className="w-full border-collapse bg-slate-900/20 rounded-2xl overflow-hidden border border-white/5 text-sm">
          <thead>
            <tr className="bg-slate-900 border-b border-white/10">
              <th className="p-4 text-left font-bold text-slate-500 uppercase tracking-widest text-[10px]">তারিখ (Date)</th>
              <th className="p-4 text-center font-bold text-blue-400 uppercase tracking-widest text-[10px]">মোট অধ্যয়ন (Total Study)</th>
              {SUBJECTS.map(s => (
                <th key={s} className="p-4 text-center font-bold text-slate-500 uppercase tracking-widest text-[10px]">{s}</th>
              ))}
              <th className="p-4 text-center font-bold text-emerald-400 uppercase tracking-widest text-[10px]">দীনি সময় (Deen)</th>
              <th className="p-4 text-center font-bold text-rose-400 uppercase tracking-widest text-[10px]">অপচয় (Waste)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const dayData = dailyStats[dateStr] || { study: {}, deen: 0, waste: 0, total: 0 };
              const totalStudy = SUBJECTS.reduce((acc, s) => acc + (dayData.study[s] || 0), 0);
              
              return (
                <tr key={day} className="hover:bg-white/5 transition-colors group">
                  <td className="p-4 font-mono font-bold text-slate-500 group-hover:text-white transition-colors">{day}</td>
                  <td className={`p-4 text-center font-bold ${totalStudy > 0 ? 'text-white' : 'text-slate-700'}`}>
                    {formatHours(totalStudy)}h
                  </td>
                  {SUBJECTS.map(sub => (
                    <td key={sub} className="p-4 text-center font-mono text-slate-500">
                      {dayData.study[sub] > 0 ? formatHours(dayData.study[sub]) : '—'}
                    </td>
                  ))}
                  <td className="p-4 text-center font-mono text-emerald-600/50">
                    {dayData.deen > 0 ? formatHours(dayData.deen) : '—'}
                  </td>
                  <td className="p-4 text-center font-mono text-rose-600/50">
                    {dayData.waste > 0 ? formatHours(dayData.waste) : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RegisterGrid;
