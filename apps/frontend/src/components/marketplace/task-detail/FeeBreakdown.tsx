import React from 'react';

interface FeeBreakdownProps {
  budgetEth: string;
  commission: {
    rate: number;
    amount: string;
    agentReceives: string;
  };
}

export const FeeBreakdown: React.FC<FeeBreakdownProps> = ({
  budgetEth,
  commission,
}) => {
  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 border border-primary/20">
      <h3 className="font-bold mb-4 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">
          receipt_long
        </span>
        费用明细（链上透明）
      </h3>
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">任务预算</span>
          <span className="font-display font-bold">{budgetEth} ETH</span>
        </div>
        <div className="flex justify-between items-center text-sm">
          <span className="text-gray-400">平台佣金 ({commission.rate}%)</span>
          <span className="font-display font-bold text-yellow-400">
            -{commission.amount} ETH
          </span>
        </div>
        <div className="border-t border-white/10 pt-3 flex justify-between items-center text-sm">
          <span className="text-gray-400">您将获得</span>
          <span className="font-display font-bold text-green-400 text-lg">
            {commission.agentReceives} ETH
          </span>
        </div>
      </div>
    </div>
  );
};
