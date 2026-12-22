/**
 * @jest-environment jsdom
 */
import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from '@testing-library/react';
import MediaTimeline from '../client/src/components/MediaTimeline';

describe('MediaTimeline', () => {
  let file;

  beforeEach(() => {
    file = new File(['image content'], 'test.png', {
      type: 'image/png'
    });

    URL.createObjectURL = jest.fn(() => 'blob:test-image');
    URL.revokeObjectURL = jest.fn();

    global.fetch = jest.fn((url, options = {}) => {
      if (options.method === 'POST') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 10,
            media_type: 'image',
            url: '/uploads/test.png'
          })
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => []
      });
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
    delete URL.createObjectURL;
    delete URL.revokeObjectURL;
  });


  test('uploads media successfully without duplicates', async () => {
    let view;
    await act(async () => {
      view = render(
        <MediaTimeline storyId={1} userId={1} />
      );
    });
  
    const input = screen.getByLabelText(
      /Add an image to your story/i
    );
  
    fireEvent.change(input, {
      target: { files: [file] }
    });
  
    await waitFor(() => {
      const postCalls = global.fetch.mock.calls.filter(
        ([, options]) => options?.method === 'POST'
      );
  
      expect(postCalls).toHaveLength(1);
      expect(URL.revokeObjectURL).toHaveBeenCalledWith(
        'blob:test-image'
      );
    });
  
    await waitFor(() => {
        expect(screen.getAllByText('image')).toHaveLength(1);
      });
  
    const postCalls = global.fetch.mock.calls.filter(
      ([, options]) => options?.method === 'POST'
    );
  
    expect(postCalls[0][1].body.get('file')).toBe(file);
    expect(postCalls[0][1].body.get('media_type')).toBe('image');
  });
  

  test('displays an error when upload fails', async () => {
    global.fetch.mockImplementation((url, options = {}) => {
      if (options.method === 'POST') {
        return Promise.resolve({ ok: false });
      }

      return Promise.resolve({
        ok: true,
        json: async () => []
      });
    });

    render(<MediaTimeline storyId={1} userId={1} />);

    fireEvent.change(
      screen.getByLabelText(/Add an image to your story/i),
      { target: { files: [file] } }
    );

    expect(
      await screen.findByText(/Upload failed/i)
    ).toBeTruthy();

    expect(screen.queryByText('image')).toBeNull();

    expect(URL.revokeObjectURL).toHaveBeenCalledWith(
      'blob:test-image'
    );
  });

  test('disables uploads while an upload is in progress', async () => {
    let resolveUpload;

    const pendingUpload = new Promise((resolve) => {
      resolveUpload = resolve;
    });

    global.fetch.mockImplementation((url, options = {}) => {
      if (options.method === 'POST') {
        return pendingUpload;
      }

      return Promise.resolve({
        ok: true,
        json: async () => []
      });
    });

    render(<MediaTimeline storyId={1} userId={1} />);

    const input = screen.getByLabelText(
      /Add an image to your story/i
    );

    fireEvent.change(input, {
      target: { files: [file] }
    });

    expect(screen.getByText('Uploading...')).toBeTruthy();
    expect(input.disabled).toBe(true);

    await act(async () => {
      resolveUpload({
        ok: true,
        json: async () => ({
          id: 10,
          media_type: 'image',
          url: '/uploads/test.png'
        })
      });
    });

    expect(input.disabled).toBe(false);
    expect(screen.queryByText('Uploading...')).toBeNull();
  });

  test('releases temporary preview URLs after upload', async () => {
    render(<MediaTimeline storyId={1} userId={1} />);

    fireEvent.change(
      screen.getByLabelText(/Add an image to your story/i),
      { target: { files: [file] } }
    );

    await waitFor(() => {
      expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
    });

    expect(URL.createObjectURL).toHaveBeenCalledWith(file);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(
      'blob:test-image'
    );
  });


test('retries a failed upload successfully', async () => {
    let uploadAttempts = 0;
    global.fetch.mockImplementation((url, options = {}) => {
      if (options.method === 'POST') {
        uploadAttempts++;
  
        if (uploadAttempts === 1) {
          return Promise.resolve({
            ok: false
          });
        }
  
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 10,
            media_type: 'image',
            url: '/uploads/test.png'
          })
        });
      }
  
      return Promise.resolve({
        ok: true,
        json: async () => []
      });
    });
  
    await act(async () => {
      render(<MediaTimeline storyId={1} userId={1} />);
    });
  
    const input = screen.getByLabelText(
      /Add an image to your story/i
    );
  
    fireEvent.change(input, {
      target: { files: [file] }
    });
  
    const retryButton = await screen.findByRole(
      'button',
      { name: /Retry Upload/i }
    );
  
    expect(
      screen.getByText(/Upload failed/i)
    ).toBeTruthy();
  
    fireEvent.click(retryButton);
  
    await waitFor(() => {
      expect(uploadAttempts).toBe(2);
      expect(screen.getAllByText('image')).toHaveLength(1);
      expect(
        screen.queryByRole('button', { name: /Retry Upload/i })
      ).toBeNull();
      expect(screen.queryByText(/Upload failed/i)).toBeNull();
    });
  });
  
});
