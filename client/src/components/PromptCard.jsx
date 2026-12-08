import React, { useState } from 'react';
export default function PromptCard({ prompt, userId, onNext, isLast, onComplete }) {
  const [response, setResponse] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
  
    if (!response.trim() || saving) return;
  
    setSaving(true);
  
    try {
      const result = await fetch('/api/stories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': String(userId)
        },
        body: JSON.stringify({
          title: response.trim().slice(0, 60),
          content: response,
          prompt_id: prompt.id
        })
      });
  
      if (!result.ok) {
        throw new Error('Failed to save story');
      }
  
      setResponse('');
  
      if (isLast) {
        onComplete?.();
      } else {
        onNext?.();
      }
    } catch (error) {
      console.error('Story save failed:', error);
      alert('Failed to save your response. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 20, marginBottom: 16 }}>
      <p style={{ fontWeight: 600, marginBottom: 12 }}>{prompt.text}</p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          rows={4}
          style={{ width: '100%', boxSizing: 'border-box', padding: 8, fontSize: 14 }}
          placeholder="Write your response…"
        />
        <button type="submit" disabled={saving} style={{ marginTop: 8 }}>
          {saving ? 'Saving…' : isLast ? 'Finish' : 'Next'}
        </button>
      </form>
    </div>
  );
}