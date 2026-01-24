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
export declare const Icon: React.FC<IconProps>;
//# sourceMappingURL=Icon.d.ts.map