/**
 * StatCard - 统计卡片组件
 * 用于展示关键数据指标
 */
import React from "react";
export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
    /** 标签/标题 */
    label: string;
    /** 数值 */
    value: string | number;
    /** 图标名称 */
    icon?: string;
    /** 趋势标签 */
    trend?: string;
    /** 趋势类型 */
    trendType?: "positive" | "negative" | "neutral";
    /** 尺寸 */
    size?: "sm" | "md" | "lg";
    /** 是否可悬停 */
    hoverable?: boolean;
}
export declare const StatCard: React.FC<StatCardProps>;
//# sourceMappingURL=StatCard.d.ts.map