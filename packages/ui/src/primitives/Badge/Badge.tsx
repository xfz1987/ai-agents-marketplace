/**
 * Badge - 状态标签组件
 * 用于显示状态、类别等信息
 */
import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 变体样式 */
  variant?:
    | "default"
    | "primary"
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "accent";
  /** 尺寸 */
  size?: "sm" | "md";
  /** 是否带动画圆点 */
  dot?: boolean;
  /** 图标 */
  icon?: string;
}

const variantClasses: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-surface-dark text-gray-400",
  primary: "bg-primary/20 text-primary border-primary/30",
  success: "bg-green-500/20 text-green-400 border-green-500/30",
  warning: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  danger: "bg-red-500/20 text-red-400 border-red-500/30",
  info: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  accent: "bg-accent/20 text-accent border-accent/30",
};

const sizeClasses: Record<NonNullable<BadgeProps["size"]>, string> = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-3 py-1 text-xs",
};

export const Badge: React.FC<BadgeProps> = ({
  variant = "default",
  size = "sm",
  dot = false,
  icon,
  className = "",
  children,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center gap-1.5 rounded-full font-bold uppercase tracking-widest border";

  return (
    <span
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`size-1.5 rounded-full animate-pulse ${
            variant === "default"
              ? "bg-gray-400"
              : variant === "primary"
                ? "bg-primary"
                : variant === "success"
                  ? "bg-green-400"
                  : variant === "warning"
                    ? "bg-yellow-400"
                    : variant === "danger"
                      ? "bg-red-400"
                      : variant === "info"
                        ? "bg-blue-400"
                        : "bg-accent"
          }`}
        />
      )}
      {icon && (
        <span className="material-symbols-outlined text-[10px]">{icon}</span>
      )}
      {children}
    </span>
  );
};
