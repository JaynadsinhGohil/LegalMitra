import React from 'react';
import { Check } from 'lucide-react';

export const Stepper = ({
  steps = [],
  currentStep = 0,
  className = '',
}) => {
  return (
    <div className={`w-full ${className}`}>
      <ol className="flex items-center w-full justify-between relative">
        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <li
              key={step.label || index}
              className={`flex-1 flex flex-col items-center relative ${
                index !== steps.length - 1 ? 'after:content-[""] after:w-full after:h-0.5 after:bg-slate-200 after:absolute after:top-4 after:left-1/2 after:-z-10' : ''
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-200 ${
                  isCompleted
                    ? 'bg-emerald-500 text-white shadow-xs'
                    : isCurrent
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-xs ring-4 ring-indigo-50'
                    : 'bg-white border border-slate-200 text-slate-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[2.5]" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <span
                className={`mt-2 text-xs text-center transition-colors ${
                  isCurrent ? 'text-slate-900 font-semibold' : 'text-slate-500 font-medium'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
