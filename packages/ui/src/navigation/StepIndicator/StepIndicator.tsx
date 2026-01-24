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

const sizeClasses: Record<NonNullable<StepIndicatorProps["size"]>, { circle: string; line: string }> = {
  sm: { circle: "size-6 text-xs", line: "w-6 h-0.5" },
  md: { circle: "size-8 text-sm", line: "w-8 h-0.5" },
  lg: { circle: "size-10 text-base", line: "w-10 h-1" },
};

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  steps,
  currentStep,
  onStepClick,
  clickable = false,
  size = "md",
  orientation = "horizontal",
  className = "",
}) => {
  const handleClick = (step: number) => {
    if (clickable && step < currentStep && onStepClick) {
      onStepClick(step);
    }
  };

  const renderStep = (step: number) => {
    const isCompleted = step < currentStep;
    const isCurrent = step === currentStep;
    const canClick = clickable && isCompleted;

    return (
      <div
        key={step}
        className={`${sizeClasses[size].circle} rounded-full flex items-center justify-center font-bold transition-all ${
          isCompleted || isCurrent
            ? "bg-primary text-background-dark"
            : "bg-surface-dark text-gray-500 border border-white/10"
        } ${canClick ? "cursor-pointer hover:scale-110" : ""}`}
        onClick={() => handleClick(step)}
      >
        {isCompleted ? (
          <span className="material-symbols-outlined text-sm">check</span>
        ) : (
          step
        )}
      </div>
    );
  };

  const renderLine = (index: number) => {
    const isCompleted = index + 1 < currentStep;

    if (orientation === "vertical") {
      return (
        <div
          key={`line-${index}`}
          className={`w-0.5 h-8 ${isCompleted ? "bg-primary" : "bg-white/10"}`}
        />
      );
    }

    return (
      <div
        key={`line-${index}`}
        className={`${sizeClasses[size].line} ${isCompleted ? "bg-primary" : "bg-white/10"}`}
      />
    );
  };

  const stepsArray = Array.from({ length: steps }, (_, i) => i + 1);

  return (
    <div
      className={`flex ${orientation === "vertical" ? "flex-col" : ""} items-center gap-2 ${className}`}
    >
      {stepsArray.map((step, index) => (
        <React.Fragment key={step}>
          {renderStep(step)}
          {index < steps - 1 && renderLine(index)}
        </React.Fragment>
      ))}
    </div>
  );
};
