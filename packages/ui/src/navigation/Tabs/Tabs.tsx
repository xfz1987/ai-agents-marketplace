/**
 * Tabs - 标签页切换组件
 * 支持带动画的下划线指示器
 */
import React from "react";
import { motion } from "framer-motion";

export interface TabItem {
  id: string;
  label: string;
  icon?: string;
  badge?: string | number;
}

export interface TabsProps {
  /** 标签列表 */
  items: TabItem[];
  /** 当前激活的标签ID */
  activeId: string;
  /** 切换回调 */
  onChange: (id: string) => void;
  /** 变体样式 */
  variant?: "underline" | "pills" | "bordered";
  /** 尺寸 */
  size?: "sm" | "md" | "lg";
  /** 是否占满宽度 */
  fullWidth?: boolean;
  /** 容器类名 */
  className?: string;
}

const sizeClasses: Record<NonNullable<TabsProps["size"]>, string> = {
  sm: "text-xs px-3 py-1.5",
  md: "text-sm px-4 py-2",
  lg: "text-base px-6 py-3",
};

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  variant = "underline",
  size = "md",
  fullWidth = false,
  className = "",
}) => {
  if (variant === "pills") {
    return (
      <div
        className={`flex gap-1 p-1 bg-surface-dark rounded-xl border border-white/5 ${fullWidth ? "w-full" : "inline-flex"} ${className}`}
      >
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`${sizeClasses[size]} rounded-lg font-bold transition-all ${fullWidth ? "flex-1" : ""} ${
              activeId === item.id
                ? "bg-primary text-background-dark"
                : "text-gray-500 hover:text-white"
            }`}
          >
            {item.icon && (
              <span className="material-symbols-outlined text-sm mr-1.5">
                {item.icon}
              </span>
            )}
            {item.label}
            {item.badge && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-white/10 text-[10px]">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  if (variant === "bordered") {
    return (
      <div
        className={`flex border-b border-white/10 ${fullWidth ? "w-full" : "inline-flex"} ${className}`}
      >
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onChange(item.id)}
            className={`relative ${sizeClasses[size]} font-bold transition-all border-b-2 -mb-px ${fullWidth ? "flex-1" : ""} ${
              activeId === item.id
                ? "text-primary border-primary"
                : "text-gray-500 border-transparent hover:text-white hover:border-white/20"
            }`}
          >
            {item.icon && (
              <span className="material-symbols-outlined text-sm mr-1.5">
                {item.icon}
              </span>
            )}
            {item.label}
            {item.badge && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px]">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }

  // Default: underline with motion
  return (
    <div
      className={`flex ${fullWidth ? "w-full" : "inline-flex"} ${className}`}
    >
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={`relative ${sizeClasses[size]} font-bold transition-all ${fullWidth ? "flex-1" : ""} ${
            activeId === item.id ? "text-white" : "text-gray-500 hover:text-white"
          }`}
        >
          {item.icon && (
            <span className="material-symbols-outlined text-sm mr-1.5">
              {item.icon}
            </span>
          )}
          {item.label}
          {item.badge && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-primary/20 text-primary text-[10px]">
              {item.badge}
            </span>
          )}
          {activeId === item.id && (
            <motion.div
              layoutId="tab-underline"
              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
            />
          )}
        </button>
      ))}
    </div>
  );
};
