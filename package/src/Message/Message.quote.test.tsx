import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '2',
  role: 'user',
  author: { id: 'omar', name: 'Omar Haddad' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Yes, at 10' }],
  replyTo: {
    id: '1',
    author: { id: 'maya', name: 'Maya Chen' },
    text: '\nAre we still on?\nI can move it.',
  },
};
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const quote = (container: HTMLElement) => container.querySelector('.mantine-Message-quote');

describe('Message quote', () => {
  it('shows the author and the first line of the message it answers, above the body', () => {
    const { container } = render(<Message {...props} />);
    expect(quote(container)).toHaveTextContent('In reply toMaya ChenAre we still on?');
    expect(quote(container)).not.toHaveTextContent('I can move it.');
    expect(quote(container)!.nextElementSibling).toHaveClass('mantine-Message-body');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows no quote for a message that answers none, and no author when the quote has none', () => {
    const { container, rerender } = render(
      <Message {...props} message={{ ...message, replyTo: undefined }} />
    );
    expect(quote(container)).not.toBeInTheDocument();

    rerender(<Message {...props} message={{ ...message, replyTo: { id: '1', text: 'Hello' } }} />);
    expect(quote(container)).toHaveTextContent('In reply toHello');
    expect(container.querySelector('.mantine-Message-quoteAuthor')).not.toBeInTheDocument();
  });

  it('is a button that calls onQuoteClick with the id of the quoted message', async () => {
    const onQuoteClick = jest.fn();
    render(
      <Message {...props} onQuoteClick={onQuoteClick} labels={{ inReplyTo: 'Antwort auf' }} />
    );
    const button = screen.getByRole('button', {
      name: /^Antwort auf.*Maya Chen.*Are we still on\?$/,
    });
    await userEvent.click(button);
    expect(onQuoteClick).toHaveBeenCalledWith('1');
  });

  it('renders Message.Quote where it is placed, with its own props', () => {
    const { container } = render(
      <Message {...props}>
        <Message.Body />
        <Message.Quote className="mine" data-test="quote" />
      </Message>
    );
    expect(quote(container)).toHaveClass('mine');
    expect(quote(container)).toHaveAttribute('data-test', 'quote');
    expect(quote(container)!.previousElementSibling).toHaveClass('mantine-Message-body');
  });
});
