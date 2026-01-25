/**
 * 钱包连接按钮组件
 * 支持连接状态显示、余额展示、断开连接等功能
 */
import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { motion } from 'framer-motion';

export const WalletButton: React.FC = () => {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        openAccountModal,
        openChainModal,
        openConnectModal,
        mounted,
      }) => {
        const ready = mounted;
        const connected = ready && account && chain;

        return (
          <div
            {...(!ready && {
              'aria-hidden': true,
              style: {
                opacity: 0,
                pointerEvents: 'none',
                userSelect: 'none',
              },
            })}
          >
            {(() => {
              if (!connected) {
                return (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={openConnectModal}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-background-dark font-bold text-sm hover:shadow-[0_0_20px_rgba(0,194,181,0.4)] transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      account_balance_wallet
                    </span>
                    <span className="hidden sm:inline">连接钱包</span>
                  </motion.button>
                );
              }

              if (chain.unsupported) {
                return (
                  <button
                    onClick={openChainModal}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-bold"
                  >
                    <span className="material-symbols-outlined text-sm">
                      warning
                    </span>
                    切换网络
                  </button>
                );
              }

              return (
                <div className="flex items-center gap-3">
                  {/* 网络切换按钮 */}
                  <button
                    onClick={openChainModal}
                    className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-dark border border-white/5 text-xs font-medium text-gray-400 hover:text-white hover:border-primary/30 transition-all h-[48px]"
                  >
                    {chain.hasIcon && (
                      <div
                        className="size-5 rounded-full overflow-hidden"
                        style={{ background: chain.iconBackground }}
                      >
                        {chain.iconUrl && (
                          <img
                            alt={chain.name ?? 'Chain icon'}
                            src={chain.iconUrl}
                            className="size-5"
                          />
                        )}
                      </div>
                    )}
                    <span className="">{chain.name}</span>
                  </button>

                  {/* 账户按钮 */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={openAccountModal}
                    className="flex items-center gap-3 pl-3 pr-5 py-2 rounded-xl bg-[#0F1D1B] border border-primary/20 hover:border-primary/50 text-left transition-all h-[48px] group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                    <div className="relative flex items-center justify-center size-8 rounded-lg text-primary">
                      <span className="material-symbols-outlined text-[24px]">
                        account_balance_wallet
                      </span>
                    </div>

                    <div className="relative flex flex-col justify-center gap-0.5">
                      <span className="text-[11px] text-gray-500 font-medium leading-tight">
                        {account.displayBalance ?? '0.00 ETH'}
                      </span>
                      <span className="text-[15px] font-bold text-primary font-display leading-tight tracking-wide">
                        {account.displayName}
                      </span>
                    </div>
                  </motion.button>
                </div>
              );
            })()}
          </div>
        );
      }}
    </ConnectButton.Custom>
  );
};
