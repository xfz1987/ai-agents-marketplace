/**
 * Spinner - 加载指示器组件
 * 用于异步操作的加载状态展示
 */
import React from "react";
export interface SpinnerProps {
    /** 尺寸 */
    size?: "sm" | "md" | "lg";
    /** 颜色类名 */
    color?: string;
    /** 容器类名 */
    className?: string;
}
export declare const Spinner: React.FC<SpinnerProps>;
export interface LoadingOverlayProps {
    /** 是否显示 */
    visible: boolean;
    /** 加载文字 */
    text?: string;
    /** 是否全屏 */
    fullScreen?: boolean;
    /** 容器类名 */
    className?: string;
}
export declare const LoadingOverlay: React.FC<LoadingOverlayProps>;
//# sourceMappingURL=Spinner.d.ts.map