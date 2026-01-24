/**
 * Button - 通用按钮组件
 * 支持多种变体、尺寸和状态
 */
import React from "react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** 按钮变体样式 */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gradient";
  /** 按钮尺寸 */
  size?: "sm" | "md" | "lg";
  /** 是否加载中 */
  loading?: boolean;
  /** 图标 */
  icon?: string;
  /** 图标位置 */
  iconPosition?: "left" | "right";
  /** 是否占满宽度 */
  fullWidth?: boolean;
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-primary text-background-dark hover:shadow-[0_0_20px_rgba(0,194,181,0.4)]",
  secondary:
    "bg-surface-dark border border-white/10 text-white hover:bg-white/5",
  ghost: "bg-transparent text-gray-400 hover:text-white hover:bg-white/5",
  danger:
    "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20",
  gradient:
    "bg-gradient-to-r from-primary to-accent text-white hover:shadow-[0_0_30px_rgba(0,194,181,0.4)]",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  sm: "px-3 py-1.5 text-xs gap-1",
  md: "px-4 py-2 text-sm gap-2",
  lg: "px-8 py-3.5 text-base gap-2",
};

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  iconPosition = "left",
  fullWidth = false,
  className = "",
  disabled,
  children,
  ...props
}) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded-xl font-bold font-display transition-all active:scale-95";
  const disabledClasses = "disabled:opacity-50 disabled:cursor-not-allowed";
  const widthClass = fullWidth ? "w-full" : "";

  const iconElement = icon && (
    <span
      className={`material-symbols-outlined ${size === "sm" ? "text-sm" : size === "lg" ? "text-lg" : "text-base"}`}
    >
      {loading ? "hourglass_top" : icon}
    </span>
  );

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${disabledClasses} ${widthClass} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {iconPosition === "left" && iconElement}
      {children}
      {iconPosition === "right" && iconElement}
    </button>
  );
};
