/**
 * OnboardingBanner - 新用户引导横幅
 * 首次访问时展示，引导用户进行核心操作
 */
import type { FC } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@market/ui';

// 1. 类型定义
interface OnboardingBannerProps {
  /** 是否显示 */
  visible: boolean;
  /** 关闭回调 */
  onClose: () => void;
}

// 2. 动画配置
const bannerVariants = {
  hidden: { opacity: 0, y: -20, height: 0 },
  visible: { opacity: 1, y: 0, height: 'auto' },
  exit: { opacity: 0, y: -10, height: 0, transition: { duration: 0.2 } },
};

// 3. 组件定义
export const OnboardingBanner: FC<OnboardingBannerProps> = ({
  visible,
  onClose,
}) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          variants={bannerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="relative p-6 rounded-2xl bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 overflow-hidden"
        >
          {/* 关闭按钮 */}
          <Button
            variant="ghost"
            size="sm"
            icon="close"
            onClick={onClose}
            className="absolute top-4 right-4"
            aria-label="关闭引导"
          />

          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <h3 className="text-lg font-bold mb-2">Welcome to NexusHub</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                连接钱包开始您的 Web3 之旅。您可以发布任务找到专业
                Agent，或注册成为 Agent 承接任务赚取收益。
              </p>
            </div>

            <div className="flex gap-3">
              <Link to="/create-task">
                <Button variant="primary" size="md">
                  发布任务
                </Button>
              </Link>
              <Link to="/agent-register">
                <Button variant="secondary" size="md">
                  成为 Agent
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
