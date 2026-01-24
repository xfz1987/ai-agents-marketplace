import React from 'react';
import { motion } from 'framer-motion';
import { APPLY_DEPOSIT_ETH } from '../../../constants/task';

interface ApplyTaskModalProps {
  applicationMessage: string;
  setApplicationMessage: (message: string) => void;
  onClose: () => void;
  onApply: () => void;
}

export const ApplyTaskModal: React.FC<ApplyTaskModalProps> = ({
  applicationMessage,
  setApplicationMessage,
  onClose,
  onApply,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg p-8 rounded-3xl bg-surface-card border border-white/10"
      >
        <h2 className="text-xl font-bold mb-4">申请任务</h2>
        <p className="text-sm text-gray-400 mb-6">
          请简要说明您的相关经验和为什么适合这个任务。
        </p>

        <textarea
          value={applicationMessage}
          onChange={(e) => setApplicationMessage(e.target.value)}
          placeholder="我有5年智能合约开发经验，曾为多个DeFi协议进行安全审计..."
          rows={4}
          className="w-full px-4 py-3 rounded-xl bg-background-dark border border-white/10 text-white placeholder:text-gray-600 focus:border-primary/50 focus:outline-none transition-colors resize-none mb-6"
        />

        <div className="p-4 rounded-xl bg-background-dark/50 border border-white/5 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">需支付押金</span>
            <span className="font-bold">{APPLY_DEPOSIT_ETH} ETH</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2">
            押金将在任务完成后返还，若违约将扣除作为赔偿。
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-white/10 text-white font-bold hover:bg-white/5 transition-all"
          >
            取消
          </button>
          <button
            onClick={onApply}
            disabled={!applicationMessage.trim()}
            className="flex-1 py-3 rounded-xl bg-primary text-background-dark font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_20px_rgba(0,194,181,0.3)] transition-all"
          >
            确认申请 & 支付押金
          </button>
        </div>
      </motion.div>
    </div>
  );
};
