import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

const STEPS = [1, 2, 3, 4];

export const StepIndicator: React.FC<StepIndicatorProps> = ({
  currentStep,
}) => {
  return (
    <div className="hidden md:flex items-center gap-2">
      {STEPS.map((s) => (
        <div key={s} className="flex items-center gap-2">
          <div
            className={`size-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
              currentStep >= s
                ? 'bg-primary text-background-dark'
                : 'bg-surface-dark text-gray-500 border border-white/10'
            }`}
          >
            {currentStep > s ? (
              <span className="material-symbols-outlined text-sm">check</span>
            ) : (
              s
            )}
          </div>
          {s < 4 && (
            <div
              className={`w-8 h-0.5 ${
                currentStep > s ? 'bg-primary' : 'bg-white/10'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};
