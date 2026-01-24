/**
 * StepIndicator - 步骤指示器组件
 * 用于多步骤流程的进度展示
 */
import React from "react";
export interface StepIndicatorProps {
    /** 总步骤数 */
    steps: number;
    /** 当前步骤（从1开始） */
    currentStep: number;
    /** 步骤点击回调 */
    onStepClick?: (step: number) => void;
    /** 是否可点击已完成步骤 */
    clickable?: boolean;
    /** 尺寸 */
    size?: "sm" | "md" | "lg";
    /** 方向 */
    orientation?: "horizontal" | "vertical";
    /** 容器类名 */
    className?: string;
}
export declare const StepIndicator: React.FC<StepIndicatorProps>;
//# sourceMappingURL=StepIndicator.d.ts.map