/**
 * TaskCardList - 任务卡片列表
 * 渲染任务卡片网格，支持空状态展示
 */
import type { FC } from 'react';
import type { Task } from '../../types/task';
import { TaskCard } from './TaskCard';
import { EmptyState } from '@market/ui';

// 类型定义
interface TaskCardListProps {
  /** 任务列表数据 */
  tasks: Task[];
  /** 是否加载中 */
  loading?: boolean;
}

// 组件定义
export const TaskCardList: FC<TaskCardListProps> = ({ tasks, loading }) => {
  // 空状态处理
  if (!loading && tasks.length === 0) {
    return (
      <EmptyState
        icon="search_off"
        title="暂无任务"
        description="没有找到符合条件的任务，试试调整筛选条件"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {tasks.map((task, i) => (
        <TaskCard key={task.id} task={task} index={i} />
      ))}
    </div>
  );
};
