/**
 * Avatar - 头像组件
 * 支持图片、文字和图标头像
 */
import React from "react";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 图片地址 */
  src?: string;
  /** 替代文本 */
  alt?: string;
  /** 尺寸 */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** 是否显示为圆形 */
  rounded?: boolean;
  /** 图标（无图片时显示） */
  icon?: string;
  /** 文字（无图片和图标时显示） */
  text?: string;
  /** 状态指示器 */
  status?: "online" | "offline" | "busy" | "away";
}

const sizeClasses: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-12 text-base",
  xl: "size-16 text-lg",
};

const statusColors: Record<NonNullable<AvatarProps["status"]>, string> = {
  online: "bg-green-500",
  offline: "bg-gray-500",
  busy: "bg-red-500",
  away: "bg-yellow-500",
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = "",
  size = "md",
  rounded = true,
  icon,
  text,
  status,
  className = "",
  ...props
}) => {
  const baseClasses = `relative inline-flex items-center justify-center bg-surface-dark border border-white/10 overflow-hidden ${rounded ? "rounded-full" : "rounded-lg"}`;

  const renderContent = () => {
    if (src) {
      return (
        <img
          src={src}
          alt={alt}
          className="size-full object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      );
    }
    if (icon) {
      return (
        <span className="material-symbols-outlined text-gray-400">{icon}</span>
      );
    }
    if (text) {
      return (
        <span className="font-bold text-gray-400 uppercase">
          {text.slice(0, 2)}
        </span>
      );
    }
    return (
      <span className="material-symbols-outlined text-gray-500">person</span>
    );
  };

  return (
    <div
      className={`${baseClasses} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {renderContent()}
      {status && (
        <span
          className={`absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-background-dark ${statusColors[status]}`}
        />
      )}
    </div>
  );
};
