/**
 * Badge - 状态标签组件
 * 用于显示状态、类别等信息
 */
import React from "react";
export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    /** 变体样式 */
    variant?: "default" | "primary" | "success" | "warning" | "danger" | "info" | "accent";
    /** 尺寸 */
    size?: "sm" | "md";
    /** 是否带动画圆点 */
    dot?: boolean;
    /** 图标 */
    icon?: string;
}
export declare const Badge: React.FC<BadgeProps>;
//# sourceMappingURL=Badge.d.ts.map