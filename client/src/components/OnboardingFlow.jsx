import React, { useEffect, useState } from 'react';
import useStoryProgress from '../hooks/useStoryProgress';
import PromptCard from './PromptCard';
import OnboardingProgress from './OnboardingProgress';
import OnboardingGuidance from './OnboardingGuidance';

export default function OnboardingFlow({ userId, onComplete }) {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);

  const {
    currentStep,
    advance,
    reset,
    progressPercent
  } = useStoryProgress(prompts.length);

  useEffect(() => {
    fetch('/api/prompts')
      .then((r) => {
        if (!r.ok) {
          throw new Error('Failed to load prompts');
        }
        return r.json();
      })
      .then((data) => {
        setPrompts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    reset();
  }, [prompts.length, reset]);

  if (loading) {
    return <p>Loading prompts...</p>;
  }

  if (!prompts.length) {
    return <p>No prompts available.</p>;
  }

  // Prevent rendering beyond the final prompt.
  if (currentStep >= prompts.length) {
    return null;
  }

  const prompt = prompts[currentStep];

  // Step 4 is the final prompt in the current four-step flow.
  const isFinalStep = currentStep === prompts.length - 1;

  return (
    <div>
      <OnboardingProgress
        currentStep={currentStep}
        totalSteps={prompts.length}
        progressPercent={progressPercent}
      />

      {/* Guidance belongs to the onboarding flow, not PromptCard. */}
      {isFinalStep && (
        <OnboardingGuidance />
      )}

      <PromptCard
        prompt={prompt}
        userId={userId}
        onNext={advance}
        isLast={isFinalStep}
        onComplete={onComplete}
      />
    </div>
  );
}