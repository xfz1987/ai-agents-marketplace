/**
 * FilterGroup - 筛选按钮组组件
 * 用于状态、技能等筛选场景
 */
import React from "react";

export interface FilterOption<T = string> {
  id: T;
  label: string;
  icon?: string;
  count?: number;
}

export interface FilterGroupProps<T = string> {
  /** 选项列表 */
  options: FilterOption<T>[];
  /** 当前选中值（单选） */
  value?: T;
  /** 当前选中值（多选） */
  values?: T[];
  /** 选择变化回调（单选） */
  onChange?: (value: T) => void;
  /** 选择变化回调（多选） */
  onMultiChange?: (values: T[]) => void;
  /** 是否支持多选 */
  multiple?: boolean;
  /** 尺寸 */
  size?: "sm" | "md";
  /** 容器类名 */
  className?: string;
}

const sizeClasses: Record<"sm" | "md", string> = {
  sm: "px-2 py-1 text-[10px]",
  md: "px-3 py-1.5 text-xs",
};

export function FilterGroup<T extends string = string>({
  options,
  value,
  values = [],
  onChange,
  onMultiChange,
  multiple = false,
  size = "md",
  className = "",
}: FilterGroupProps<T>) {
  const isSelected = (id: T) => {
    if (multiple) {
      return values.includes(id);
    }
    return value === id;
  };

  const handleClick = (id: T) => {
    if (multiple && onMultiChange) {
      const newValues = values.includes(id)
        ? values.filter((v) => v !== id)
        : [...values, id];
      onMultiChange(newValues);
    } else if (onChange) {
      onChange(id);
    }
  };

  return (
    <div
      className={`flex gap-1 p-1 bg-surface-dark rounded-xl border border-white/5 flex-wrap ${className}`}
    >
      {options.map((option) => (
        <button
          key={option.id}
          onClick={() => handleClick(option.id)}
          className={`${sizeClasses[size]} rounded-lg font-bold transition-all inline-flex items-center gap-1 ${
            isSelected(option.id)
              ? "bg-primary text-background-dark"
              : "text-gray-500 hover:text-white"
          }`}
        >
          {option.icon && (
            <span className="material-symbols-outlined text-[10px]">
              {option.icon}
            </span>
          )}
          {option.label}
          {option.count !== undefined && (
            <span
              className={`px-1 rounded text-[9px] ${
                isSelected(option.id) ? "bg-white/20" : "bg-white/10"
              }`}
            >
              {option.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
