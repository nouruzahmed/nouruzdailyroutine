
import React from 'react';
import { ScheduleBlock } from '../types';
import { CATEGORY_COLORS } from '../constants';

interface TimelineProps {
  currentTime: number;
  schedule: ScheduleBlock[];
}

const Timeline: React.FC<TimelineProps> = ({ currentTime, schedule }) => {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const HOUR_HEIGHT = 80;

  const getPosition = (timeStr: string) => {
    const [h, m] = timeStr.split(':').map(Number);
    return (h + m / 60) * HOUR_HEIGHT;
  };

  const getDurationHeight = (start: string, end: string) => {
    const [sh, sm] = start.split(':').map(Number);
    let [eh, em] = end.split(':').map(Number);
    
    // Cross midnight
    if (eh < sh || (eh === sh && em < sm)) eh += 24;
    
    return ((eh + em / 60) - (sh + sm / 60)) * HOUR_HEIGHT;
  };

  return (
    <div className="relative font-mono" style={{ height: 24 * HOUR_HEIGHT }}>
      {/* Hour markers */}
      {hours.map((h) => (
        <div 
          key={h} 
          className="absolute w-full flex items-center border-t border-slate-800/50" 
          style={{ top: h * HOUR_HEIGHT, height: HOUR_HEIGHT }}
        >
          <span className="text-[10px] text-slate-600 font-medium w-8 -mt-2">
            {String(h).padStart(2, '0')}:00
          </span>
          <div className="flex-1 ml-2 border-t border-slate-900"></div>
        </div>
      ))}

      {/* Schedule Blocks */}
      {schedule.map((block) => {
        const top = getPosition(block.startTime);
        const height = Math.max(getDurationHeight(block.startTime, block.endTime), 2); // Minimum visible height
        
        // Skip blocks that don't have duration for background (like Wake Up marker)
        if (height <= 2 && block.startTime === block.endTime) return null;

        return (
          <div
            key={block.id}
            className={`absolute left-10 right-2 rounded-lg border-l-2 transition-all hover:brightness-125 z-10 p-2 overflow-hidden ${CATEGORY_COLORS[block.category]}`}
            style={{ 
              top, 
              height,
              opacity: 0.85
            }}
          >
            <div className="text-[10px] font-bold leading-none truncate">{block.title}</div>
            <div className="text-[8px] opacity-70 mt-1">{block.startTime}</div>
          </div>
        );
      })}

      {/* Special event markers (point markers) */}
      {schedule.map((block) => {
        if (block.startTime !== block.endTime) return null;
        return (
          <div 
            key={block.id}
            className="absolute left-8 -ml-1.5 w-3 h-3 rounded-full border-2 border-white bg-slate-950 z-20 shadow-[0_0_8px_rgba(255,255,255,0.5)]"
            style={{ top: getPosition(block.startTime) }}
            title={block.title}
          ></div>
        );
      })}

      {/* Current Time Indicator */}
      <div 
        className="absolute left-0 right-0 z-30 flex items-center pointer-events-none transition-all duration-1000"
        style={{ top: currentTime * HOUR_HEIGHT }}
      >
        <div className="w-10 h-6 bg-blue-500 text-white flex items-center justify-center rounded-sm text-[10px] font-bold -ml-1">
          NOW
        </div>
        <div className="flex-1 h-[2px] bg-gradient-to-r from-blue-500 to-transparent shadow-[0_0_10px_rgba(59,130,246,0.8)]"></div>
      </div>
    </div>
  );
};

export default Timeline;
