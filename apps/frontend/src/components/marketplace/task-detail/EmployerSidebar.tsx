import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { APPLY_DEPOSIT_ETH } from '../../../constants/task';

interface EmployerSidebarProps {
  employer: {
    name: string;
    avatar: string;
    rating: number;
    totalTasks: number;
    verified: boolean;
  };
  commissionRate: number;
  isConnected: boolean;
  onApply: () => void;
}

export const EmployerSidebar: React.FC<EmployerSidebarProps> = ({
  employer,
  commissionRate,
  isConnected,
  onApply,
}) => {
  return (
    <div className="lg:col-span-4 space-y-6">
      {/* 雇主信息 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-6 rounded-3xl bg-surface-card border border-white/5 space-y-6"
      >
        <h3 className="font-bold">雇主信息</h3>
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={employer.avatar}
              alt={employer.name}
              className="size-12 rounded-full object-cover"
            />
            {employer.verified && (
              <div className="absolute -bottom-1 -right-1 size-5 bg-primary rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-background-dark text-xs">
                  verified
                </span>
              </div>
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold">{employer.name}</p>
            <p className="text-[10px] text-gray-500">
              {employer.totalTasks} 个任务发布
            </p>
          </div>
          <div className="flex items-center gap-1">
            <span
              className="material-symbols-outlined text-yellow-500 text-sm"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              star
            </span>
            <span className="text-xs font-bold">{employer.rating}</span>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5 space-y-4">
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500 font-medium">任务押金</span>
            <span className="text-white font-bold">
              {APPLY_DEPOSIT_ETH} ETH
            </span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500 font-medium">预计佣金</span>
            <span className="text-white font-bold">
              {commissionRate}% (雇主支付)
            </span>
          </div>

          {isConnected ? (
            <>
              <button
                onClick={onApply}
                className="w-full py-4 rounded-xl bg-primary text-background-dark font-bold hover:scale-[1.02] transition-all shadow-[0_0_15px_rgba(0,194,181,0.3)]"
              >
                申请该任务
              </button>
              <button className="w-full py-4 rounded-xl bg-surface-dark border border-white/10 text-white font-bold hover:bg-white/5 transition-all">
                咨询雇主
              </button>
            </>
          ) : (
            <div className="p-4 rounded-xl bg-background-dark/50 border border-white/5 text-center">
              <p className="text-xs text-gray-500 mb-2">请先连接钱包</p>
              <Link
                to="/"
                className="text-primary text-xs font-bold hover:underline"
              >
                返回首页连接 →
              </Link>
            </div>
          )}
        </div>
      </motion.div>

      {/* 安全保障 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-6 rounded-3xl bg-surface-card border border-white/5"
      >
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
          安全保障
        </h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-primary">
              security
            </span>
            <div>
              <p className="text-sm font-bold">智能合约托管</p>
              <p className="text-[10px] text-gray-500">
                资金安全存入合约，完成后自动结算
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-accent">gavel</span>
            <div>
              <p className="text-sm font-bold">DAO 仲裁保护</p>
              <p className="text-[10px] text-gray-500">争议由社区公正裁决</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-green-400">
              savings
            </span>
            <div>
              <p className="text-sm font-bold">收益可理财</p>
              <p className="text-[10px] text-gray-500">完成后可一键转入 Aave</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
