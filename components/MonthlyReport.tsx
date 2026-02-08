
import React, { useMemo } from 'react';
import { DailyBlockInstance, NamazEntry, ExamEntry, NamazStatus, QuranEntry, HadithEntry } from '../types';
import { PRAYERS } from '../constants';
import { Printer, BookOpen, Star, Activity, Download } from 'lucide-react';

interface MonthlyReportProps {
  instances: DailyBlockInstance[];
  namaz: NamazEntry[];
  exams: ExamEntry[];
  quran: QuranEntry[];
  hadith: HadithEntry[];
}

const MonthlyReport: React.FC<MonthlyReportProps> = ({ instances, namaz, exams, quran, hadith }) => {
  const currentMonthDate = new Date();
  const currentMonthStr = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(currentMonthDate);
  const daysInMonth = new Date(currentMonthDate.getFullYear(), currentMonthDate.getMonth() + 1, 0).getDate();

  const stats = useMemo(() => {
    const totalStudy = instances.filter(i => i.category === 'Study' || i.category === 'Exam').reduce((a, b) => a + b.actualSeconds, 0);
    const completedCount = instances.filter(i => i.completed).length;
    const totalBlocks = instances.length || 1;
    return {
      studyHrs: (totalStudy / 3600).toFixed(1),
      adherence: (completedCount / totalBlocks * 100).toFixed(0),
      missedBlocks: instances.filter(i => i.completionType === 'missed').length
    };
  }, [instances]);

  const spiritualStats = useMemo(() => {
    const counts: Record<string, Record<NamazStatus, number>> = {};
    PRAYERS.forEach(p => {
      counts[p] = { Jamaat: 0, OnTime: 0, Late: 0, Missed: 0 };
    });

    namaz.forEach(entry => {
      PRAYERS.forEach(p => {
        const key = p.toLowerCase() as keyof Omit<NamazEntry, 'date'>;
        const status = entry[key] as NamazStatus;
        if (status && counts[p]) {
          counts[p][status]++;
        }
      });
    });

    // Quran & Hadith Analytics for the Month
    const totalAyahs = quran.reduce((acc, q) => acc + q.ayahCount, 0);
    const avgAyahs = (totalAyahs / daysInMonth).toFixed(1);
    const totalHadith = hadith.reduce((acc, h) => acc + (h.count || 0), 0);
    const avgHadith = (totalHadith / daysInMonth).toFixed(1);

    return { counts, totalAyahs, avgAyahs, totalHadith, avgHadith };
  }, [namaz, quran, hadith, daysInMonth]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto bg-white text-slate-950 p-8 md:p-16 shadow-2xl rounded-sm min-h-[1100px] font-serif border-[12px] border-slate-100 animate-in zoom-in-95 duration-500 print:m-0 print:border-0 print:shadow-none print:p-8" id="printable-report">
      {/* Action Header */}
      <div className="flex justify-end mb-10 print:hidden gap-3">
        <button 
          onClick={handlePrint}
          className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white rounded-xl font-sans font-bold text-xs hover:bg-slate-800 transition-all shadow-xl active:scale-95"
        >
          <Download size={16} /> Print / Save as PDF
        </button>
      </div>

      {/* Header */}
      <div className="flex justify-between items-start border-b-4 border-slate-900 pb-10 mb-12">
        <div className="space-y-2">
          <h1 className="text-5xl font-black uppercase tracking-tighter text-slate-900">Final Register</h1>
          <p className="text-slate-500 font-sans font-bold text-sm tracking-widest uppercase">
            PERIOD: {currentMonthStr} | SYSTEM: PERFORMANCE REGISTRY V5
          </p>
        </div>
        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center text-white font-black text-4xl shadow-2xl">OS</div>
      </div>

      {/* High-Level Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 font-sans">
        <SummaryItem label="Net Study Volume" value={stats.studyHrs} unit="HRS" />
        <SummaryItem label="Calendar Adherence" value={stats.adherence} unit="%" />
        <SummaryItem label="Audit Exceptions" value={stats.missedBlocks} unit="UNITS" />
      </div>

      {/* Knowledge & Spiritual Analytics Summary */}
      <section className="mb-16">
        <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-8 tracking-tight flex items-center gap-3">
           <Activity size={20} /> Knowledge Registry & Analytics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 font-sans">
          <DetailItem label="Total Verses (Quran)" value={spiritualStats.totalAyahs} icon={<BookOpen size={14} className="text-blue-600"/>} />
          <DetailItem label="Daily Verse Avg" value={spiritualStats.avgAyahs} icon={<BookOpen size={14} className="text-blue-600"/>} />
          <DetailItem label="Total Hadith Log" value={spiritualStats.totalHadith} icon={<Star size={14} className="text-amber-600"/>} />
          <DetailItem label="Daily Hadith Avg" value={spiritualStats.avgHadith} icon={<Star size={14} className="text-amber-600"/>} />
        </div>
      </section>

      {/* Routine Performance Section */}
      <section className="mb-16">
        <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-6 tracking-tight">01. Routine Performance Audit</h2>
        <div className="overflow-hidden border border-slate-900 rounded-sm">
          <table className="w-full text-left font-sans text-[10px] border-collapse">
            <thead>
              <tr className="bg-slate-100">
                <th className="p-3 border-b border-r border-slate-300 uppercase font-black text-black">Routine Block</th>
                <th className="p-3 border-b border-r border-slate-300 uppercase font-black text-center text-black">Ref Date</th>
                <th className="p-3 border-b border-slate-300 uppercase font-black text-center text-black">Status</th>
              </tr>
            </thead>
            <tbody>
              {instances.slice(-30).reverse().map(bi => (
                <tr key={bi.instanceId} className="hover:bg-slate-50">
                  <td className="p-3 border-b border-r border-slate-200 font-bold text-black">{bi.title}</td>
                  <td className="p-3 border-b border-r border-slate-200 text-center font-mono text-slate-600">{bi.date}</td>
                  <td className={`p-3 border-b border-slate-200 text-center font-black uppercase ${
                    bi.completionType === 'completed' ? 'text-emerald-700' : 
                    bi.completionType === 'partial' ? 'text-blue-700' : 
                    bi.completionType === 'pending' ? 'text-amber-600' : 'text-slate-500'
                  }`}>
                    {bi.completionType}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Spiritual Register Section */}
      <section className="mb-16">
        <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-6 tracking-tight">02. Spiritual Monthly Register</h2>
        <div className="overflow-hidden border border-slate-900 rounded-sm">
          <table className="w-full text-left font-sans text-[10px] border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="p-3 border-r border-slate-800 uppercase font-black">Namaz / Prayer</th>
                <th className="p-3 border-r border-slate-800 uppercase font-black text-center">Jamaat</th>
                <th className="p-3 border-r border-slate-800 uppercase font-black text-center">On-Time</th>
                <th className="p-3 border-r border-slate-800 uppercase font-black text-center">Late</th>
                <th className="p-3 uppercase font-black text-center">Missed</th>
              </tr>
            </thead>
            <tbody>
              {PRAYERS.map(p => (
                <tr key={p} className="hover:bg-slate-50">
                  <td className="p-3 border-b border-r border-slate-200 font-black text-black">{p}</td>
                  <td className="p-3 border-b border-r border-slate-200 text-center font-bold text-emerald-700">{spiritualStats.counts[p].Jamaat}</td>
                  <td className="p-3 border-b border-r border-slate-200 text-center font-bold text-blue-700">{spiritualStats.counts[p].OnTime}</td>
                  <td className="p-3 border-b border-r border-slate-200 text-center font-bold text-amber-700">{spiritualStats.counts[p].Late}</td>
                  <td className="p-3 border-b border-slate-200 text-center font-bold text-rose-700">{spiritualStats.counts[p].Missed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[9px] font-sans font-bold text-slate-500 uppercase tracking-widest text-center">
          * Analytics verified and synced automatically with daily knowledge trackers.
        </p>
      </section>

      {/* Summary Footer */}
      <section className="mb-16">
        <h2 className="text-xl font-black uppercase border-b-2 border-slate-900 pb-2 mb-6 tracking-tight">03. Certification & Accountability</h2>
        <div className="bg-slate-50 p-8 rounded-xl border border-slate-200 font-sans italic text-slate-700 leading-relaxed text-sm">
          "This document certifies that the routine adherence, knowledge growth (Quran/Hadith), and spiritual milestones for {currentMonthStr} have been recorded and audited. Total verse volume recorded: {spiritualStats.totalAyahs}. Total hadith units recorded: {spiritualStats.totalHadith}. System V5 automated audit completed."
        </div>
      </section>

      <div className="mt-20 pt-10 border-t-2 border-slate-900 flex justify-between items-center opacity-70 font-sans text-[9px] tracking-[0.2em] font-black uppercase">
        <span>Verified Performance Protocol V5</span>
        <span className="text-black">AUTH: NOURUZ-AUDIT-{new Date().getFullYear()}</span>
      </div>
    </div>
  );
};

const SummaryItem = ({ label, value, unit }: any) => (
  <div className="border-l-4 border-slate-900 pl-6">
    <div className="text-[10px] uppercase font-black text-slate-500 tracking-widest mb-1">{label}</div>
    <div className="text-4xl font-black tracking-tighter text-black">
      {value} <span className="text-sm font-bold text-slate-400">{unit}</span>
    </div>
  </div>
);

const DetailItem = ({ label, value, icon }: any) => (
  <div className="p-4 bg-slate-50 border border-slate-200 rounded-sm">
    <div className="flex items-center gap-2 mb-2">
      {icon}
      <span className="text-[8px] uppercase font-black text-slate-500 tracking-widest">{label}</span>
    </div>
    <div className="text-xl font-black text-black">{value}</div>
  </div>
);

export default MonthlyReport;
