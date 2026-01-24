/**
 * Tag - 技能/分类标签组件
 * 支持选中状态和交互
 */
import React from "react";
export interface TagProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
    /** 是否选中 */
    selected?: boolean;
    /** 尺寸 */
    size?: "sm" | "md";
    /** 是否可移除 */
    removable?: boolean;
    /** 点击回调 */
    onClick?: () => void;
    /** 移除回调 */
    onRemove?: () => void;
}
export declare const Tag: React.FC<TagProps>;
export interface TagGroupProps {
    /** 标签列表 */
    tags: string[];
    /** 已选标签 */
    selectedTags?: string[];
    /** 选择变化回调 */
    onChange?: (selected: string[]) => void;
    /** 是否支持多选 */
    multiple?: boolean;
    /** 标签尺寸 */
    size?: TagProps["size"];
    /** 容器类名 */
    className?: string;
}
export declare const TagGroup: React.FC<TagGroupProps>;
//# sourceMappingURL=Tag.d.ts.map