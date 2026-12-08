import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [
    { type: 'text', text: 'Launch is on' },
    { type: 'file', name: 'plan.pdf', url: '/plan.pdf' },
    { type: 'text', text: 'See the plan' },
  ],
};
const props: TestMessageProps = {
  message,
  own: true,
  timeZone: 'UTC',
  withCopyButton: false,
  withDeleteConfirm: false,
};
const bar = (container: HTMLElement) => container.querySelector('.mantine-Message-actions');
const button = (name: string) => screen.getByRole('button', { name });
const editBox = () => screen.getByRole('textbox', { name: 'Edit message' });

async function openMenu() {
  await userEvent.click(button('More actions'));
  return screen.findByRole('menu');
}

async function startEditing() {
  await openMenu();
  await userEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
}

describe('Message actions', () => {
  afterEach(() => jest.useRealTimers());

  it.each(['bar', 'menu'] as const)(
    'passes menuProps of Message.Actions to the Menu of More actions with display="%s", and keeps its own open state',
    async (display) => {
      const onChange = jest.fn();
      const onOpen = jest.fn();
      render(
        <TestMessage
          {...props}
          onDelete={jest.fn()}
          actions={{
            display,
            menuProps: { onChange, onOpen, opened: false, classNames: { dropdown: 'own-menu' } },
          }}
        />
      );
      expect(await openMenu()).toHaveClass('own-menu');
      expect(onChange).toHaveBeenCalledWith(true);
      expect(onOpen).toHaveBeenCalled();
    }
  );

  it('has no action bar without actions, for a deleted message, or for text-less Copy', () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    expect(bar(container)).not.toBeInTheDocument();

    rerender(
      <TestMessage {...props} onReply={jest.fn()} message={{ ...message, deleted: true }} />
    );
    expect(bar(container)).not.toBeInTheDocument();

    rerender(<TestMessage {...props} withCopyButton message={{ ...message, parts: [] }} />);
    expect(bar(container)).not.toBeInTheDocument();
  });

  it('calls onReply with the message', async () => {
    const onReply = jest.fn();
    render(<TestMessage {...props} onReply={onReply} />);
    await userEvent.click(button('Reply'));
    expect(onReply).toHaveBeenCalledWith(message);
  });

  it('has the react button in the bar with onReact', async () => {
    const onReact = jest.fn();
    const { container } = render(<TestMessage {...props} onReact={onReact} />);
    expect(bar(container)).toContainElement(button('Add reaction'));
    await userEvent.click(button('Add reaction'));
    await userEvent.click(await screen.findByRole('button', { name: '👍' }));
    expect(onReact).toHaveBeenCalledWith(message, '👍');
  });

  it('copies the text parts of the message, and says so on the button for a moment', async () => {
    jest.useFakeTimers();
    const writeText = jest.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<TestMessage {...props} withCopyButton />);

    await act(async () => {
      fireEvent.click(button('Copy'));
    });
    expect(writeText).toHaveBeenCalledWith('Launch is on\n\nSee the plan');
    expect(button('Copied')).toHaveAttribute('data-copied', 'true');

    act(() => jest.runOnlyPendingTimers());
    expect(button('Copy')).not.toHaveAttribute('data-copied');
  });

  it('shows the menu only on own messages, with Edit only when the message has text', async () => {
    const handlers = { onEdit: jest.fn(), onDelete: jest.fn() };
    const { rerender } = render(<TestMessage {...props} own={false} {...handlers} />);
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();

    rerender(
      <TestMessage {...props} onEdit={handlers.onEdit} message={{ ...message, parts: [] }} />
    );
    expect(screen.queryByRole('button', { name: 'More actions' })).not.toBeInTheDocument();

    rerender(<TestMessage {...props} {...handlers} message={{ ...message, parts: [] }} />);
    await openMenu();
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Delete']);
  });

  it('calls onDelete with the message from the menu', async () => {
    const onDelete = jest.fn();
    render(<TestMessage {...props} onDelete={onDelete} />);
    await openMenu();
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Delete']);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(message, 'everyone');
  });

  it('edits the text in place: Enter saves the trimmed text and focus returns to the menu button', async () => {
    const onEdit = jest.fn();
    const { container } = render(<TestMessage {...props} onEdit={onEdit} onReply={jest.fn()} />);
    await startEditing();

    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute(
      'data-editing',
      'true'
    );
    expect(bar(container)).not.toBeInTheDocument();
    expect(screen.queryByText('plan.pdf')).not.toBeInTheDocument();
    expect(editBox()).toHaveFocus();
    expect(editBox()).toHaveValue('Launch is on\n\nSee the plan');

    await userEvent.clear(editBox());
    await userEvent.type(editBox(), ' Launch moved{Shift>}{Enter}{/Shift}to May ');
    expect(onEdit).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    expect(onEdit).toHaveBeenCalledWith(message, 'Launch moved\nto May');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(button('More actions')).toHaveFocus();
    expect(screen.getByText('plan.pdf')).toBeInTheDocument();
  });

  it('saves with the Save button, which is disabled for empty text', async () => {
    const onEdit = jest.fn();
    render(<TestMessage {...props} onEdit={onEdit} />);
    await startEditing();
    await userEvent.clear(editBox());
    await userEvent.type(editBox(), '  ');
    expect(button('Save')).toBeDisabled();
    await userEvent.type(editBox(), 'New text');
    await userEvent.click(button('Save'));
    expect(onEdit).toHaveBeenCalledWith(message, 'New text');
  });

  it('cancels with Escape or Cancel, does not save unchanged text, and ignores Enter of an IME', async () => {
    const onEdit = jest.fn();
    render(<TestMessage {...props} onEdit={onEdit} />);
    await startEditing();
    await userEvent.type(editBox(), ' more');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

    await startEditing();
    expect(editBox()).toHaveValue('Launch is on\n\nSee the plan');
    fireEvent.keyDown(editBox(), { key: 'Enter', isComposing: true });
    fireEvent.keyDown(editBox(), { key: 'Enter', keyCode: 229 });
    expect(editBox()).toBeInTheDocument();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

    await startEditing();
    await userEvent.click(button('Cancel'));
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it('says a message was edited next to the time, also when the time is hidden', () => {
    const { container, rerender } = render(
      <TestMessage {...props} message={{ ...message, edited: true }} />
    );
    const meta = () => container.querySelector('.mantine-Message-meta')!;
    expect(meta()).toHaveTextContent('9:41 AMEdited');

    rerender(<TestMessage {...props} timeDisplay="never" message={{ ...message, edited: true }} />);
    expect(meta()).toHaveTextContent('Edited');
    expect(meta()).not.toHaveAttribute('data-hidden');
  });

  it('shows "Message deleted" in place of the parts, quote, reactions, status and edited note', () => {
    const { container } = render(
      <TestMessage
        {...props}
        onReact={jest.fn()}
        onRetry={jest.fn()}
        message={{
          ...message,
          deleted: true,
          edited: true,
          status: 'error',
          replyTo: { id: '0', text: 'Are we on?' },
          reactions: [{ emoji: '👍', users: [{ id: 'maya', name: 'Maya' }] }],
        }}
      />
    );
    expect(container.querySelector('.mantine-Message-root')).toHaveAttribute(
      'data-deleted',
      'true'
    );
    expect(container.querySelector('.mantine-Message-body')).toHaveTextContent(/^Message deleted$/);
    expect(container.querySelector('.mantine-Message-meta')).toHaveTextContent(/^9:41 AM$/);
    expect(container.querySelector('.mantine-Message-quote')).not.toBeInTheDocument();
    expect(container.querySelector('.mantine-Message-reactions')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not show a deleted or edited emoji-only message large', async () => {
    const emoji: ChatMessage = { ...message, parts: [{ type: 'text', text: '🎉' }] };
    const { container, rerender } = render(
      <TestMessage {...props} message={emoji} onEdit={jest.fn()} />
    );
    const root = container.querySelector('.mantine-Message-root')!;
    expect(root).toHaveAttribute('data-emoji-only', 'true');
    await startEditing();
    expect(root).not.toHaveAttribute('data-emoji-only');

    rerender(<TestMessage {...props} message={{ ...emoji, deleted: true }} />);
    expect(root).not.toHaveAttribute('data-emoji-only');
  });

  it('takes its words from labels', async () => {
    render(
      <TestMessage
        {...props}
        withCopyButton
        onReply={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        message={{ ...message, edited: true }}
        labels={{
          reply: 'Antworten',
          copy: 'Kopieren',
          more: 'Mehr',
          edit: 'Bearbeiten',
          delete: 'Löschen',
          edited: 'Bearbeitet',
          editInput: 'Nachricht bearbeiten',
          save: 'Speichern',
          cancel: 'Abbrechen',
        }}
      />
    );
    expect(button('Antworten')).toBeInTheDocument();
    expect(button('Kopieren')).toBeInTheDocument();
    expect(screen.getByText('Bearbeitet')).toBeInTheDocument();
    await userEvent.click(button('Mehr'));
    expect(await screen.findByRole('menuitem', { name: 'Löschen' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Bearbeiten' }));
    expect(screen.getByRole('textbox', { name: 'Nachricht bearbeiten' })).toBeInTheDocument();
    expect(button('Speichern')).toBeInTheDocument();
    expect(button('Abbrechen')).toBeInTheDocument();
  });

  it('renders Message.Actions where it is placed, with its own props', () => {
    const { container } = render(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Actions className="mine" data-test="actions" />
        <Message.Body />
      </TestMessage>
    );
    expect(bar(container)).toHaveClass('mine');
    expect(bar(container)).toHaveAttribute('data-test', 'actions');
    expect(bar(container)!.nextElementSibling).toHaveClass('mantine-Message-body');
  });
});
