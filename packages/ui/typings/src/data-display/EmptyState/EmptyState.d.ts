/**
 * EmptyState - 空状态组件
 * 用于显示无数据或空列表提示
 */
import React from "react";
export interface EmptyStateProps {
    /** 图标名称 */
    icon?: string;
    /** 标题 */
    title: string;
    /** 描述文字 */
    description?: string;
    /** 操作按钮 */
    action?: React.ReactNode;
    /** 尺寸 */
    size?: "sm" | "md" | "lg";
    /** 容器类名 */
    className?: string;
}
export declare const EmptyState: React.FC<EmptyStateProps>;
//# sourceMappingURL=EmptyState.d.ts.map