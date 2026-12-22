
/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import EditorWritingGuidance from '../client/src/components/EditorWritingGuidance';
describe('EditorWritingGuidance', () => {
  test('shows guidance for new writers', () => {
    render(<EditorWritingGuidance content="" />);
    expect(
      screen.getByText(/Start with a few sentences/i)
    ).toBeTruthy();
    expect(
      screen.getByText(/Word count: 0/i)
    ).toBeTruthy();
  });

  test('counts words correctly', () => {
    const { rerender } = render(
      <EditorWritingGuidance content="This is my story" />
    );
    expect(screen.getByText(/Word count: 4/i)).toBeTruthy();
    rerender(
      <EditorWritingGuidance content="This is my new story" />
    );
    expect(screen.getByText(/Word count: 5/i)).toBeTruthy();
  });

  test('handles extra whitespace', () => {
    render(
      <EditorWritingGuidance
        content="  This   is   a story  "
      />
    );
    expect(screen.getByText(/Word count: 4/i)).toBeTruthy();
  });
});
