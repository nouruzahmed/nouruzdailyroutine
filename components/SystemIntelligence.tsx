
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { DailyBlockInstance, NamazEntry, QuranEntry, HadithEntry } from '../types';
import { Zap, Moon, Book, Quote, RefreshCw, ShieldCheck } from 'lucide-react';

interface SystemIntelligenceProps {
  instances: DailyBlockInstance[];
  namaz: NamazEntry[];
  quran: QuranEntry[];
  hadith: HadithEntry[];
}

interface GuideContent {
  date: string;
  guideLines: string[];
  verse: string;
  hadith: string;
  isStatic?: boolean;
}

const FALLBACK_VERSES = [
  "And that there is not for man except that [good] for which he strives. (Quran 53:39)",
  "So verily, with every difficulty, there is relief. (Quran 94:5)",
  "And seek help through patience and prayer. (Quran 2:45)",
  "Allah does not charge a soul except [with that within] its capacity. (Quran 2:286)"
];

const FALLBACK_HADITHS = [
  "The most beloved of deeds to Allah are those that are most consistent, even if they are small. (Bukhari)",
  "Take benefit of five before five: your youth before your old age, your health before your sickness... (Tirmidhi)",
  "The upper hand is better than the lower hand. (Bukhari)",
  "A strong believer is better and is more lovable to Allah than a weak believer. (Muslim)"
];

const SystemIntelligence: React.FC<SystemIntelligenceProps> = ({ instances, namaz, quran, hadith }) => {
  const [guide, setGuide] = useState<GuideContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setHydrated(true);
  }, []);

  const analyticsSummary = useMemo(() => {
    const todayInsts = instances.filter(i => i.date === today);
    const missed = todayInsts.filter(i => i.completionType === 'missed').map(i => i.title);
    const partial = todayInsts.filter(i => i.completionType === 'partial').map(i => i.title);
    
    const todayNamaz = namaz.find(n => n.date === today);
    const missedNamaz = todayNamaz ? Object.entries(todayNamaz).filter(([k, v]) => v === 'Missed' && k !== 'date').map(([k]) => k) : [];
    
    const quranCount = quran.find(q => q.date === today)?.ayahCount || 0;
    const hadithCount = hadith.find(h => h.date === today)?.count || 0;

    return {
      missedBlocks: missed,
      partialBlocks: partial,
      missedNamaz,
      quranCount,
      hadithCount,
      totalStudySeconds: todayInsts.filter(i => i.category === 'Study').reduce((acc, i) => acc + i.actualSeconds, 0)
    };
  }, [instances, namaz, quran, hadith, today]);

  const getStaticFallback = (): GuideContent => {
    const lines = [
      "Continuity is the primary objective for the next 24-hour cycle.",
      "Evaluate the friction points in the morning deep-work blocks.",
      "Core alignment with prayer windows remains the baseline for focus.",
      "High-volume study requires proportional high-quality recovery slots."
    ];

    if (analyticsSummary.missedNamaz.length > 0) {
      lines[0] = `Focus: Spiritual reset required for ${analyticsSummary.missedNamaz[0]}.`;
    }
    if (analyticsSummary.missedBlocks.length > 1) {
      lines[1] = "Multiple routine bypasses detected. Audit the scheduled timings.";
    }

    return {
      date: today,
      guideLines: lines,
      verse: FALLBACK_VERSES[Math.floor(Math.random() * FALLBACK_VERSES.length)],
      hadith: FALLBACK_HADITHS[Math.floor(Math.random() * FALLBACK_HADITHS.length)],
      isStatic: true
    };
  };

  const generateGuide = async (force = false) => {
    if (!hydrated) return;

    const saved = localStorage.getItem('ritual_ai_guide');
    if (!force && saved) {
      try {
        const parsed = JSON.parse(saved) as GuideContent;
        if (parsed.date === today) {
          setGuide(parsed);
          return;
        }
      } catch (e) {
        console.warn("Corrupt guide cache cleared.");
      }
    }

    if (!process.env.API_KEY || process.env.API_KEY === 'undefined') {
      const fallback = getStaticFallback();
      setGuide(fallback);
      localStorage.setItem('ritual_ai_guide', JSON.stringify(fallback));
      return;
    }

    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        CONTEXT: High-Performance Daily OS Dashboard.
        DATA:
        - Missed: ${analyticsSummary.missedBlocks.join(', ') || 'None'}
        - Partial: ${analyticsSummary.partialBlocks.join(', ') || 'None'}
        - Missed Prayers: ${analyticsSummary.missedNamaz.join(', ') || 'None'}
        - Quran: ${analyticsSummary.quranCount} verses
        - Hadith: ${analyticsSummary.hadithCount} units
        - Study: ${(analyticsSummary.totalStudySeconds / 3600).toFixed(1)} hrs

        TASK: Provide exactly 4 guide lines (short, strategic), 1 Quran verse (translation), and 1 Hadith (translation).
        RETURN JSON: { "guideLines": [], "verse": "", "hadith": "" }
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text) as Omit<GuideContent, 'date'>;
      const finalGuide = { ...result, date: today, isStatic: false };
      
      setGuide(finalGuide);
      localStorage.setItem('ritual_ai_guide', JSON.stringify(finalGuide));
    } catch (err) {
      console.error("AI Sync Failed:", err);
      const fallback = getStaticFallback();
      setGuide(fallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hydrated) {
      generateGuide();
    }
  }, [hydrated, today]);

  if (!hydrated) return <div className="p-12 text-center text-slate-600 font-black animate-pulse uppercase tracking-[0.3em]">System Hydrating...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 w-full overflow-hidden">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight flex items-center gap-3">
            <Zap className="text-indigo-500" /> System Guide
          </h1>
          <p className="text-slate-400 mt-2 text-sm">Strategic intelligence & performance auditing.</p>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          {guide?.isStatic && (
            <div className="flex-1 sm:flex-none flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black uppercase text-slate-500 tracking-widest whitespace-nowrap">
              <ShieldCheck size={12} className="text-indigo-500" /> Offline Local Mode
            </div>
          )}
          <button 
            onClick={() => generateGuide(true)} 
            disabled={loading}
            className="p-3 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all disabled:opacity-50"
          >
            <RefreshCw size={20} className={`${loading ? 'animate-spin' : ''} text-slate-400`} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
          <h2 className="text-xl font-bold mb-8 flex items-center gap-3 text-indigo-400">
            <Zap size={20} fill="currentColor" /> Strategic Insights
          </h2>
          
          <div className="space-y-6">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-white/5 animate-pulse rounded-2xl w-full"></div>
              ))
            ) : guide?.guideLines.map((line, idx) => (
              <div key={idx} className="flex gap-4 items-start group">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-[10px] font-black text-indigo-500 shrink-0 group-hover:bg-indigo-500 group-hover:text-white transition-all">
                  0{idx + 1}
                </div>
                <p className="text-sm text-slate-300 leading-relaxed font-medium pt-1">
                  {line}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="space-y-6 md:space-y-8">
          <section className="bg-emerald-600 rounded-[2.5rem] p-8 md:p-10 text-white shadow-2xl relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <Book size={120} />
            </div>
            <h3 className="text-[10px] uppercase font-black tracking-widest text-emerald-100/70 mb-4 flex items-center gap-2">
              <Moon size={14} /> Quran Reflection
            </h3>
            {loading ? (
              <div className="h-20 bg-white/10 animate-pulse rounded-xl w-full"></div>
            ) : (
              <p className="text-lg md:text-xl font-bold italic leading-tight">
                "{guide?.verse}"
              </p>
            )}
          </section>

          <section className="bg-slate-900 border border-white/5 rounded-[2.5rem] p-8 md:p-10 shadow-xl relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-700">
              <Quote size={120} />
            </div>
            <h3 className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-4 flex items-center gap-2">
              <Quote size={14} /> Prophetic Wisdom
            </h3>
            {loading ? (
              <div className="h-20 bg-white/5 animate-pulse rounded-xl w-full"></div>
            ) : (
              <p className="text-base md:text-lg font-bold text-slate-200 leading-relaxed">
                "{guide?.hadith}"
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default SystemIntelligence;
