/**
 * @jest-environment jsdom
 */
import React from 'react';
import {
  render,
  screen,
  fireEvent,
  act,
  waitFor
} from '@testing-library/react';

import StoryEditor from '../client/src/components/StoryEditor';
jest.mock('../client/src/components/MediaTimeline', () => () => null);

describe('StoryEditor autosave', () => {
  let fetchMock;

  beforeEach(() => {
    fetchMock = jest.fn((url, options = {}) => {
      if (options.method === 'PATCH') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ draft_content: 'Updated text' })
        });
      }

      return Promise.resolve({
        ok: true,
        json: async () => ({
          id: 1,
          title: 'Test Story',
          content: 'Original text',
          draft_content: 'Original text'
        })
      });
    });

    global.fetch = fetchMock;
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    delete global.fetch;
  });


  test('saves draft after the 30-second interval', async () => {
    const { unmount } = render(
      <StoryEditor userId={1} storyId={1} />
    );
  
    await screen.findByDisplayValue('Original text');
    fireEvent.change(screen.getByLabelText('Your story'), {
      target: { value: 'Updated text' }
    });

    unmount();
    jest.useFakeTimers();
    render(<StoryEditor userId={1} />);
  
    fireEvent.change(screen.getByLabelText('Your story'), {
      target: { value: 'Updated text' }
    });
  
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    let patchCalls = fetchMock.mock.calls.filter(
      ([, options]) => options?.method === 'PATCH'
    );
  
    expect(patchCalls).toHaveLength(0);
    await act(async () => {
      jest.advanceTimersByTime(30000);
    });
    patchCalls = fetchMock.mock.calls.filter(
      ([, options]) => options?.method === 'PATCH'
    );
    expect(patchCalls).toHaveLength(1);
    expect(JSON.parse(patchCalls[0][1].body)).toEqual({
      draft_content: 'Updated text'
    });
  });
  

  test('cleans up the interval on unmount', async () => {
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const { unmount } = render(<StoryEditor userId={1} storyId={1} />);
    await screen.findByDisplayValue('Original text');
    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
