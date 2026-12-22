
import React, { useState, useEffect, useRef } from 'react';

export default function MediaTimeline({ storyId, userId }) {
  const [mediaItems, setMediaItems] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [failedFile, setFailedFile] = useState(null);

  const uploadingRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoadError('');

    fetch(`/api/stories/${storyId}/media`, {
      headers: { 'x-user-id': String(userId) }
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to load media');
        }
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setMediaItems(Array.isArray(data) ? data : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Failed to load media.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [storyId, userId]);

  async function handleUpload(file) {
    if (!file || uploadingRef.current) return;

    uploadingRef.current = true;
    setUploading(true);
    setUploadError('');

    const newItem = {
      id: `temp-${Date.now()}`,
      url: URL.createObjectURL(file),
      media_type: 'image'
    };

    setMediaItems((prev) => [...prev, newItem]);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('media_type', 'image');

      const res = await fetch(`/api/stories/${storyId}/media`, {
        method: 'POST',
        headers: { 'x-user-id': String(userId) },
        body: formData
      });

      if (!res.ok) {
        throw new Error('Upload failed');
      }

      const saved = await res.json();

      setMediaItems((prev) => [
        ...prev.filter((item) => item.id !== newItem.id),
        saved
      ]);

      setFailedFile(null);

    } catch (error) {
      console.error('Media upload failed:', error);

      setMediaItems((prev) =>
        prev.filter((item) => item.id !== newItem.id)
      );

      setFailedFile(file);
      setUploadError('Upload failed. Please try again.');

    } finally {
      URL.revokeObjectURL(newItem.url);
      uploadingRef.current = false;
      setUploading(false);
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];

    if (file) {
      handleUpload(file);
    }

    e.target.value = '';
  }

  function retryUpload() {
    if (!failedFile || uploadingRef.current) return;
    handleUpload(failedFile);
  }

  return (
    <div style={{ marginTop: 24 }}>
      <h3>Media Timeline</h3>

      <label
        htmlFor="story-media-upload"
        style={{ display: 'block', marginBottom: 8 }}
      >
        Add an image to your story
      </label>

      <input
        id="story-media-upload"
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={uploading}
      />

      {uploading && (
        <p role="status">Uploading...</p>
      )}

      {loadError && (
        <p role="alert" style={{ color: 'red' }}>
          {loadError}
        </p>
      )}

      {uploadError && (
        <p role="alert" style={{ color: 'red' }}>
          {uploadError}
        </p>
      )}

      {failedFile && (
        <button
          type="button"
          disabled={uploading}
          onClick={retryUpload}
          style={{ marginTop: 8 }}
        >
          Retry Upload
        </button>
      )}

      <div
        style={{
          display: 'flex',
          gap: 12,
          flexWrap: 'wrap',
          marginTop: 12
        }}
      >
        {mediaItems.map((item) => (
          <div
            key={item.id}
            style={{
              border: '1px solid #ccc',
              borderRadius: 6,
              padding: 8,
              fontSize: 12
            }}
          >
            <div
              style={{
                width: 80,
                height: 60,
                background: '#eee',
                marginBottom: 4
              }}
            />
            <span>{item.media_type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
