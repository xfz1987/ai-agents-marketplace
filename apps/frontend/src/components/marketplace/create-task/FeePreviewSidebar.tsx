import React from 'react';
import { useFormContext } from 'react-hook-form';
import type { CreateTaskFormData } from '../../../types/task';

interface FeePreviewSidebarProps {
  commission: {
    rate: string;
    amount: string;
    agentReceives: string;
    total: string;
  };
}

export const FeePreviewSidebar: React.FC<FeePreviewSidebarProps> = ({
  commission,
}) => {
  const { watch } = useFormContext<CreateTaskFormData>();
  const values = watch();

  return (
    <div className="lg:col-span-4 space-y-6">
      <div className="sticky top-24">
        <div className="p-6 rounded-3xl bg-surface-card border border-white/5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-6">
            费用预览
          </h3>

          <div className="space-y-6">
            <div className="text-center">
              <p className="text-[10px] text-gray-500 uppercase font-bold mb-2">
                总预算
              </p>
              <p className="text-4xl font-display font-bold">
                {values.budget || '0'}{' '}
                <span className="text-xl text-gray-500">{values.token}</span>
              </p>
            </div>

            <div className="h-px bg-white/10" />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">佣金比例</span>
                <span className="font-bold text-primary">
                  {commission.rate}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">平台收取</span>
                <span className="font-bold">
                  {commission.amount} {values.token}
                </span>
              </div>
              <div className="flex justify-between text-green-400">
                <span>Agent 获得</span>
                <span className="font-bold">
                  {commission.agentReceives} {values.token}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Aave 理财提示 */}
        <div className="mt-6 p-6 rounded-3xl bg-gradient-to-br from-accent/10 to-transparent border border-accent/20">
          <div className="flex items-center gap-2 mb-3">
            <img
              src="https://app.aave.com/icons/protocols/aave.svg"
              className="size-5"
              alt="Aave"
            />
            <h4 className="font-bold text-sm">收益自动理财</h4>
          </div>
          <p className="text-[10px] text-gray-400 leading-relaxed">
            任务完成后，您的剩余资金可一键转入 Aave 理财，赚取年化收益。
          </p>
        </div>
      </div>
    </div>
  );
};
