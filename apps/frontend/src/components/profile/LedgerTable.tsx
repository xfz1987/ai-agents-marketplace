import React from 'react';
import { motion } from 'framer-motion';

interface LedgerItem {
  id: string;
  date: string;
  type: 'income' | 'yield' | 'arbitration' | 'commission';
  amount: string;
  memo: string;
  fee: string;
  txHash: string;
}

const TYPE_CONFIG = {
  income: { label: '任务收入', color: 'text-green-400', bg: 'bg-green-500/10' },
  yield: { label: '理财收益', color: 'text-primary', bg: 'bg-primary/10' },
  arbitration: { label: '仲裁奖励', color: 'text-accent', bg: 'bg-accent/10' },
  commission: {
    label: '平台佣金',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
  },
};

interface LedgerTableProps {
  items: LedgerItem[];
}

export const LedgerTable: React.FC<LedgerTableProps> = ({ items }) => {
  return (
    <motion.div
      key="ledger"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-4"
    >
      <div className="overflow-x-auto rounded-2xl bg-surface-card border border-white/5">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] text-gray-500 uppercase font-bold border-b border-white/5">
              <th className="p-4">交易 ID</th>
              <th className="p-4">日期</th>
              <th className="p-4">类别</th>
              <th className="p-4">事项</th>
              <th className="p-4 text-right">金额</th>
              <th className="p-4 text-right">佣金</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {items.map((item) => (
              <tr
                key={item.id}
                className="text-xs group hover:bg-white/5 transition-colors"
              >
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-gray-400">
                      {item.id}
                    </span>
                    <a
                      href={`https://etherscan.io/tx/${item.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <span className="material-symbols-outlined text-sm">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </td>
                <td className="p-4 text-gray-500">{item.date}</td>
                <td className="p-4">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      TYPE_CONFIG[item.type].bg
                    } ${TYPE_CONFIG[item.type].color}`}
                  >
                    {TYPE_CONFIG[item.type].label}
                  </span>
                </td>
                <td className="p-4 font-bold">{item.memo}</td>
                <td className="p-4 text-right">
                  <span
                    className={`font-display font-bold ${
                      item.amount.startsWith('+')
                        ? 'text-green-400'
                        : 'text-red-400'
                    }`}
                  >
                    {item.amount}
                  </span>
                </td>
                <td className="p-4 text-right text-gray-500">{item.fee}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 账单验证 & 导出 */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary text-sm">
            verified
          </span>
          <span className="text-xs font-bold text-gray-300">
            所有账单已通过区块链 Hash 签名验证
          </span>
        </div>
        <div className="flex gap-2">
          <button className="px-3 py-1.5 rounded-lg bg-surface-dark border border-white/10 text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-colors">
            验证签名
          </button>
          <button className="px-3 py-1.5 rounded-lg bg-primary text-background-dark text-[10px] font-bold uppercase tracking-widest hover:shadow-lg transition-all">
            下载 PDF 报表
          </button>
        </div>
      </div>
    </motion.div>
  );
};
