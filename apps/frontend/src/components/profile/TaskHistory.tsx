import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

interface TaskHistoryItem {
  id: number;
  title: string;
  status: 'in_progress' | 'completed' | 'disputed';
  budget: string;
  date: string;
  role: 'employer' | 'agent';
}

const STATUS_CONFIG = {
  in_progress: {
    label: '进行中',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
  },
  completed: {
    label: '已完成',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
  },
  disputed: {
    label: '争议中',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
  },
};

interface TaskHistoryProps {
  tasks: TaskHistoryItem[];
}

export const TaskHistory: React.FC<TaskHistoryProps> = ({ tasks }) => {
  return (
    <motion.div
      key="tasks"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      {tasks.map((task) => (
        <div
          key={task.id}
          className="p-5 rounded-2xl bg-surface-card border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 group hover:border-primary/30 transition-all"
        >
          <div className="flex gap-4 items-center">
            <div className="size-10 rounded-xl bg-surface-dark flex items-center justify-center text-primary">
              <span className="material-symbols-outlined">
                {task.role === 'agent' ? 'engineering' : 'business_center'}
              </span>
            </div>
            <div>
              <h4 className="font-bold text-sm">{task.title}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    STATUS_CONFIG[task.status].bg
                  } ${STATUS_CONFIG[task.status].color}`}
                >
                  {STATUS_CONFIG[task.status].label}
                </span>
                <span className="text-[10px] text-gray-500">{task.date}</span>
                <span className="text-[10px] text-gray-500 px-1.5 py-0.5 rounded bg-surface-dark">
                  {task.role === 'agent' ? '承接' : '发布'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-display font-bold">
              {task.budget}
            </span>
            <Link
              to={`/task/${task.id}`}
              className="px-3 py-1.5 rounded-lg bg-white/5 text-xs font-bold hover:bg-primary hover:text-background-dark transition-all"
            >
              查看
            </Link>
          </div>
        </div>
      ))}

      <button className="w-full py-3 rounded-xl border border-white/10 text-gray-400 text-sm font-bold hover:border-primary/30 hover:text-primary transition-all">
        加载更多
      </button>
    </motion.div>
  );
};
