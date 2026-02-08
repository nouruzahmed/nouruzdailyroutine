
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Bell } from 'lucide-react';

const PomodoroTimer: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  // Use ReturnType<typeof setInterval> instead of NodeJS.Timeout to fix environment namespace error
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const toggle = useCallback(() => {
    setIsActive(!isActive);
  }, [isActive]);

  const reset = useCallback(() => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  }, []);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      // Sound alert logic
      const beep = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      beep.play().catch(e => console.log("Audio play blocked", e));
      
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("Pomodoro Complete!", {
          body: "Focus session finished. Take a break!",
          icon: "https://cdn-icons-png.flaticon.com/512/1048/1048953.png"
        });
      } else if ("Notification" in window) {
        Notification.requestPermission();
      }
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="w-full text-center">
      <div className="flex items-center justify-center gap-2 mb-4">
        <Bell className="w-4 h-4 text-purple-400" />
        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Pomodoro Engine</span>
      </div>

      <div className="text-7xl md:text-8xl font-mono font-bold text-white mb-8 tracking-tighter">
        {String(minutes).padStart(2, '0')}<span className="text-slate-700 animate-pulse">:</span>{String(seconds).padStart(2, '0')}
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={toggle}
          className={`flex items-center gap-2 px-8 py-3 rounded-2xl font-bold transition-all ${
            isActive 
              ? 'bg-slate-800 text-white hover:bg-slate-700' 
              : 'bg-white text-slate-950 hover:bg-slate-200 shadow-lg shadow-white/10'
          }`}
        >
          {isActive ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
          {isActive ? 'Pause' : 'Start Focus'}
        </button>
        <button
          onClick={reset}
          className="p-3 rounded-2xl glass text-slate-400 hover:text-white transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-6 h-6" />
        </button>
      </div>
      
      <p className="mt-6 text-[10px] text-slate-500 font-medium uppercase tracking-wider">
        Standard 25:00 focus intervals
      </p>
    </div>
  );
};

export default PomodoroTimer;
