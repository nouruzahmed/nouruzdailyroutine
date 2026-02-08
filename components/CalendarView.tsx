
import React, { useState, useEffect, useMemo } from 'react';
import { ScheduleBlock, DailyBlockInstance, CompletionType } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { CheckCircle2, Circle, AlertCircle, Clock, Zap } from 'lucide-react';

interface CalendarViewProps {
  schedule: ScheduleBlock[];
  instances: DailyBlockInstance[];
  onUpdateStatus: (blockId: string, date: string, type: CompletionType) => void;
}

interface LayoutBlock {
  block: ScheduleBlock;
  top: number;
  height: number;
  column: number;
  totalColumns: number;
}

const CalendarView: React.FC<CalendarViewProps> = ({ schedule, instances, onUpdateStatus }) => {
  const [time, setTime] = useState(new Date());
  const today = new Date().toISOString().split('T')[0];
  const HOUR_HEIGHT = 160; 

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const nowDec = useMemo(() => {
    return time.getHours() + time.getMinutes() / 60 + time.getSeconds() / 3600;
  }, [time]);

  const timeToDec = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h + m / 60;
  };

  const getPosition = (timeStr: string) => timeToDec(timeStr) * HOUR_HEIGHT;

  const getHeight = (start: string, end: string) => {
    const s = timeToDec(start);
    let e = timeToDec(end);
    if (e < s) e += 24; 
    const effectiveDur = Math.max(e - s, 0.25); 
    return effectiveDur * HOUR_HEIGHT;
  };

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

  const formatHourMarker = (h: number) => {
    const ampm = h >= 12 ? 'PM' : 'AM';
    let hour = h % 12;
    hour = hour === 0 ? 12 : hour;
    return `${hour} ${ampm}`;
  };

  const layoutBlocks = useMemo(() => {
    const blocksWithTimes = schedule.map(block => {
      const start = timeToDec(block.startTime);
      let end = timeToDec(block.endTime);
      if (end < start) end += 24;
      return { block, start, end };
    }).sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));

    const clusters: typeof blocksWithTimes[] = [];
    blocksWithTimes.forEach(item => {
      let clusterFound = false;
      for (const cluster of clusters) {
        const overlaps = cluster.some(c => item.start < c.end && item.end > c.start);
        if (overlaps) {
          cluster.push(item);
          clusterFound = true;
          break;
        }
      }
      if (!clusterFound) clusters.push([item]);
    });

    const results: LayoutBlock[] = [];

    clusters.forEach(cluster => {
      const columns: number[][] = []; 
      const clusterLayout: LayoutBlock[] = [];

      cluster.forEach(item => {
        let colIndex = 0;
        while (columns[colIndex] && columns[colIndex].some(endTime => endTime > item.start)) {
          colIndex++;
        }

        if (!columns[colIndex]) columns[colIndex] = [];
        columns[colIndex].push(item.end);

        clusterLayout.push({
          block: item.block,
          top: getPosition(item.block.startTime),
          height: getHeight(item.block.startTime, item.block.endTime),
          column: colIndex,
          totalColumns: 0 
        });
      });

      const maxCol = columns.length;
      clusterLayout.forEach(cl => {
        cl.totalColumns = maxCol;
        results.push(cl);
      });
    });

    return results;
  }, [schedule]);

  return (
    <div className="flex flex-col gap-6 md:gap-8 pb-20 animate-in fade-in duration-500 w-full">
      {/* Premium System Clock */}
      <section className="bg-slate-900/60 border border-white/5 rounded-[2rem] p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Clock size={24} />
          </div>
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">System Core Time</h2>
            <div className="text-3xl md:text-4xl font-mono font-bold text-white tracking-tighter flex items-center gap-1">
              {time.getHours().toString().padStart(2, '0')}
              <span className="text-indigo-500 animate-pulse">:</span>
              {time.getMinutes().toString().padStart(2, '0')}
              <span className="text-indigo-500 animate-pulse">:</span>
              <span className="text-slate-500">{time.getSeconds().toString().padStart(2, '0')}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-8 text-right">
          <div className="hidden sm:block">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Session Data</h2>
            <div className="flex items-center gap-2 text-indigo-400">
              <Zap size={14} fill="currentColor" />
              <span className="font-bold text-lg">Active Engine</span>
            </div>
          </div>
          <div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-1">Target Date</h2>
            <div className="font-bold text-lg text-white">{today}</div>
          </div>
        </div>
      </section>

      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">Daily Routine</h1>
          <p className="text-slate-400 mt-1 text-sm">Automated Schedule & Performance Protocol</p>
        </div>
      </header>

      {/* Calendar Area with Scroll Control for Mobile */}
      <div className="relative bg-slate-900/40 rounded-[2rem] md:rounded-[2.5rem] border border-white/5 p-2 md:p-8 overflow-x-auto custom-scrollbar touch-pan-x">
        <div className="relative min-w-[320px] md:min-w-[900px]" style={{ height: 24 * HOUR_HEIGHT }}>
          {/* Hour Markers */}
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="absolute w-full border-t border-white/5 flex items-start pt-2" style={{ top: i * HOUR_HEIGHT }}>
              <span className="text-[9px] md:text-[10px] font-mono text-slate-600 font-bold w-8 md:w-12 text-right pr-2 md:pr-4">{formatHourMarker(i)}</span>
            </div>
          ))}

          {/* Calendar Blocks */}
          {layoutBlocks.map(({ block, top, height, column, totalColumns }) => {
            const instance = instances.find(inst => inst.blockId === block.id && inst.date === today);
            const status = instance?.completionType || 'time_pending';
            
            const widthPct = 100 / totalColumns;
            const leftPct = column * widthPct;

            return (
              <div 
                key={block.id} 
                className={`absolute rounded-xl md:rounded-2xl border transition-all group overflow-hidden opacity-100 ${
                  status === 'pending' ? 'bg-slate-800 border-amber-500/40' : 
                  status === 'time_pending' ? 'bg-slate-900/80 border-white/10 border-dashed' :
                  status === 'active' ? 'bg-indigo-900/20 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]' :
                  CATEGORY_COLORS[block.category]
                } ${status === 'completed' ? 'shadow-lg' : ''}`}
                style={{ 
                  top, 
                  height: Math.max(height - 4, 60), 
                  left: `calc(2rem + ${leftPct}% + 4px)`,
                  width: `calc(${widthPct}% - 12px)`
                }}
              >
                <div className="flex flex-col md:flex-row items-center justify-between h-full w-full gap-2 md:gap-3 px-2 md:px-3 py-2">
                  <div className="min-w-0 flex-1 flex flex-col justify-center w-full">
                    <div className="text-[7px] md:text-[8px] font-black uppercase tracking-widest opacity-70 truncate mb-0.5 flex items-center gap-1">
                      {(status === 'pending' || status === 'active' || status === 'time_pending') && (
                        <Clock size={10} className={status === 'active' ? 'text-indigo-400' : status === 'time_pending' ? 'text-slate-500' : 'text-amber-500'} />
                      )}
                      {format12h(block.startTime)} - {format12h(block.endTime)}
                    </div>
                    <h3 className={`text-[10px] md:text-xs font-bold truncate leading-tight ${status === 'time_pending' ? 'text-slate-400' : 'text-white'}`}>
                      {block.title}
                    </h3>
                    {block.subject && status !== 'time_pending' && (
                      <div className="mt-1">
                        <span className="text-[7px] font-black px-1 py-0.5 rounded bg-white/10 uppercase tracking-tighter whitespace-nowrap">
                          {block.subject}
                        </span>
                      </div>
                    )}
                    {status === 'time_pending' && (
                      <div className="mt-1">
                         <span className="text-[7px] font-black px-1 py-0.5 rounded bg-white/5 text-slate-500 uppercase tracking-tighter whitespace-nowrap">
                          LOCKED
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {status !== 'time_pending' && (
                    <div className="flex flex-row items-center gap-1 shrink-0 bg-black/20 p-1 rounded-lg md:rounded-xl border border-white/5">
                      {(['completed', 'partial', 'missed'] as CompletionType[]).map(type => {
                        const isActive = status === type;
                        let btnColor = 'bg-black/20 text-white/40 border-white/5';
                        if (isActive) {
                          if (type === 'completed') btnColor = 'bg-emerald-500 text-white border-emerald-400 shadow-emerald-500/50';
                          else if (type === 'partial') btnColor = 'bg-blue-500 text-white border-blue-400 shadow-blue-500/50';
                          else if (type === 'missed') btnColor = 'bg-rose-500 text-white border-rose-400 shadow-rose-500/50';
                        }

                        return (
                          <button
                            key={type}
                            onClick={() => onUpdateStatus(block.id, today, type)}
                            className={`flex items-center justify-center w-6 h-6 md:w-8 md:h-8 rounded md:rounded-lg border transition-all ${btnColor}`}
                          >
                            {type === 'completed' && <CheckCircle2 size={12} />}
                            {type === 'partial' && <Circle size={12} />}
                            {type === 'missed' && <AlertCircle size={12} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                {status === 'pending' && (
                  <div className="absolute top-0 right-0 p-1">
                    <div className="bg-amber-500 text-black text-[7px] font-black px-1 rounded-sm animate-pulse">PENDING ACTION</div>
                  </div>
                )}
                {status === 'active' && (
                  <div className="absolute top-0 right-0 p-1">
                    <div className="bg-indigo-500 text-white text-[7px] font-black px-1 rounded-sm animate-pulse">IN PROGRESS</div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="absolute left-0 right-0 z-50 flex items-center pointer-events-none" style={{ top: nowDec * HOUR_HEIGHT }}>
            <div className="bg-rose-500 text-white text-[8px] md:text-[9px] font-black px-1.5 md:px-2 py-0.5 rounded-full shadow-lg -ml-4 md:-ml-6">LIVE</div>
            <div className="flex-1 h-[2px] bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,1)]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
