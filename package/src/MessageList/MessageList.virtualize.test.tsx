import { MantineProvider } from '@mantine/core';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { createPortal } from 'react-dom';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import type { MessageListItem } from './MessageList';
import type { MessageListStore } from './use-message-list';

const note = (number: number): ChatMessage => ({
  id: String(number),
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: new Date(Date.UTC(2025, 10, 15, 9)),
  parts: [{ type: 'text', text: `note ${number}` }],
});

const many = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => note(from + index));

const renderMessage = ({ message }: MessageListItem) => (
  <div>
    {message.id}
    <button type="button">{`Reply ${message.id}`}</button>
  </div>
);

const list = (props: Partial<TestListProps> = {}, messages = many(1, 100)) => (
  <TestList messages={messages} renderMessage={renderMessage} virtualize {...props} />
);

function setup(props: Partial<TestListProps> = {}, messages = many(1, 100)) {
  const view = render(list(props, messages), { wrapper: MantineProvider });
  return { ...view, rerender: (next: ChatMessage[]) => view.rerender(list(props, next)) };
}

/** The tab stop follows the rows the virtualizer adds after the first render, in the next frame */
const tabStop = (id: string) => waitFor(() => expect(item(id)).toHaveAttribute('tabindex', '0'));

const item = (id: string) => document.querySelector<HTMLElement>(`[data-message-id="${id}"]`);
const rendered = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-message-id]')).map(
    (element) => element.dataset.messageId
  );

beforeAll(() => {
  // The view is 200 px high and each row 50 px: the virtualizer renders a few rows
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 200 });
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, value: 50 });
});

afterAll(() => {
  delete (HTMLElement.prototype as any).clientHeight;
  delete (HTMLElement.prototype as any).offsetHeight;
});

afterEach(() => jest.restoreAllMocks());

describe('MessageList virtualize', () => {
  it('renders only the messages in view and the newest one, each with its place in the feed', async () => {
    setup();
    const ids = rendered();
    expect(ids.length).toBeLessThan(30);
    expect(ids.at(-1)).toBe('100');
    expect(item('100')).toHaveAttribute('aria-posinset', '100');
    expect(item('100')).toHaveAttribute('aria-setsize', '100');
    await tabStop('100');
    expect(item('100')!.parentElement).toHaveClass('mantine-MessageList-virtualRow');
  });

  it('renders every message without virtualize', () => {
    setup({ virtualize: false });
    expect(rendered()).toHaveLength(100);
    expect(document.querySelector('.mantine-MessageList-virtualRow')).toBeNull();
  });

  it('takes overscan and estimateSize from virtualScrollConfig', () => {
    const estimateSize = jest.fn(() => 50);
    setup({ virtualScrollConfig: { overscan: 0, estimateSize } });
    expect(estimateSize).toHaveBeenCalled();
    expect(rendered().length).toBeLessThan(10);
  });

  it('moves with the keys to messages that were not rendered, and focuses them', async () => {
    setup();
    await tabStop('100');
    await userEvent.tab();
    expect(item('100')).toHaveFocus();

    await userEvent.keyboard('{ArrowUp}');
    expect(item('99')).toHaveFocus();

    await userEvent.keyboard('{Home}');
    expect(item('1')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(item('1')).toHaveFocus();

    await userEvent.keyboard('{PageDown}');
    expect(item('5')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(item('100')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(item('100')).toHaveFocus();
  });

  it('keeps the message with focus rendered and the tab stop, out of the rendered range', async () => {
    setup();
    await tabStop('100');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowUp}');
    expect(item('99')).toHaveFocus();
    expect(item('98')).toBeNull();

    await userEvent.tab();
    expect(item('99')).not.toHaveFocus();
    await tabStop('99');
  });

  it('scrolls to a message that was not rendered, and does nothing for one that is not there', () => {
    const storeRef = React.createRef<MessageListStore>();
    setup({ storeRef });
    expect(item('50')).toBeNull();

    act(() => {
      storeRef.current!.scrollToMessage('50');
    });
    expect(item('50')).toHaveFocus();
    expect(item('50')).toHaveAttribute('data-highlighted');

    act(() => {
      storeRef.current!.scrollToMessage('missing');
    });
    expect(item('50')).toHaveFocus();
  });

  it('pins nothing for focus that comes from a portal of a message', () => {
    const portal = ({ message }: MessageListItem) =>
      message.id === '100'
        ? createPortal(<button type="button">Outside</button>, document.body)
        : message.id;
    render(list({ renderMessage: portal }), { wrapper: MantineProvider });
    act(() => screen.getByRole('button', { name: 'Outside' }).focus());
    expect(rendered().at(-1)).toBe('100');
  });

  it('keeps the message in view in its row when older messages are added above it', () => {
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function rect(this: HTMLElement) {
        const top = this.dataset.messageId ? 0 : -1;
        return { top, bottom: top + 50, left: 0, right: 0, width: 0, height: 50 } as DOMRect;
      });
    const { rerender } = setup({}, many(51, 100));
    rerender(many(1, 100));
    expect(rendered()).toContain('51');
  });

  it('adds nothing when no message was in view as older ones are added', () => {
    const { rerender } = setup({}, many(51, 100));
    rerender(many(1, 100));
    expect(rendered().at(-1)).toBe('100');
  });
});
