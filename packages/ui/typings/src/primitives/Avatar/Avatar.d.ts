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
export declare const Avatar: React.FC<AvatarProps>;
//# sourceMappingURL=Avatar.d.ts.map