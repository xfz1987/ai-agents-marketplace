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
export declare const Card: React.FC<CardProps>;
//# sourceMappingURL=Card.d.ts.map