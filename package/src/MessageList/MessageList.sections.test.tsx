import { MantineProvider } from '@mantine/core';
import { tests } from '@mantine-tests/core';
import { render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import { MessageList } from './MessageList';

const note = (id: string): ChatMessage => ({
  id,
  role: 'assistant',
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
});

const messages = [note('a'), note('b')];
const renderList = (props: Partial<TestListProps> = {}) =>
  render(<TestList messages={messages} timeZone="UTC" {...props} />, {
    wrapper: MantineProvider,
  });
const section = (container: HTMLElement, name: string) =>
  container.querySelector<HTMLElement>(`.mantine-MessageList-${name}`);

describe('MessageList sections', () => {
  tests.axe([
    <MessageList messages={messages} topSection={<p>The start of the conversation</p>} />,
    <MessageList messages={[]} emptyState={<p>No messages yet</p>} />,
    <MessageList messages={[]} />,
  ]);

  it('renders topSection in the scroll area above the first message, outside the feed', () => {
    const { container } = renderList({ topSection: <button type="button">Intro</button> });
    const top = section(container, 'topSection')!;
    expect(top).toHaveTextContent('Intro');
    expect(container.querySelector('.mantine-ScrollArea-viewport')).toContainElement(top);
    expect(screen.getByRole('feed')).not.toContainElement(top);
    expect(top.compareDocumentPosition(screen.getByRole('feed'))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    );
  });

  it('has no sections unless they are set', () => {
    const { container } = renderList();
    expect(section(container, 'topSection')).toBeNull();
    expect(section(container, 'emptyState')).toBeNull();
    expect(section(container, 'root')).not.toHaveAttribute('data-empty');
  });

  it('renders emptyState in place of the feed only while there are no messages', () => {
    const emptyState = <p>How can I help?</p>;
    const { container, rerender } = renderList({ messages: [], emptyState });
    expect(section(container, 'emptyState')).toHaveTextContent('How can I help?');
    expect(container.querySelector('.mantine-ScrollArea-viewport')).toContainElement(
      section(container, 'emptyState')
    );
    expect(section(container, 'root')).toHaveAttribute('data-empty', 'true');
    expect(screen.queryByRole('feed')).toBeNull();

    rerender(<TestList messages={messages} timeZone="UTC" emptyState={emptyState} />);
    expect(section(container, 'emptyState')).toBeNull();
    expect(section(container, 'root')).not.toHaveAttribute('data-empty');
    expect(screen.getByRole('feed')).toHaveTextContent('note a');
  });

  it('renders no feed without messages and without emptyState: a feed needs an article', () => {
    const { container, rerender } = renderList({ messages: [] });
    expect(screen.queryByRole('feed')).toBeNull();
    expect(section(container, 'emptyState')).toBeNull();
    expect(section(container, 'typing')).toBeInTheDocument();
    expect(section(container, 'root')).toHaveAttribute('data-empty', 'true');

    rerender(<TestList messages={messages} timeZone="UTC" />);
    expect(screen.getByRole('feed')).toHaveTextContent('note a');
  });

  it('shows topSection above emptyState, for a thread without replies', () => {
    const { container } = renderList({
      messages: [],
      topSection: 'The first message',
      emptyState: 'No replies yet',
    });
    expect(section(container, 'topSection')!.nextElementSibling).toBe(
      section(container, 'emptyState')
    );
  });

  it('calls an emptyState function with whether older messages are loading', () => {
    const emptyState = jest.fn(({ loadingOlder }: { loadingOlder: boolean }) =>
      loadingOlder ? 'Loading' : 'Nothing yet'
    );
    const { container, rerender } = renderList({ messages: [], emptyState });
    expect(section(container, 'emptyState')).toHaveTextContent('Nothing yet');
    rerender(<TestList messages={[]} timeZone="UTC" emptyState={emptyState} loadingOlder />);
    expect(section(container, 'emptyState')).toHaveTextContent('Loading');
  });
});
