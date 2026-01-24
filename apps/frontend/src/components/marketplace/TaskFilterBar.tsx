/**
 * TaskFilterBar - 任务筛选栏
 * 提供状态、技能、预算等多维度筛选
 */
import { useMemo, useCallback, type FC } from 'react';
import { FilterGroup, Button, type FilterOption } from '@market/ui';
import type { TaskStatus } from '../../types/task';
import { STATUS_OPTIONS, BUDGET_OPTIONS, type BudgetRange } from './constants';

// 1. 类型定义
interface TaskFilterBarProps {
  /** 当前状态筛选 */
  activeStatus: 'all' | TaskStatus;
  /** 状态变化回调 */
  onStatusChange: (status: 'all' | TaskStatus) => void;
  /** 可选技能列表 */
  skillOptions: string[];
  /** 已选技能 */
  selectedSkills: string[];
  /** 技能切换回调 */
  onSkillToggle: (skill: string | 'all') => void;
  /** 预算范围 */
  budgetRange: BudgetRange;
  /** 预算变化回调 */
  onBudgetChange: (range: BudgetRange) => void;
}

// 2. 组件定义
export const TaskFilterBar: FC<TaskFilterBarProps> = ({
  activeStatus,
  onStatusChange,
  skillOptions,
  selectedSkills,
  onSkillToggle,
  budgetRange,
  onBudgetChange,
}) => {
  // 3. useMemo 缓存技能选项
  const skillFilterOptions = useMemo<FilterOption[]>(
    () => [
      { id: 'all', label: '全部技能' },
      ...skillOptions.map((skill) => ({ id: skill, label: skill })),
    ],
    [skillOptions]
  );

  // 4. useMemo 缓存预算选项 ID
  const activeBudgetId = useMemo(() => {
    const found = BUDGET_OPTIONS.find(
      (opt) =>
        opt.range.min === budgetRange.min && opt.range.max === budgetRange.max
    );
    return found?.id ?? 'all';
  }, [budgetRange]);

  // 5. useCallback 缓存回调
  const handleBudgetChange = useCallback(
    (id: string) => {
      const option = BUDGET_OPTIONS.find((opt) => opt.id === id);
      if (option) {
        onBudgetChange(option.range);
      }
    },
    [onBudgetChange]
  );

  const handleSkillChange = useCallback(
    (id: string) => {
      onSkillToggle(id === 'all' ? 'all' : id);
    },
    [onSkillToggle]
  );

  // 6. 渲染
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* 状态筛选 - 使用 FilterGroup */}
      <FilterGroup
        options={STATUS_OPTIONS}
        value={activeStatus}
        onChange={onStatusChange as (v: string) => void}
      />

      {/* 技能筛选 */}
      <FilterGroup
        options={skillFilterOptions}
        value={selectedSkills.length === 0 ? 'all' : undefined}
        values={selectedSkills}
        multiple={selectedSkills.length > 0}
        onChange={handleSkillChange}
        onMultiChange={(vals) => {
          if (vals.length === 0) {
            onSkillToggle('all');
          } else {
            // 切换最新选中的
            const newVal = vals.find((v) => !selectedSkills.includes(v));
            if (newVal) onSkillToggle(newVal);
          }
        }}
      />

      {/* 预算筛选 */}
      <FilterGroup
        options={BUDGET_OPTIONS.map((opt) => ({
          id: opt.id,
          label: opt.label,
        }))}
        value={activeBudgetId}
        onChange={handleBudgetChange}
      />

      {/* 搜索按钮 */}
      <Button variant="ghost" size="sm" icon="search" aria-label="搜索任务" />
    </div>
  );
};
