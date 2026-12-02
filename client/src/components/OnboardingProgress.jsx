import React from 'react';

export default function OnboardingProgress({
  currentStep,
  totalSteps,
  progressPercent
}) {
  const displayStep = Math.min(currentStep + 1, totalSteps);

  return (
    <div style={{ marginBottom: 20 }}>
      <p style={{ color: '#888', fontSize: 14 }}>
        Step {displayStep} of {totalSteps}
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 8
        }}
      >
        <span>Onboarding Progress</span>
        <span>{progressPercent}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPercent}
        style={{
          width: '100%',
          height: 10,
          backgroundColor: '#e5e7eb',
          borderRadius: 5,
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: `${progressPercent}%`,
            height: '100%',
            backgroundColor: '#2563eb',
            transition: 'width 0.3s ease'
          }}
        />
      </div>
    </div>
  );
}