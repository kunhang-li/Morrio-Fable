import React from 'react';

export default function EditorWritingGuidance({ content = '' }) {
  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  return (
    <section
      aria-label="Writing guidance"
      style={{
        padding: 12,
        marginBottom: 16,
        border: '1px solid #ddd',
        borderRadius: 8,
        backgroundColor: '#f8f9fa'
      }}
    >
      <h3 style={{ marginTop: 0 }}>
        Writing Guidance
      </h3>

      <p>
        Start with a few sentences. You can always
        return and continue your story later.
      </p>

      <p>
        Not sure where to begin? Try describing a
        memorable moment, an important person, or
        a place that matters to you.
      </p>

      <p
        aria-live="polite"
        style={{ fontSize: 13, color: '#555' }}
      >
        Word count: {wordCount}
      </p>
    </section>
  );
}
