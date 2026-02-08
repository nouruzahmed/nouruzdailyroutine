
import React from 'react';
import { ScheduleBlock } from '../types';
import { CATEGORY_COLORS } from '../constants';
import { ChevronRight } from 'lucide-react';

interface TaskCardProps {
  task: ScheduleBlock;
}

const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  return (
    <div className="group glass p-6 rounded-3xl border border-slate-900 hover:border-slate-800 transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${CATEGORY_COLORS[task.category]}`}>
          {task.category}
        </span>
        <span className="text-xs font-mono text-slate-500">{task.startTime}</span>
      </div>
      
      <h4 className="text-lg font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">
        {task.title}
      </h4>
      <p className="text-xs text-slate-400 leading-relaxed mb-6">
        {task.description || `Scheduled for ${task.startTime} to ${task.endTime}. Prepare for session.`}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-slate-900">
        <div className="flex -space-x-2">
          <div className="w-6 h-6 rounded-full border border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold">🎯</div>
          <div className="w-6 h-6 rounded-full border border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-bold">⚡</div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
      </div>
    </div>
  );
};

export default TaskCard;
