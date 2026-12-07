import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const answer: ChatMessage = { ...message, role: 'assistant', author: { id: 'ai', name: 'AI' } };
const props: MessageProps = { message, own: true, timeZone: 'UTC', withDeleteConfirm: false };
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
    const { container, rerender } = render(<Message {...props} />);
    expect(names(container)).toEqual(['Copy']);

    rerender(<Message {...props} withCopyButton={false} />);
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();

    rerender(<Message {...props} message={{ ...answer, status: 'streaming' }} />);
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
      <Message {...props} withCopyButton={false}>
        {all}
      </Message>
    );
    expect(names(container)).toEqual([]);

    rerender(
      <Message {...props} {...handlers}>
        {all}
      </Message>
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
      <Message {...props} {...handlers} message={answer} own={false}>
        {all}
      </Message>
    );
    expect(names(container)).toEqual(['Regenerate', 'Copy', 'Add reaction', 'Reply']);
  });

  it('edits and deletes from buttons in the bar; focus returns to Edit when editing ends', async () => {
    const onDelete = jest.fn();
    render(
      <Message {...props} onEdit={jest.fn()} onDelete={onDelete}>
        <Message.Body />
        <Message.Actions>
          <Message.EditAction />
          <Message.DeleteAction />
        </Message.Actions>
      </Message>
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
      <Message {...props} onReply={jest.fn()}>
        <Message.Actions>
          <Message.Action ref={ref} label="Pin" className="pin" data-pin onClick={onPin}>
            <svg data-testid="pin-icon" />
          </Message.Action>
          <Message.ReplyAction label="Answer" />
          <span>1/2</span>
        </Message.Actions>
      </Message>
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
      <Message {...props} onEdit={jest.fn()}>
        {actions}
        <Message.Body />
      </Message>
    );
    await userEvent.click(button('Edit'));
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();

    rerender(
      <Message {...props} message={{ ...message, deleted: true }}>
        {actions}
      </Message>
    );
    expect(container.querySelector('.mantine-Message-actions')).not.toBeInTheDocument();
  });

  it('fills the More menu from renderMenu, where actions are menu items', async () => {
    const onPin = jest.fn();
    const renderMenu = jest.fn((item: ChatMessage) => (
      <>
        <Message.Action label={`Pin ${item.id}`} onClick={onPin}>
          <svg data-testid="pin-icon" />
        </Message.Action>
        <Message.CopyAction />
        <Message.EditAction />
        <Message.DeleteAction />
      </>
    ));
    render(<Message {...props} own={false} onEdit={jest.fn()} renderMenu={renderMenu} />);
    expect(await menuItems()).toEqual(['Pin 1', 'Copy']);
    expect(renderMenu).toHaveBeenCalledWith(message);
    expect(screen.getByRole('menuitem', { name: 'Pin 1' })).toContainElement(
      screen.getByTestId('pin-icon')
    );
    await userEvent.click(screen.getByRole('menuitem', { name: 'Pin 1' }));
    expect(onPin).toHaveBeenCalledTimes(1);
  });

  it('shows the quick reactions and the items of a nested Message.MoreAction inside a menu', async () => {
    const onReact = jest.fn();
    render(
      <Message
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
      <Message {...props} onDelete={jest.fn()} renderMenu={() => null} />
    );
    noButton('More actions');

    rerender(<Message {...props} onDelete={jest.fn()} renderMenu={() => false} />);
    noButton('More actions');
  });

  it('takes the items of the More menu from the children of Message.MoreAction', async () => {
    render(
      <Message {...props} onDelete={jest.fn()} renderMenu={() => <Message.DeleteAction />}>
        <Message.Actions>
          <Message.MoreAction>
            <Message.Action label="Forward" />
          </Message.MoreAction>
        </Message.Actions>
      </Message>
    );
    expect(await menuItems()).toEqual(['Forward']);
  });

  it('decides who edits and deletes with canEdit and canDelete: own messages by default', async () => {
    const handlers = { onEdit: jest.fn(), onDelete: jest.fn() };
    const canDelete = jest.fn(() => true);
    const { rerender } = render(
      <Message {...props} {...handlers} own={false} canDelete={canDelete} />
    );
    expect(await menuItems()).toEqual(['Delete']);
    expect(canDelete).toHaveBeenCalledWith(message);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(handlers.onDelete).toHaveBeenCalledWith(message, 'everyone');

    rerender(<Message {...props} {...handlers} canEdit={() => false} />);
    expect(await menuItems()).toEqual(['Delete']);

    rerender(<Message {...props} {...handlers} canEdit={() => false} canDelete={() => false} />);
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
