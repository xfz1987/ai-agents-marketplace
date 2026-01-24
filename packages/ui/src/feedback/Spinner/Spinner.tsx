/**
 * Spinner - 加载指示器组件
 * 用于异步操作的加载状态展示
 */
import React from "react";

export interface SpinnerProps {
  /** 尺寸 */
  size?: "sm" | "md" | "lg";
  /** 颜色类名 */
  color?: string;
  /** 容器类名 */
  className?: string;
}

const sizeClasses: Record<NonNullable<SpinnerProps["size"]>, string> = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-8 border-3",
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = "md",
  color = "border-primary",
  className = "",
}) => {
  return (
    <div
      className={`${sizeClasses[size]} rounded-full border-t-transparent ${color} animate-spin ${className}`}
    />
  );
};

export interface LoadingOverlayProps {
  /** 是否显示 */
  visible: boolean;
  /** 加载文字 */
  text?: string;
  /** 是否全屏 */
  fullScreen?: boolean;
  /** 容器类名 */
  className?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  text,
  fullScreen = false,
  className = "",
}) => {
  if (!visible) return null;

  const containerClasses = fullScreen
    ? "fixed inset-0 z-50"
    : "absolute inset-0";

  return (
    <div
      className={`${containerClasses} flex items-center justify-center bg-background-dark/80 backdrop-blur-sm ${className}`}
    >
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        {text && <span className="text-sm text-gray-400">{text}</span>}
      </div>
    </div>
  );
};
