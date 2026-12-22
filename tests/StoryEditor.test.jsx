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
    jest.useFakeTimers();
    const { unmount } = render(
      <StoryEditor userId={1} storyId={1} />
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByDisplayValue('Original text')).toBeTruthy();
  
    fireEvent.change(screen.getByLabelText('Your story'), {target: { value: 'Updated text' } });

    await act(async () => {jest.advanceTimersByTime(500);});
  
    const getPatchCalls = () =>
      fetchMock.mock.calls.filter(
        ([, options]) => options?.method === 'PATCH'
      );
  
    expect(getPatchCalls()).toHaveLength(0);
    await act(async () => { jest.advanceTimersByTime(29499); });
    expect(getPatchCalls()).toHaveLength(0);
    await act(async () => { jest.advanceTimersByTime(1);});
    expect(getPatchCalls()).toHaveLength(1);
    const [, options] = getPatchCalls()[0];
    expect(JSON.parse(options.body)).toEqual({
      draft_content: 'Updated text'
    });
    unmount();
  });

  test('cleans up the interval on unmount', async () => {
    const clearSpy = jest.spyOn(global, 'clearInterval');
    const { unmount } = render(<StoryEditor userId={1} storyId={1} />);
    await screen.findByDisplayValue('Original text');
    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
