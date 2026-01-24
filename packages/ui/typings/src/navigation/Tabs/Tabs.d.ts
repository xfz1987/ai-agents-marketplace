/**
 * Tabs - 标签页切换组件
 * 支持带动画的下划线指示器
 */
import React from "react";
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
export declare const Tabs: React.FC<TabsProps>;
//# sourceMappingURL=Tabs.d.ts.map