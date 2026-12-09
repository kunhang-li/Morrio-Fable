import React, { useEffect, useState } from 'react';
import useStoryProgress from '../hooks/useStoryProgress';
import PromptCard from './PromptCard';
import OnboardingProgress from './OnboardingProgress';
import OnboardingGuidance from './OnboardingGuidance';

export default function OnboardingFlow({ userId, onComplete }) {
  const [prompts, setPrompts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { currentStep, completed, restore, progressPercent} = useStoryProgress(prompts.length);

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      setLoading(true);
      setError('');

      try {
        const headers = {
          'x-user-id': String(userId)
        };

        const [promptsResponse, progressResponse] = await Promise.all([
          fetch('/api/prompts'),
          fetch('/api/onboarding/progress', { headers })
        ]);

        if (!promptsResponse.ok || !progressResponse.ok) {
          throw new Error('Failed to load onboarding');
        }

        const promptsData = await promptsResponse.json();
        const progressData = await progressResponse.json();

        if (cancelled) return;

        restore(progressData, promptsData.length);
        setPrompts(promptsData);
        setLoading(false);

      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    initialize();

    return () => { cancelled = true;};}, [userId, restore]);

  async function handleNext() {
    const nextStep = currentStep + 1;
    const nextCompleted = Array.from(
      { length: nextStep },
      (_, index) => index
    );

    const response = await fetch('/api/onboarding/progress', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': String(userId)
      },
      body: JSON.stringify({
        current_step: nextStep,
        completed_steps: nextCompleted
      })
    });

    if (!response.ok) {
      throw new Error('Failed to persist onboarding progress');
    }

    restore({current_step: nextStep, completed_steps: nextCompleted}, prompts.length);
  }

  if (loading) return <p>Loading onboarding...</p>;
  if (error) return <p role="alert">{error}</p>;
  if (!prompts.length) return <p>No prompts available.</p>;

  if (currentStep >= prompts.length) {
    return null;
  }

  const prompt = prompts[currentStep];
  const isFinalStep = currentStep === prompts.length - 1;

  return (
    <div>
      <OnboardingProgress
        currentStep={currentStep}
        totalSteps={prompts.length}
        progressPercent={progressPercent}
      />

      {isFinalStep && <OnboardingGuidance />}

      <PromptCard
        prompt={prompt}
        userId={userId}
        onNext={handleNext}
        isLast={isFinalStep}
        onComplete={async () => {
          await handleNext();
          onComplete?.();
        }}
      />
    </div>
  );
}
