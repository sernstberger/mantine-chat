import { MantineProvider, Modal } from '@mantine/core';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { createPortal } from 'react-dom';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import type { MessageListItem } from './MessageList';

interface Note extends ChatMessage {
  controls?: React.ReactNode;
}

const note = (id: string, extra: Partial<Note> = {}): Note => ({
  id,
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${id}` }],
  ...extra,
});

const buttons = (id: string) => (
  <>
    <button type="button">{`Reply ${id}`}</button>
    <button type="button" disabled>{`Off ${id}`}</button>
    <a href="/somewhere">{`Link ${id}`}</a>
    <button type="button">{`More ${id}`}</button>
  </>
);

const messages = [
  note('a', { controls: buttons('a') }),
  note('b'),
  note('c', { controls: buttons('c') }),
  note('d', { controls: buttons('d') }),
];
const renderMessage = ({ message }: MessageListItem<Note>) => (
  <div>
    {message.id}
    {message.controls}
  </div>
);
const list = (props: Partial<TestListProps<Note>> = {}) => (
  <TestList<Note> messages={messages} renderMessage={renderMessage} {...props} />
);
const setup = (props: Partial<TestListProps<Note>> = {}) =>
  render(list(props), { wrapper: MantineProvider });
const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;
const button = (name: string) => screen.getByRole('button', { name });
const press = (keys: string) => userEvent.keyboard(keys);

describe('MessageList keyboard', () => {
  it('is one tab stop: the newest message at first, and nothing inside a message', async () => {
    setup();
    expect(item('d')).toHaveAttribute('tabindex', '0');
    ['a', 'b', 'c'].forEach((id) => expect(item(id)).toHaveAttribute('tabindex', '-1'));
    expect(button('Reply a')).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('link', { name: 'Link d' })).toHaveAttribute('tabindex', '-1');

    await userEvent.tab();
    expect(item('d')).toHaveFocus();
    await userEvent.tab();
    expect(document.body).toHaveFocus();
  });

  it('moves between messages with the arrow keys, Home and End, and the tab stop follows', async () => {
    setup();
    await userEvent.tab();
    await press('{ArrowUp}');
    expect(item('c')).toHaveFocus();
    expect(item('c')).toHaveAttribute('tabindex', '0');
    expect(item('d')).toHaveAttribute('tabindex', '-1');

    await press('{Home}');
    expect(item('a')).toHaveFocus();
    await press('{ArrowUp}');
    expect(item('a')).toHaveFocus();
    await press('{ArrowDown}');
    expect(item('b')).toHaveFocus();
    await press('{End}');
    expect(item('d')).toHaveFocus();
    await press('{ArrowDown}');
    expect(item('d')).toHaveFocus();
  });

  it('moves a page of messages with PageUp and PageDown, and at least one message', async () => {
    const { container } = setup();
    const viewport = container.querySelector('.mantine-ScrollArea-viewport')!;
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 200 });
    ['a', 'b', 'c', 'd'].forEach((id, index) =>
      Object.defineProperty(item(id), 'offsetTop', { configurable: true, value: index * 100 })
    );

    await userEvent.tab();
    await press('{PageUp}');
    expect(item('b')).toHaveFocus();
    await press('{PageUp}');
    expect(item('a')).toHaveFocus();
    await press('{PageUp}');
    expect(item('a')).toHaveFocus();
    await press('{PageDown}');
    expect(item('c')).toHaveFocus();
    await press('{PageDown}');
    expect(item('d')).toHaveFocus();

    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: 50 });
    await press('{PageUp}');
    expect(item('c')).toHaveFocus();
  });

  it('goes into a message with Enter or F2, around its controls with Tab, and back with Escape', async () => {
    setup();
    await userEvent.tab();
    await press('{Enter}');
    expect(button('Reply d')).toHaveFocus();

    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Link d' })).toHaveFocus();
    await userEvent.tab();
    expect(button('More d')).toHaveFocus();
    await userEvent.tab();
    expect(button('Reply d')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(button('More d')).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('link', { name: 'Link d' })).toHaveFocus();

    await press('{ArrowUp}');
    expect(screen.getByRole('link', { name: 'Link d' })).toHaveFocus();
    await press('{Escape}');
    expect(item('d')).toHaveFocus();

    await press('{F2}');
    expect(button('Reply d')).toHaveFocus();
  });

  it('goes back to the message with Escape from a control that keeps the key to itself', async () => {
    const selfish = [
      note('s', {
        controls: (
          <button type="button" onKeyDown={(event) => event.stopPropagation()}>
            Keeps keys
          </button>
        ),
      }),
    ];
    setup({ messages: selfish });
    await userEvent.tab();
    await press('{Enter}');
    expect(button('Keeps keys')).toHaveFocus();
    await press('{Escape}');
    expect(item('s')).toHaveFocus();
  });

  it('marks Escape from a control as handled, so a dialog around the list stays open', async () => {
    const onKeyDown = jest.fn();
    const prevented: boolean[] = [];
    render(
      <div
        role="presentation"
        onKeyDownCapture={(event) =>
          event.key === 'Escape' && prevented.push(event.defaultPrevented)
        }
        onKeyDown={(event) => event.key === 'Escape' && onKeyDown(event.defaultPrevented)}
      >
        {list()}
      </div>,
      { wrapper: MantineProvider }
    );
    await userEvent.tab();
    await press('{Enter}');
    await press('{Escape}');
    expect(item('d')).toHaveFocus();
    expect(onKeyDown).not.toHaveBeenCalled();

    await press('{Escape}');
    expect(onKeyDown).toHaveBeenCalledWith(false);
    expect(prevented).toEqual([false, false]);
  });

  it('keeps a Modal around the list open for Escape from a control, and closes it from the message', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Chat" closeButtonProps={{ 'aria-label': 'Close' }}>
        {list()}
      </Modal>,
      { wrapper: MantineProvider }
    );
    await waitFor(() => expect(button('Reply d')).toHaveAttribute('tabindex', '-1'));
    expect(button('Reply d')).toHaveAttribute('data-mantine-stop-propagation', 'true');
    act(() => button('Reply d').focus());
    await press('{Escape}');
    expect(item('d')).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    await press('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('prevents the default of Escape from a control, which closes a native dialog', async () => {
    setup();
    act(() => button('Reply d').focus());
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    act(() => {
      button('Reply d').dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
    expect(item('d')).toHaveFocus();
  });

  it('keeps Tab inside the message when focus comes back to a control from a dialog', async () => {
    function Share() {
      const [opened, setOpened] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpened(true)}>
            Share
          </button>
          <button type="button">Other</button>
          <Modal
            opened={opened}
            onClose={() => setOpened(false)}
            title="Share"
            transitionProps={{ duration: 0 }}
            closeButtonProps={{ 'aria-label': 'Close' }}
          >
            <button type="button" onClick={() => setOpened(false)}>
              Done
            </button>
          </Modal>
        </>
      );
    }

    setup({ messages: [note('a'), note('s', { controls: <Share /> })] });
    await userEvent.tab();
    await press('{Enter}');
    expect(button('Share')).toHaveFocus();
    await press('{Enter}');
    await userEvent.click(await screen.findByRole('button', { name: 'Done' }));
    await waitFor(() => expect(button('Share')).toHaveFocus());
    expect(button('Share')).toHaveAttribute('tabindex', '-1');
    await userEvent.tab();
    expect(button('Other')).toHaveFocus();
    await userEvent.tab();
    expect(button('Share')).toHaveFocus();
  });

  it('keeps the newest message as the tab stop when the reader left the list from it', async () => {
    const { rerender } = setup();
    await userEvent.tab();
    await press('{Enter}');
    expect(button('Reply d')).toHaveFocus();
    act(() => button('Reply d').blur());
    rerender(list({ messages: [...messages, note('e', { controls: buttons('e') })] }));
    await waitFor(() => expect(item('e')).toHaveAttribute('tabindex', '0'));
    expect(item('d')).toHaveAttribute('tabindex', '-1');
    expect(document.body).toHaveFocus();
  });

  it('keeps an older message as the tab stop when the reader left the list from it', async () => {
    const { rerender } = setup();
    act(() => item('b').focus());
    act(() => item('b').blur());
    rerender(list({ messages: [...messages, note('e')] }));
    await waitFor(() => expect(item('e')).toHaveAttribute('tabindex', '-1'));
    expect(item('b')).toHaveAttribute('tabindex', '0');
  });

  it('keeps focus on a message without controls for Enter, and ignores other keys', async () => {
    setup();
    await userEvent.tab();
    await press('{ArrowUp}{ArrowUp}');
    expect(item('b')).toHaveFocus();
    await press('{Enter}x');
    expect(item('b')).toHaveFocus();
  });

  it('leaves keys alone in what a message renders outside the list, such as a menu', async () => {
    const withPortal = [
      note('p', {
        controls: createPortal(<button type="button">In a portal</button>, document.body),
      }),
    ];
    setup({ messages: withPortal });
    act(() => button('In a portal').focus());
    await press('{Escape}{ArrowUp}');
    expect(button('In a portal')).toHaveFocus();
    expect(button('In a portal')).not.toHaveAttribute('tabindex');
  });

  it('takes controls that render later out of the tab order', async () => {
    const { rerender } = setup();
    rerender(list({ messages: [...messages.slice(0, 3), note('d', { controls: buttons('z') })] }));
    await waitFor(() => expect(button('Reply z')).toHaveAttribute('tabindex', '-1'));
  });

  it('gives focus to the message when the control that had it goes away', async () => {
    const { rerender } = setup();
    act(() => button('More c').focus());
    expect(item('c')).toHaveAttribute('tabindex', '0');
    rerender(list({ messages: [messages[0], messages[1], note('c'), messages[3]] }));
    await waitFor(() => expect(item('c')).toHaveFocus());
  });

  it('gives focus to the nearest message when the one that had it is removed', async () => {
    const { rerender } = setup();
    act(() => item('c').focus());
    rerender(list({ messages: [messages[0], messages[1], messages[3]] }));
    await waitFor(() => expect(item('d')).toHaveFocus());

    rerender(list({ messages: [messages[0], messages[1]] }));
    await waitFor(() => expect(item('b')).toHaveFocus());

    rerender(list({ messages: [] }));
    await waitFor(() => expect(document.body).toHaveFocus());
  });

  it('does not take focus when a message goes away after the reader left the list', async () => {
    const { rerender } = setup();
    act(() => item('c').focus());
    act(() => item('c').blur());
    rerender(list({ messages: [messages[0], messages[1], messages[3]] }));
    await waitFor(() => expect(item('d')).toHaveAttribute('tabindex', '0'));
    expect(document.body).toHaveFocus();
  });

  it('is a feed of articles that know their place, and the size only once all messages are loaded', () => {
    const { rerender } = setup();
    expect(screen.getByRole('feed', { name: 'Messages' })).toBeInTheDocument();
    const articles = screen.getAllByRole('article');
    expect(articles).toHaveLength(4);
    expect(articles[1]).toHaveAttribute('aria-posinset', '2');
    expect(articles[1]).toHaveAttribute('aria-setsize', '4');

    rerender(list({ hasOlder: true }));
    expect(screen.getAllByRole('article')[1]).toHaveAttribute('aria-setsize', '-1');
  });
});
