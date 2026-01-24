/**
 * Icon - 图标组件
 * 基于 Material Symbols Outlined 的图标封装
 */
import React from "react";

export interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** 图标名称（Material Symbols 图标名） */
  name: string;
  /** 尺寸 */
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  /** 是否填充 */
  filled?: boolean;
  /** 颜色类名 */
  color?: string;
}

const sizeClasses: Record<NonNullable<IconProps["size"]>, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-2xl",
};

export const Icon: React.FC<IconProps> = ({
  name,
  size = "md",
  filled = false,
  color,
  className = "",
  style,
  ...props
}) => {
  return (
    <span
      className={`material-symbols-outlined ${sizeClasses[size]} ${color || ""} ${className}`}
      style={{
        fontVariationSettings: filled ? "'FILL' 1" : undefined,
        ...style,
      }}
      {...props}
    >
      {name}
    </span>
  );
};
