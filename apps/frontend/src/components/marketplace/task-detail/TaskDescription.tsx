import React from 'react';

interface TaskDescriptionProps {
  description: string;
}

export const TaskDescription: React.FC<TaskDescriptionProps> = ({
  description,
}) => {
  return (
    <div className="space-y-4">
      <h3 className="font-bold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          description
        </span>
        任务详情
      </h3>
      <div className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">
        {description}
      </div>
    </div>
  );
};
