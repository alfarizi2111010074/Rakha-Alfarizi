
import React from 'react';
import { BookingStep } from '../types';

interface StepIndicatorProps {
  currentStep: BookingStep;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = [
    { key: BookingStep.SELECT_DATE, label: 'Tanggal' },
    { key: BookingStep.SELECT_TIME, label: 'Waktu' },
    { key: BookingStep.SELECT_DURATION, label: 'Durasi' },
    { key: BookingStep.SELECT_COURT, label: 'Lapangan' },
    { key: BookingStep.SUMMARY, label: 'Total' },
  ];

  const getStepIndex = (step: BookingStep) => {
    const idx = steps.findIndex(s => s.key === step);
    return idx === -1 ? (step === BookingStep.SUCCESS ? steps.length : 0) : idx;
  };

  const currentIndex = getStepIndex(currentStep);

  return (
    <div className="mb-10 overflow-hidden px-2">
      <div className="flex items-center justify-between max-w-2xl mx-auto">
        {steps.map((step, index) => (
          <React.Fragment key={step.key}>
            <div className="flex flex-col items-center relative group">
              <div 
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center border-2 z-10 transition-colors
                  ${index < currentIndex 
                    ? 'bg-emerald-600 border-emerald-600 text-white' 
                    : index === currentIndex 
                      ? 'bg-white border-emerald-600 text-emerald-600 font-bold ring-4 ring-emerald-50' 
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
              >
                {index < currentIndex ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-xs sm:text-sm">{index + 1}</span>
                )}
              </div>
              <span className={`text-[8px] sm:text-xs mt-2 font-bold absolute top-full w-16 text-center whitespace-nowrap
                ${index === currentIndex ? 'text-emerald-700' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-grow mx-1 h-[2px] bg-slate-100 relative -top-4 sm:-top-5">
                <div 
                  className="h-full bg-emerald-600 transition-all duration-500" 
                  style={{ width: index < currentIndex ? '100%' : '0%' }}
                />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
};

export default StepIndicator;
