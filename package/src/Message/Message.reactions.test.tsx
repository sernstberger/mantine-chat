import { render, screen, userEvent } from '@mantine-tests/core';
import type { EmojiPickerData } from '@mantine/emoji';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const maya = { id: 'maya', name: 'Maya Chen' };
const omar = { id: 'omar', name: 'Omar Haddad' };
const me = { id: 'me', name: 'Steve' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
  reactions: [
    { emoji: '👍', users: [maya, me] },
    { emoji: '🎉', users: [omar] },
    { emoji: '😢', users: [] },
  ],
};
const emojiData: EmojiPickerData = {
  categories: [{ id: 'people', label: 'Smileys', emojis: ['grinning'] }],
  emojis: { grinning: { id: 'grinning', name: 'Grinning Face', keywords: ['smile'], emoji: '😀' } },
};
const props: TestMessageProps = {
  message,
  own: false,
  timeZone: 'UTC',
  withCopyButton: false,
  currentUserId: 'me',
};
const row = (container: HTMLElement) => container.querySelector('.mantine-Message-reactions');

describe('Message reactions', () => {
  afterEach(() => jest.restoreAllMocks());

  it('shows each reaction that has users with its count, and nothing for a message without any', () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    const chips = [...container.querySelectorAll('.mantine-Message-reaction')];
    expect(chips.map((chip) => chip.textContent)).toEqual(['👍2', '🎉1']);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<TestMessage {...props} message={{ ...message, reactions: undefined }} />);
    expect(row(container)).not.toBeInTheDocument();
  });

  it('marks the reactions of the current user with more than color and names who reacted', () => {
    render(<TestMessage {...props} onReact={jest.fn()} />);
    const mine = screen.getByRole('button', { name: '👍 2: Maya Chen and You' });
    expect(mine).toHaveAttribute('aria-pressed', 'true');
    expect(mine).toHaveAttribute('data-active', 'true');
    const theirs = screen.getByRole('button', { name: '🎉 1: Omar Haddad' });
    expect(theirs).toHaveAttribute('aria-pressed', 'false');
    expect(theirs).not.toHaveAttribute('data-active');
  });

  it('without onReact, shows reactions as images that cannot be pressed', () => {
    render(<TestMessage {...props} />);
    expect(screen.getByRole('img', { name: '👍 2: Maya Chen and You' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add reaction' })).not.toBeInTheDocument();
  });

  it('calls onReact with the message and the emoji of the reaction that is pressed', async () => {
    const onReact = jest.fn();
    render(<TestMessage {...props} onReact={onReact} />);
    await userEvent.click(screen.getByRole('button', { name: /^🎉/ }));
    expect(onReact).toHaveBeenCalledWith(message, '🎉');
  });

  it('shows who reacted on hover and on focus', async () => {
    render(<TestMessage {...props} onReact={jest.fn()} />);
    await userEvent.hover(screen.getByRole('button', { name: /^👍/ }));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Maya Chen and You');
    await userEvent.unhover(screen.getByRole('button', { name: /^👍/ }));

    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Add reaction' })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: /^🎉/ })).toHaveFocus();
    expect(await screen.findByText('Omar Haddad')).toBeInTheDocument();
  });

  it('opens quick reactions from the react button, reacts with the one picked and closes', async () => {
    const onReact = jest.fn();
    const { container } = render(
      <TestMessage {...props} message={{ ...message, reactions: [] }} onReact={onReact} />
    );
    expect(row(container)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
    expect(screen.queryByRole('button', { name: 'More emoji' })).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: '❤️' }));
    expect(onReact).toHaveBeenCalledWith(expect.objectContaining({ id: '1' }), '❤️');
    expect(screen.queryByRole('button', { name: '❤️' })).not.toBeInTheDocument();
  });

  it('closes the quick reactions when the react button is pressed again, and takes its own emoji', async () => {
    render(<TestMessage {...props} onReact={jest.fn()} quickReactions={['🚀', '👀']} />);
    const react = screen.getByRole('button', { name: 'Add reaction' });
    await userEvent.click(react);
    expect(await screen.findByRole('button', { name: '🚀' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '❤️' })).not.toBeInTheDocument();
    await userEvent.click(react);
    expect(screen.queryByRole('button', { name: '🚀' })).not.toBeInTheDocument();
  });

  it('opens the emoji picker from the quick reactions when it has emoji data', async () => {
    // The picker renders only the rows that fit its height, and jsdom has no layout
    jest.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
    jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
    const onReact = jest.fn();
    render(<TestMessage {...props} onReact={onReact} emojiData={emojiData} />);
    await userEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
    await userEvent.click(await screen.findByRole('button', { name: 'More emoji' }));
    await userEvent.click(await screen.findByRole('gridcell', { name: 'Grinning Face' }));
    expect(onReact).toHaveBeenCalledWith(message, '😀');
    expect(screen.queryByRole('button', { name: 'More emoji' })).not.toBeInTheDocument();
  });

  it('takes its words from labels and the list of names from the locale', () => {
    render(
      <TestMessage
        {...props}
        locale="de"
        onReact={jest.fn()}
        labels={{
          react: 'Reagieren',
          you: 'Du',
          reaction: (emoji, count, people) => `${emoji} von ${count}: ${people}`,
        }}
      />
    );
    expect(screen.getByRole('button', { name: 'Reagieren' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '👍 von 2: Maya Chen und Du' })).toBeInTheDocument();
  });

  it('renders Message.Reactions where it is placed, with its own class name', () => {
    const { container } = render(
      <TestMessage {...props}>
        <Message.Reactions className="mine" data-test="row" />
        <Message.Body />
      </TestMessage>
    );
    expect(row(container)).toHaveClass('mine');
    expect(row(container)).toHaveAttribute('data-test', 'row');
    expect(row(container)!.nextElementSibling).toHaveClass('mantine-Message-body');
  });
});
