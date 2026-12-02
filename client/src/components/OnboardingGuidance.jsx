import React from 'react';

export default function OnboardingGuidance() {
  return (
    <section
      aria-label="Writing guidance"
      style={{
        padding: 16,
        marginBottom: 16,
        backgroundColor: '#eff6ff',
        borderRadius: 8
      }}
    >
      <h3 style={{ marginTop: 0 }}>
        Your story starts small.
      </h3>

      <p style={{ marginBottom: 0 }}>
        You don't need to write a full story right now.
        A sentence or two is enough to begin.
        There are no perfect answers.
        You can add more details later.
      </p>
    </section>
  );
}