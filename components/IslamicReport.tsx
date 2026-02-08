
import React, { useState } from 'react';
import { NamazEntry, NamazStatus, QuranEntry, HadithEntry } from '../types';
import { PRAYERS } from '../constants';
import { Moon, Star, BookOpen, Heart, Plus, Hash } from 'lucide-react';

interface IslamicReportProps {
  namaz: NamazEntry[];
  quran: QuranEntry[];
  hadith: HadithEntry[];
  onUpdateNamaz: (entry: NamazEntry) => void;
  onUpdateQuran: (ayahs: number) => void;
  onUpdateHadith: (count: number) => void;
  onAddQuran: (q: QuranEntry) => void;
  onAddHadith: (h: HadithEntry) => void;
}

const IslamicReport: React.FC<IslamicReportProps> = ({ 
  namaz, quran, hadith, onUpdateNamaz, onUpdateQuran, onUpdateHadith, onAddQuran, onAddHadith 
}) => {
  const today = new Date().toISOString().split('T')[0];
  const activeNamaz = namaz.find(n => n.date === today) || {
    date: today, fajr: 'Missed', dhuhr: 'Missed', asr: 'Missed', maghrib: 'Missed', isha: 'Missed'
  };

  const todayQuran = quran.find(q => q.date === today)?.ayahCount || 0;
  const todayHadith = hadith.find(h => h.date === today)?.count || 0;

  const handleNamazChange = (prayer: keyof Omit<NamazEntry, 'date'>, status: NamazStatus) => {
    onUpdateNamaz({ ...activeNamaz, [prayer]: status });
  };

  const statusColors: Record<NamazStatus, string> = {
    Jamaat: 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20',
    OnTime: 'bg-blue-500 text-white shadow-lg shadow-blue-500/20',
    Late: 'bg-amber-500 text-white shadow-lg shadow-amber-500/20',
    Missed: 'bg-slate-800 text-slate-400'
  };

  const totalAyah = quran.reduce((acc, q) => acc + q.ayahCount, 0);

  return (
    <div className="space-y-12 max-w-5xl mx-auto pb-10 animate-in fade-in duration-500">
      <header className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-400 mb-6">
          <Moon size={40} />
        </div>
        <h1 className="text-4xl font-black tracking-tight mb-2">Deen Protocol</h1>
        <p className="text-slate-400">Monthly spiritual accountability and knowledge growth.</p>
      </header>

      {/* Namaz Grid */}
      <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-8 md:p-12">
        <div className="flex items-center justify-between mb-10">
           <h2 className="text-2xl font-bold flex items-center gap-3"><Heart className="text-rose-500" /> Daily Namaz Register</h2>
           <span className="text-emerald-400 font-mono font-bold">{today}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {PRAYERS.map(p => {
            const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
            return (
              <div key={p} className="p-6 bg-slate-950 rounded-3xl border border-white/5 text-center">
                <div className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">{p}</div>
                <div className="flex flex-col gap-2">
                  {(['Jamaat', 'OnTime', 'Late', 'Missed'] as NamazStatus[]).map(status => (
                    <button
                      key={status}
                      onClick={() => handleNamazChange(key, status)}
                      className={`py-2 rounded-xl text-[10px] font-black transition-all ${
                        activeNamaz[key] === status ? statusColors[status] : 'bg-white/5 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Daily Tallies Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Quran Tally */}
        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-10">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3 text-blue-400"><BookOpen size={24} /> Daily Quran Verses</h3>
            <span className="text-xs font-bold text-slate-500">{totalAyah} Ayah Total</span>
          </div>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1">
              <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest block mb-2">Verses Read Today</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                <input 
                  type="number"
                  value={todayQuran}
                  onChange={(e) => onUpdateQuran(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-2xl font-black text-white focus:border-blue-500 outline-none transition-all"
                  placeholder="0"
                />
              </div>
            </div>
          </div>
          
          <div className="p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
            <p className="text-xs text-slate-400 leading-relaxed italic">
              "Read whatever is easy for you of the Quran." (73:20)
            </p>
          </div>
        </section>

        {/* Hadith Tally */}
        <section className="bg-slate-900 border border-white/5 rounded-[2rem] p-10">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xl font-bold flex items-center gap-3 text-amber-400"><Star size={24} /> Daily Hadith Count</h3>
            <span className="text-xs font-bold text-slate-500">{hadith.reduce((a, b) => a + (b.count || 0), 0)} Read Total</span>
          </div>

          <div className="flex items-center gap-4 mb-8">
            <div className="flex-1">
              <label className="text-[10px] uppercase font-black text-slate-500 tracking-widest block mb-2">Hadith Read Today</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4" />
                <input 
                  type="number"
                  value={todayHadith}
                  onChange={(e) => onUpdateHadith(parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-2xl font-black text-white focus:border-amber-500 outline-none transition-all"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
            <p className="text-xs text-slate-400 leading-relaxed italic">
              "Convey from me even if it is one verse." (Bukhari)
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default IslamicReport;
