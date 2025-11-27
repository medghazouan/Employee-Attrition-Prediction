import { ArrowRight } from 'lucide-react';

export const NavigationButtons = ({
  currentStep,
  totalSteps,
  onNext,
  onPrevious,
  onSubmit,
  isLoading,
}) => {
  return (
    <div className="flex items-center justify-between">
      <button
        onClick={onPrevious}
        disabled={currentStep === 0}
        className="rounded-lg bg-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-400 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>

      <span className="text-slate-600">
        Step {currentStep + 1} of {totalSteps}
      </span>

      {currentStep === totalSteps - 1 ? (
        <button
          onClick={onSubmit}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Analyzing...' : 'Get Prediction'} <ArrowRight size={18} />
        </button>
      ) : (
        <button
          onClick={onNext}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Next <ArrowRight size={18} />
        </button>
      )}
    </div>
  );
};