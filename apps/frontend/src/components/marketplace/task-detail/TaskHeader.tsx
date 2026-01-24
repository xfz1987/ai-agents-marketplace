import React from 'react';

interface TaskHeaderProps {
  id: string;
  createdAtLabel: string;
  complexityColor: string;
  complexityLabel: string;
  title: string;
  tags: string[];
  budgetEth: string;
  usdValue: string;
}

export const TaskHeader: React.FC<TaskHeaderProps> = ({
  id,
  createdAtLabel,
  complexityColor,
  complexityLabel,
  title,
  tags,
  budgetEth,
  usdValue,
}) => {
  return (
    <div className="flex flex-wrap justify-between items-start gap-4">
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold uppercase">
            ID: #{id}
          </span>
          <span className="px-2 py-0.5 rounded bg-surface-dark text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            {createdAtLabel}
          </span>
          <span
            className={`px-2 py-0.5 rounded bg-yellow-500/20 text-[10px] font-bold uppercase ${complexityColor}`}
          >
            {complexityLabel}
          </span>
        </div>
        <h1 className="text-3xl font-display font-black">{title}</h1>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded bg-surface-dark text-[10px] font-bold text-gray-400 uppercase tracking-widest"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div className="bg-surface-dark rounded-2xl p-6 border border-white/5 text-right min-w-[160px]">
        <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-1">
          Total Budget
        </p>
        <p className="text-3xl font-display font-bold text-primary">
          {budgetEth} ETH
        </p>
        <p className="text-[10px] text-gray-500 mt-2">≈ ${usdValue}</p>
      </div>
    </div>
  );
};
