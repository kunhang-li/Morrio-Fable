import React from 'react';

export default function EditorSaveStatus({
  status,
  onRetry
}) {
  if (!status) return null;

  const failed = status.startsWith('Save failed');
  const saved = status === 'Saved just now';

  return (
    <div
      role={failed ? 'alert' : 'status'}
      aria-live={failed ? 'assertive' : 'polite'}
      style={{ marginTop: 12, fontSize: 13 }}
    >
      {failed ? (
        <button
          type="button"
          onClick={onRetry}
          style={{
            color: '#b91c1c',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0
          }}
        >
          Save failed — Retry
        </button>
      ) : (
        <span style={{
          color: saved ? '#15803d' : '#555'
        }}>
          {status}
        </span>
      )}
    </div>
  );
}
