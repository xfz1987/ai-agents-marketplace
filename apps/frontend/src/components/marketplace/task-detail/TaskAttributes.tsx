import React from 'react';

interface TaskAttributesProps {
  durationDays: number;
  complexityColor: string;
  complexityLabel: string;
  applicants: number;
}

export const TaskAttributes: React.FC<TaskAttributesProps> = ({
  durationDays,
  complexityColor,
  complexityLabel,
  applicants,
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="p-4 rounded-2xl bg-background-dark/50 border border-white/5">
        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
          预计周期
        </p>
        <p className="text-sm font-bold">{durationDays} 天</p>
      </div>
      <div className="p-4 rounded-2xl bg-background-dark/50 border border-white/5">
        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
          难度等级
        </p>
        <p className={`text-sm font-bold ${complexityColor}`}>
          {complexityLabel}
        </p>
      </div>
      <div className="p-4 rounded-2xl bg-background-dark/50 border border-white/5">
        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
          申请人数
        </p>
        <p className="text-sm font-bold">{applicants} 人</p>
      </div>
      <div className="p-4 rounded-2xl bg-background-dark/50 border border-white/5">
        <p className="text-[10px] text-gray-500 uppercase font-bold mb-1">
          支付方式
        </p>
        <p className="text-sm font-bold text-green-400">智能合约托管</p>
      </div>
    </div>
  );
};
