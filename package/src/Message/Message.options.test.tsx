import { render, screen, userEvent } from '@mantine-tests/core';
import { Box, MantineThemeProvider } from '@mantine/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import { MessageList } from '../MessageList/MessageList';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const me = { id: 'me', name: 'Steve' };
const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: me,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: TestMessageProps = { message, own: true, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);

describe('Message delete dialog', () => {
  async function openDialog() {
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    return screen.findByRole('dialog');
  }

  it('names the close button of the dialog from labels', async () => {
    render(<TestMessage {...props} onDelete={jest.fn()} />);
    await openDialog();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('translates the name of the close button', async () => {
    render(<TestMessage {...props} onDelete={jest.fn()} labels={{ close: 'Schließen' }} />);
    await openDialog();
    expect(screen.getByRole('button', { name: 'Schließen' })).toBeInTheDocument();
  });

  it('lets confirmProps of the MessageDeleteAction theme name the close button', async () => {
    const confirmProps = { closeButtonProps: { 'aria-label': 'Dismiss' } };
    render(
      <MantineThemeProvider
        theme={{ components: { MessageDeleteAction: { defaultProps: { confirmProps } } } }}
        inherit
      >
        <TestMessage {...props} onDelete={jest.fn()} />
      </MantineThemeProvider>
    );
    await openDialog();
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
  });

  it('words the button of a dialog with one scope with labels.deleteConfirm, apart from the menu item', async () => {
    const onDelete = jest.fn();
    render(
      <TestMessage
        {...props}
        onDelete={onDelete}
        deleteScopes={() => ['me']}
        labels={{ deleteConfirm: 'Delete for me' }}
      />
    );
    await openDialog();
    await userEvent.click(screen.getByRole('button', { name: 'Delete for me' }));
    expect(onDelete).toHaveBeenCalledWith(message, 'me');
  });
});

describe('Message parts options', () => {
  it('marks the title of a tool step that is the name of the tool, not a plain title', () => {
    const tool = { type: 'tool', name: 'search_docs', state: 'done' } as const;
    const { container, rerender } = render(
      <TestMessage {...props} message={{ ...message, parts: [tool] }} />
    );
    expect(part(container, 'toolTitle')).toHaveAttribute('data-code', 'true');

    rerender(
      <TestMessage
        {...props}
        message={{ ...message, parts: [{ ...tool, title: 'Searching the docs' }] }}
      />
    );
    expect(part(container, 'toolTitle')).toHaveTextContent('Searching the docs');
    expect(part(container, 'toolTitle')).not.toHaveAttribute('data-code');
  });

  it('sets data-count on a reaction', () => {
    const reactions = [{ emoji: '👍', users: [me, maya] }];
    const { container } = render(<TestMessage {...props} message={{ ...message, reactions }} />);
    expect(part(container, 'reaction')).toHaveAttribute('data-count', '2');
  });

  it('passes aria-pressed of Message.Action to its button', () => {
    render(
      <TestMessage {...props}>
        <Message.Body />
        <Message.Actions>
          <Message.Action label="Good answer" aria-pressed>
            +
          </Message.Action>
        </Message.Actions>
      </TestMessage>
    );
    expect(screen.getByRole('button', { name: 'Good answer' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});

describe('Message quote options', () => {
  const reply: ChatMessage = {
    ...message,
    author: maya,
    replyTo: { id: '0', author: me, text: '\nAre we still on?\nI can move it.' },
  };
  const quoteProps: TestMessageProps = { ...props, own: false, message: reply };

  it('marks a quote of a message of the current user with data-own', () => {
    const { container, rerender } = render(<TestMessage {...quoteProps} currentUserId="me" />);
    expect(part(container, 'quote')).toHaveAttribute('data-own', 'true');

    rerender(<TestMessage {...quoteProps} currentUserId="maya" />);
    expect(part(container, 'quote')).not.toHaveAttribute('data-own');

    rerender(
      <TestMessage
        {...quoteProps}
        currentUserId="me"
        message={{ ...reply, replyTo: { id: '0', text: 'Hello' } }}
      />
    );
    expect(part(container, 'quote')).not.toHaveAttribute('data-own');
  });

  it('shows more than the first line with lineClamp on Message.Quote', () => {
    const { container, rerender } = render(
      <TestMessage {...quoteProps}>
        <Message.Quote lineClamp={3} />
        <Message.Body />
      </TestMessage>
    );
    const quote = part(container, 'quote') as HTMLElement;
    expect(quote).toHaveAttribute('data-line-clamp', '3');
    expect(quote.style.getPropertyValue('--message-quote-line-clamp')).toBe('3');
    expect(part(container, 'quoteText')!.textContent).toBe('Are we still on?\nI can move it.');

    rerender(
      <TestMessage {...quoteProps}>
        <Message.Quote />
        <Message.Body />
      </TestMessage>
    );
    expect(part(container, 'quote')).not.toHaveAttribute('data-line-clamp');
    expect(part(container, 'quoteText')!.textContent).toBe('Are we still on?');
  });
});

describe('Message system messages', () => {
  const event: ChatMessage = {
    id: 'e1',
    role: 'system',
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'Sam joined the conversation' }],
  };

  it('shows a system message as an event line: no avatar, no author and no actions', () => {
    const { container } = render(
      <TestMessage message={event} timeZone="UTC" onReply={jest.fn()} onReact={jest.fn()} />
    );
    expect(part(container, 'root')).toHaveAttribute('data-role', 'system');
    expect(part(container, 'body')).toHaveTextContent('Sam joined the conversation');
    expect(part(container, 'avatar')).not.toBeInTheDocument();
    expect(part(container, 'author')).not.toBeInTheDocument();
    expect(part(container, 'actions')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName('9:41 AM Sam joined the conversation');
  });

  it('keeps the children of a system message', () => {
    const { container } = render(
      <TestMessage message={event} timeZone="UTC">
        <Message.Body className="mine" />
      </TestMessage>
    );
    expect(part(container, 'body')).toHaveClass('mine');
    expect(part(container, 'meta')).not.toBeInTheDocument();
  });
});

describe('Message Escape', () => {
  const messages = [message];

  it('keeps Escape on a control of a message in a list to the list: it goes to the message, and no further', async () => {
    const onKeyDown = jest.fn();
    render(
      <Box onKeyDown={onKeyDown}>
        <MessageList
          messages={messages}
          aria-label="Messages"
          renderMessage={({ message: item }) => <TestMessage message={item} timeZone="UTC" />}
        />
      </Box>
    );
    const copy = screen.getByRole('button', { name: 'Copy' });
    act(() => copy.focus());
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('article')).toHaveFocus();
    expect(onKeyDown).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('passes other keys on, and calls onKeyDown of the message', () => {
    const onKeyDown = jest.fn();
    const onMessageKeyDown = jest.fn();
    render(
      <Box onKeyDown={onKeyDown}>
        <MessageList
          messages={messages}
          aria-label="Messages"
          renderMessage={({ message: item }) => (
            <TestMessage message={item} timeZone="UTC" onKeyDown={onMessageKeyDown} />
          )}
        />
      </Box>
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Copy' }), { key: 'a' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(screen.getByRole('button', { name: 'Copy' }), { key: 'Escape' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onMessageKeyDown).toHaveBeenCalledTimes(2);
  });

  it('keeps the Escape that cancels an edit outside a list, and passes on Escape on its other controls', async () => {
    const onKeyDown = jest.fn();
    render(
      <Box onKeyDown={onKeyDown}>
        <TestMessage {...props} withCopyButton onEdit={jest.fn()}>
          <Message.Body />
          <Message.Actions>
            <Message.CopyAction />
            <Message.EditAction />
          </Message.Actions>
        </TestMessage>
      </Box>
    );
    fireEvent.keyDown(screen.getByRole('button', { name: 'Copy' }), { key: 'Escape' });
    expect(onKeyDown).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Edit message' }), { key: 'Escape' });
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });
});
