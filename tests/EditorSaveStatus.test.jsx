/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import EditorSaveStatus from '../client/src/components/EditorSaveStatus';

describe('EditorSaveStatus', () => {
  test('displays saving status', () => {
    render(<EditorSaveStatus status="Saving..." />);

    expect(screen.getByText('Saving...')).toBeTruthy();
  });

  test('displays saved status', () => {
    render(<EditorSaveStatus status="Saved just now" />);

    expect(screen.getByText('Saved just now')).toBeTruthy();
  });

  test('allows retry after failure', () => {
    const onRetry = jest.fn();

    render(
      <EditorSaveStatus
        status="Save failed — click to retry"
        onRetry={onRetry}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /retry/i }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});