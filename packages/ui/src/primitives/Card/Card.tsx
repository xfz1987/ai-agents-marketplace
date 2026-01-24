/**
 * Card - 卡片容器组件
 * 用于内容分组和视觉层次
 */
import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 卡片变体 */
  variant?: "default" | "elevated" | "gradient" | "bordered";
  /** 内边距尺寸 */
  padding?: "none" | "sm" | "md" | "lg";
  /** 是否可悬停 */
  hoverable?: boolean;
  /** 是否显示边框 */
  bordered?: boolean;
  /** 圆角大小 */
  rounded?: "lg" | "xl" | "2xl" | "3xl";
}

const variantClasses: Record<NonNullable<CardProps["variant"]>, string> = {
  default: "bg-surface-card border border-white/5",
  elevated: "bg-surface-card border border-white/5 shadow-lg",
  gradient:
    "bg-gradient-to-br from-primary/10 to-transparent border border-primary/20",
  bordered: "bg-transparent border border-white/10",
};

const paddingClasses: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

const roundedClasses: Record<NonNullable<CardProps["rounded"]>, string> = {
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  "3xl": "rounded-3xl",
};

export const Card: React.FC<CardProps> = ({
  variant = "default",
  padding = "md",
  hoverable = false,
  bordered = true,
  rounded = "2xl",
  className = "",
  children,
  ...props
}) => {
  const hoverClasses = hoverable
    ? "hover:border-primary/50 hover:-translate-y-1 transition-all duration-300 cursor-pointer"
    : "";

  return (
    <div
      className={`${variantClasses[variant]} ${paddingClasses[padding]} ${roundedClasses[rounded]} ${hoverClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
