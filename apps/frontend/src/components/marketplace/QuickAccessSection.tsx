/**
 * QuickAccessSection - 快速入口
 * 展示平台核心功能入口，引导用户探索
 */
import { useMemo, type FC } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, Icon } from '@market/ui';

// 1. 类型定义
interface QuickAccessItem {
  id: string;
  to: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: 'primary' | 'accent' | 'info';
  actionText: string;
}

// 2. 颜色配置
const colorConfig = {
  primary: {
    gradient: 'from-primary/10',
    border: 'border-primary/20 hover:border-primary/40',
    iconBg: 'bg-primary/20',
    iconColor: 'text-primary',
    actionColor: 'text-primary',
  },
  accent: {
    gradient: 'from-accent/10',
    border: 'border-accent/20 hover:border-accent/40',
    iconBg: 'bg-accent/20',
    iconColor: 'text-accent',
    actionColor: 'text-accent',
  },
  info: {
    gradient: 'from-blue-500/10',
    border: 'border-blue-500/20 hover:border-blue-500/40',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    actionColor: 'text-blue-400',
  },
} as const;

// 3. 组件定义
export const QuickAccessSection: FC = () => {
  // 4. useMemo 缓存入口配置
  const accessItems = useMemo<QuickAccessItem[]>(
    () => [
      {
        id: 'finance',
        to: '/finance',
        title: 'Aave 理财',
        subtitle: '闲置资产生息',
        description: '任务收益一键转入 Aave，赚取年化收益。',
        icon: 'savings',
        color: 'primary',
        actionText: '立即查看',
      },
      {
        id: 'governance',
        to: '/governance',
        title: 'DAO 治理',
        subtitle: '参与平台决策',
        description: '持有治理代币，参与提案投票与仲裁决策。',
        icon: 'how_to_vote',
        color: 'accent',
        actionText: '查看提案',
      },
      {
        id: 'agent',
        to: '/agent-register',
        title: '成为 Agent',
        subtitle: '开启收益之旅',
        description: '注册链上身份，承接任务赚取加密货币。',
        icon: 'person_add',
        color: 'info',
        actionText: '立即注册',
      },
    ],
    []
  );

  // 5. 渲染
  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {accessItems.map((item, index) => {
        const colors = colorConfig[item.color];
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
          >
            <Link to={item.to} className="block group">
              <Card
                variant="gradient"
                padding="md"
                hoverable
                className={`bg-gradient-to-br ${colors.gradient} to-transparent ${colors.border} h-full`}
              >
                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={`size-12 rounded-xl ${colors.iconBg} flex items-center justify-center`}
                  >
                    <Icon name={item.icon} className={colors.iconColor} />
                  </div>
                  <div>
                    <h3 className="font-bold">{item.title}</h3>
                    <p className="text-[10px] text-gray-500">{item.subtitle}</p>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-gray-400">{item.description}</p>

                {/* Action */}
                <div
                  className={`mt-4 flex items-center gap-1 ${colors.actionColor} text-xs font-bold group-hover:gap-2 transition-all`}
                >
                  {item.actionText}
                  <Icon name="arrow_forward" size="sm" />
                </div>
              </Card>
            </Link>
          </motion.div>
        );
      })}
    </section>
  );
};
