import { useState, useCallback } from 'react';

export default function useStoryProgress(total) {
  const [currentStep, setCurrentStep] = useState(0);
  const [completed, setCompleted] = useState([]);

  const advance = useCallback(() => {
    setCurrentStep(prev => Math.min(prev + 1, total));

    setCompleted(prev => {
      const nextStep = prev.length;
      return prev.includes(nextStep)
        ? prev
        : [...prev, nextStep];
    });
  }, [total]);

  const restore = useCallback((progress, expectedTotal) => {
    const step = progress.current_step;
    const steps = progress.completed_steps;

    if (
      !Number.isInteger(expectedTotal) ||
      expectedTotal <= 0 ||
      !Number.isInteger(step) ||
      step < 0 ||
      step > expectedTotal ||
      !Array.isArray(steps) ||
      steps.length !== step ||
      !steps.every((value, index) => value === index)
    ) {
      throw new Error('Invalid saved onboarding progress');
    }

    setCurrentStep(step);
    setCompleted([...steps]);
  }, []);

  const reset = useCallback(() => {setCurrentStep(0); setCompleted([]);}, []);

  const progressPercent = total > 0? Math.round((completed.length / total) * 100): 0;
  return {
    currentStep,
    completed,
    advance,
    restore,
    reset,
    progressPercent
  };
}
