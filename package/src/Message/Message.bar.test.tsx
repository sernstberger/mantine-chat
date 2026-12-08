import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const answer: ChatMessage = { ...message, role: 'assistant', author: { id: 'ai', name: 'AI' } };
const props: TestMessageProps = { message, own: true, timeZone: 'UTC', withDeleteConfirm: false };
const bar = (container: HTMLElement) => container.querySelector('.mantine-Message-actions')!;
const button = (name: string) => screen.getByRole('button', { name });
const noButton = (name: string) =>
  expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
const names = (container: HTMLElement) =>
  Array.from(bar(container).querySelectorAll('button')).map((item) =>
    item.getAttribute('aria-label')
  );

async function menuItems() {
  await userEvent.click(button('More actions'));
  await screen.findByRole('menu');
  return screen.getAllByRole('menuitem').map((item) => item.textContent);
}

describe('Message action bar', () => {
  it('shows Copy by default on a message with text, and not with withCopyButton={false}', () => {
    const { container, rerender } = render(<TestMessage {...props} />);
    expect(names(container)).toEqual(['Copy']);

    rerender(<TestMessage {...props} withCopyButton={false} />);
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();

    rerender(<TestMessage {...props} message={{ ...answer, status: 'streaming' }} />);
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();
  });

  it('renders the built-in actions in the order of its children; each shows only when it applies', () => {
    const all = (
      <Message.Actions>
        <Message.MoreAction />
        <Message.RegenerateAction />
        <Message.DeleteAction />
        <Message.EditAction />
        <Message.CopyAction />
        <Message.ReactAction />
        <Message.ReplyAction />
      </Message.Actions>
    );
    const handlers = {
      onReply: jest.fn(),
      onReact: jest.fn(),
      onEdit: jest.fn(),
      onDelete: jest.fn(),
      onRegenerate: jest.fn(),
    };
    const { container, rerender } = render(
      <TestMessage {...props} withCopyButton={false}>
        {all}
      </TestMessage>
    );
    expect(names(container)).toEqual([]);

    rerender(
      <TestMessage {...props} {...handlers}>
        {all}
      </TestMessage>
    );
    expect(names(container)).toEqual([
      'More actions',
      'Delete',
      'Edit',
      'Copy',
      'Add reaction',
      'Reply',
    ]);

    rerender(
      <TestMessage {...props} {...handlers} message={answer} own={false}>
        {all}
      </TestMessage>
    );
    expect(names(container)).toEqual(['Regenerate', 'Copy', 'Add reaction', 'Reply']);
  });

  it('edits and deletes from buttons in the bar; focus returns to Edit when editing ends', async () => {
    const onDelete = jest.fn();
    render(
      <TestMessage {...props} onEdit={jest.fn()} onDelete={onDelete}>
        <Message.Body />
        <Message.Actions>
          <Message.EditAction />
          <Message.DeleteAction />
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(button('Edit'));
    expect(screen.getByRole('textbox', { name: 'Edit message' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(button('Edit')).toHaveFocus();

    await userEvent.click(button('Delete'));
    expect(onDelete).toHaveBeenCalledWith(message, 'everyone');
  });

  it('adds the actions of the app with Message.Action: a button named by its label, with a tooltip', async () => {
    const onPin = jest.fn();
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Actions>
          <Message.Action ref={ref} label="Pin" className="pin" data-pin onClick={onPin}>
            <svg data-testid="pin-icon" />
          </Message.Action>
          <Message.ReplyAction label="Answer" />
          <span>1/2</span>
        </Message.Actions>
      </TestMessage>
    );
    expect(names(container)).toEqual(['Pin', 'Answer']);
    expect(bar(container)).toHaveTextContent('1/2');
    expect(button('Pin')).toBe(ref.current);
    expect(button('Pin')).toHaveClass('mantine-Message-action', 'pin');
    expect(button('Pin')).toHaveAttribute('data-pin', 'true');
    expect(button('Pin')).toContainElement(screen.getByTestId('pin-icon'));

    await userEvent.click(button('Pin'));
    expect(onPin).toHaveBeenCalledTimes(1);
    await userEvent.hover(button('Pin'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Pin');
  });

  it('keeps the bar of custom children away from a deleted message and one that is edited', async () => {
    const actions = (
      <Message.Actions>
        <Message.Action label="Pin" />
        <Message.EditAction />
      </Message.Actions>
    );
    const { container, rerender } = render(
      <TestMessage {...props} onEdit={jest.fn()}>
        {actions}
        <Message.Body />
      </TestMessage>
    );
    await userEvent.click(button('Edit'));
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();

    rerender(
      <TestMessage {...props} message={{ ...message, deleted: true }}>
        {actions}
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();
  });

  it('fills the More menu from renderMenu, where actions are menu items', async () => {
    const onPin = jest.fn();
    const renderMenu = jest.fn(({ message: item }: { message: ChatMessage }) => (
      <>
        <Message.Action label={`Pin ${item.id}`} onClick={onPin}>
          <svg data-testid="pin-icon" />
        </Message.Action>
        <Message.CopyAction />
        <Message.EditAction />
        <Message.DeleteAction />
      </>
    ));
    render(<TestMessage {...props} own={false} onEdit={jest.fn()} renderMenu={renderMenu} />);
    expect(await menuItems()).toEqual(['Pin 1', 'Copy']);
    expect(renderMenu).toHaveBeenCalledWith({ message });
    expect(screen.getByRole('menuitem', { name: 'Pin 1' })).toContainElement(
      screen.getByTestId('pin-icon')
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin 1' }));
    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it('shows the quick reactions and the items of a nested Message.MoreAction inside a menu', async () => {
    const onReact = jest.fn();
    render(
      <TestMessage
        {...props}
        onReact={onReact}
        renderMenu={() => (
          <>
            <Message.ReactAction />
            <Message.MoreAction>
              <Message.Action label="Forward" />
            </Message.MoreAction>
          </>
        )}
      />
    );
    expect(await menuItems()).toEqual(['👍', '❤️', '😂', '😮', '😢', '🙏', 'Forward']);
    expect(screen.getByRole('group', { name: 'Add reaction' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('menuitem', { name: '❤️' }));
    expect(onReact).toHaveBeenCalledWith(message, '❤️');
  });

  it('has no More button when renderMenu returns nothing', () => {
    const { rerender } = render(
      <TestMessage {...props} onDelete={jest.fn()} renderMenu={() => null} />
    );
    noButton('More actions');

    rerender(<TestMessage {...props} onDelete={jest.fn()} renderMenu={() => false} />);
    noButton('More actions');
  });

  it('takes the items of the More menu from the children of Message.MoreAction', async () => {
    render(
      <TestMessage {...props} onDelete={jest.fn()} renderMenu={() => <Message.DeleteAction />}>
        <Message.Actions>
          <Message.MoreAction>
            <Message.Action label="Forward" />
          </Message.MoreAction>
        </Message.Actions>
      </TestMessage>
    );
    expect(await menuItems()).toEqual(['Forward']);
  });

  it('decides who edits and deletes with canEdit and canDelete: own messages by default', async () => {
    const handlers = { onEdit: jest.fn(), onDelete: jest.fn() };
    const canDelete = jest.fn(() => true);
    const { rerender } = render(
      <TestMessage {...props} {...handlers} own={false} canDelete={canDelete} />
    );
    expect(await menuItems()).toEqual(['Delete']);
    expect(canDelete).toHaveBeenCalledWith(message);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(handlers.onDelete).toHaveBeenCalledWith(message, 'everyone');

    rerender(<TestMessage {...props} {...handlers} canEdit={() => false} />);
    expect(await menuItems()).toEqual(['Delete']);

    rerender(
      <TestMessage {...props} {...handlers} canEdit={() => false} canDelete={() => false} />
    );
    noButton('More actions');
  });

  it('exposes the parts as static components', () => {
    expect(Message.Action.displayName).toBe('mantine-chat/MessageAction');
    expect(Message.Action.classes).toBe(Message.classes);
    expect(
      [
        Message.ReplyAction,
        Message.ReactAction,
        Message.CopyAction,
        Message.EditAction,
        Message.DeleteAction,
        Message.RegenerateAction,
        Message.MoreAction,
      ].map((part) => part.displayName)
    ).toEqual([
      'mantine-chat/MessageReplyAction',
      'mantine-chat/MessageReactAction',
      'mantine-chat/MessageCopyAction',
      'mantine-chat/MessageEditAction',
      'mantine-chat/MessageDeleteAction',
      'mantine-chat/MessageRegenerateAction',
      'mantine-chat/MessageMoreAction',
    ]);
  });
});
