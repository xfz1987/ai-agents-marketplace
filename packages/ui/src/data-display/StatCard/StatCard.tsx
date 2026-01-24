/**
 * StatCard - 统计卡片组件
 * 用于展示关键数据指标
 */
import React from "react";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 标签/标题 */
  label: string;
  /** 数值 */
  value: string | number;
  /** 图标名称 */
  icon?: string;
  /** 趋势标签 */
  trend?: string;
  /** 趋势类型 */
  trendType?: "positive" | "negative" | "neutral";
  /** 尺寸 */
  size?: "sm" | "md" | "lg";
  /** 是否可悬停 */
  hoverable?: boolean;
}

const sizeClasses: Record<NonNullable<StatCardProps["size"]>, { container: string; value: string; label: string }> = {
  sm: { container: "p-4", value: "text-xl", label: "text-[10px]" },
  md: { container: "p-6", value: "text-3xl", label: "text-xs" },
  lg: { container: "p-8", value: "text-4xl", label: "text-sm" },
};

const trendClasses: Record<NonNullable<StatCardProps["trendType"]>, string> = {
  positive: "bg-green-500/20 text-green-400",
  negative: "bg-red-500/20 text-red-400",
  neutral: "bg-primary/20 text-primary",
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  trendType = "neutral",
  size = "md",
  hoverable = true,
  className = "",
  ...props
}) => {
  const baseClasses =
    "rounded-2xl bg-surface-card border border-white/5 flex flex-col justify-between group";
  const hoverClasses = hoverable
    ? "hover:border-primary/50 transition-colors"
    : "";

  return (
    <div
      className={`${baseClasses} ${sizeClasses[size].container} ${hoverClasses} ${className}`}
      {...props}
    >
      <div className="flex justify-between items-start text-gray-500">
        <span
          className={`${sizeClasses[size].label} font-bold uppercase tracking-wider`}
        >
          {label}
        </span>
        {icon && (
          <span className="material-symbols-outlined text-primary/60">
            {icon}
          </span>
        )}
      </div>
      <div className="flex items-end justify-between mt-4">
        <span
          className={`${sizeClasses[size].value} font-display font-bold tracking-tight`}
        >
          {value}
        </span>
        {trend && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded ${trendClasses[trendType]}`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
};
