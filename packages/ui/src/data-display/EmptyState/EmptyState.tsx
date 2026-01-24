/**
 * EmptyState - 空状态组件
 * 用于显示无数据或空列表提示
 */
import React from "react";

export interface EmptyStateProps {
  /** 图标名称 */
  icon?: string;
  /** 标题 */
  title: string;
  /** 描述文字 */
  description?: string;
  /** 操作按钮 */
  action?: React.ReactNode;
  /** 尺寸 */
  size?: "sm" | "md" | "lg";
  /** 容器类名 */
  className?: string;
}

const sizeClasses: Record<NonNullable<EmptyStateProps["size"]>, { container: string; icon: string; title: string }> = {
  sm: { container: "py-8", icon: "text-3xl", title: "text-base" },
  md: { container: "py-12", icon: "text-4xl", title: "text-xl" },
  lg: { container: "py-16", icon: "text-5xl", title: "text-2xl" },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = "inbox",
  title,
  description,
  action,
  size = "md",
  className = "",
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center ${sizeClasses[size].container} ${className}`}
    >
      <div className="size-20 mx-auto mb-6 rounded-full bg-surface-dark border border-white/10 flex items-center justify-center">
        <span
          className={`material-symbols-outlined ${sizeClasses[size].icon} text-gray-500`}
        >
          {icon}
        </span>
      </div>
      <h3
        className={`${sizeClasses[size].title} font-display font-bold mb-2`}
      >
        {title}
      </h3>
      {description && (
        <p className="text-gray-400 text-sm max-w-md mb-6">{description}</p>
      )}
      {action}
    </div>
  );
};
