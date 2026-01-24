/**
 * Button - 通用按钮组件
 * 支持多种变体、尺寸和状态
 */
import React from "react";
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    /** 按钮变体样式 */
    variant?: "primary" | "secondary" | "ghost" | "danger" | "gradient";
    /** 按钮尺寸 */
    size?: "sm" | "md" | "lg";
    /** 是否加载中 */
    loading?: boolean;
    /** 图标 */
    icon?: string;
    /** 图标位置 */
    iconPosition?: "left" | "right";
    /** 是否占满宽度 */
    fullWidth?: boolean;
}
export declare const Button: React.FC<ButtonProps>;
//# sourceMappingURL=Button.d.ts.map