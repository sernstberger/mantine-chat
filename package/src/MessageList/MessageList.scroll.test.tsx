import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestList, type TestListProps } from '../../../test-utils/test-list';
import { MessageList, type MessageListItem } from './MessageList';
import type { MessageListStore } from './use-message-list';

const item = (id: string, authorId = 'maya'): ChatMessage => ({
  id,
  role: 'assistant',
  author: { id: authorId, name: authorId },
  createdAt: new Date(2026, 10, 15, 9),
  parts: [],
});

const start = [item('b'), item('c')];
let height = 1000;

function setScrollTop(element: HTMLElement, top: number) {
  Object.defineProperty(element, 'scrollTop', { configurable: true, writable: true, value: top });
}

// Moves the view as a browser would, clamped to the scrollable range
const scrollTo = jest.fn(function scrollTo(this: HTMLElement, { top }: ScrollToOptions) {
  setScrollTop(this, Math.max(0, Math.min(top!, height - this.clientHeight)));
});

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'scrollHeight', {
    configurable: true,
    get: () => height,
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 200 });
  HTMLElement.prototype.scrollTo = scrollTo as unknown as HTMLElement['scrollTo'];
});

afterAll(() => {
  delete (HTMLElement.prototype as any).scrollHeight;
  delete (HTMLElement.prototype as any).clientHeight;
});

beforeEach(() => {
  scrollTo.mockClear();
  height = 1000;
});

afterEach(() => jest.restoreAllMocks());

function setup(props: Partial<TestListProps> = {}, items = start) {
  const renderMessage = ({ message: entry }: MessageListItem) => <span>{entry.id}</span>;
  const view = render(<TestList messages={items} renderMessage={renderMessage} {...props} />, {
    wrapper: MantineProvider,
  });
  const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
  const rerender = (next: ChatMessage[], nextProps: Partial<TestListProps> = props) =>
    view.rerender(<TestList messages={next} renderMessage={renderMessage} {...nextProps} />);
  const userScrollsTo = (top: number) => {
    setScrollTop(viewport, top);
    fireEvent.scroll(viewport);
  };
  return { rerender, userScrollsTo, viewport };
}

describe('MessageList scrolling', () => {
  it('keeps the view steady when older items are prepended', () => {
    const { rerender, userScrollsTo, viewport } = setup();
    userScrollsTo(50);
    height = 1600;
    rerender([item('older'), ...start]);
    expect(viewport.scrollTop).toBe(650);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('asks for older items near the top only when there are some and none are loading', () => {
    const onLoadOlder = jest.fn();
    const { userScrollsTo, rerender } = setup({ onLoadOlder, hasOlder: true });
    userScrollsTo(500);
    expect(onLoadOlder).not.toHaveBeenCalled();
    userScrollsTo(100);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);

    rerender(start, { onLoadOlder, hasOlder: true, loadingOlder: true });
    userScrollsTo(0);
    rerender(start, { onLoadOlder, hasOlder: false });
    userScrollsTo(0);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
  });

  it('asks again when the reader comes back to the top after a load that added nothing, without loadingOlder', () => {
    const onLoadOlder = jest.fn();
    const { userScrollsTo } = setup({ onLoadOlder, hasOlder: true });
    userScrollsTo(0);
    userScrollsTo(50);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
    userScrollsTo(500);
    userScrollsTo(0);
    expect(onLoadOlder).toHaveBeenCalledTimes(2);
  });

  it('follows a new item at the bottom and opens at the bottom', () => {
    const { rerender, userScrollsTo } = setup({ currentUserId: 'me' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 1000, behavior: 'auto' });
    userScrollsTo(800);
    rerender([...start, item('d')]);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'smooth' });
  });

  it('scrolls to an own item even when reading older ones', () => {
    const { rerender, userScrollsTo } = setup({ currentUserId: 'me' });
    userScrollsTo(0);
    scrollTo.mockClear();
    rerender([...start, item('d')]);
    expect(scrollTo).not.toHaveBeenCalled();
    rerender([...start, item('d'), item('e', 'me')]);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('scrolls to an own item that arrives together with an answer after it', () => {
    const { rerender, userScrollsTo } = setup({ currentUserId: 'me' });
    userScrollsTo(0);
    scrollTo.mockClear();
    rerender([...start, item('d', 'me'), item('e')]);
    expect(scrollTo).toHaveBeenCalledTimes(1);

    userScrollsTo(0);
    rerender([...start, item('d', 'me'), item('e'), item('f')]);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('stays with the reader when the newest item is removed, unless the new newest one is their own', () => {
    const { rerender, userScrollsTo } = setup({ currentUserId: 'me' }, [
      item('a', 'me'),
      ...start,
      item('d'),
    ]);
    userScrollsTo(0);
    scrollTo.mockClear();
    rerender([item('a', 'me'), ...start]);
    expect(scrollTo).not.toHaveBeenCalled();

    rerender([item('a', 'me')]);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  describe('when sizes change without a render', () => {
    // ScrollArea observes sizes too, so keep every observer and fire them all
    let callbacks: (() => void)[];
    const resized = () => act(() => callbacks.forEach((callback) => callback()));
    let observed: Element[];
    const disconnect = jest.fn();
    const original = window.ResizeObserver;

    beforeEach(() => {
      observed = [];
      callbacks = [];
      window.ResizeObserver = class {
        constructor(callback: () => void) {
          callbacks.push(callback);
        }

        observe(element: Element) {
          observed.push(element);
        }

        unobserve() {}

        disconnect = disconnect;
      } as any;
    });

    afterEach(() => {
      window.ResizeObserver = original;
    });

    it('stays at the bottom while the user is there, for example as the composer grows', () => {
      const { viewport, userScrollsTo } = setup();
      expect(observed).toEqual(expect.arrayContaining([viewport, viewport.firstElementChild]));
      userScrollsTo(800);
      height = 1100;
      resized();
      expect(viewport.scrollTop).toBe(1100);

      userScrollsTo(300);
      resized();
      expect(viewport.scrollTop).toBe(300);
    });

    it('keeps the view steady on prepend after the list grew without a render', () => {
      const { viewport, userScrollsTo, rerender } = setup();
      userScrollsTo(50);
      height = 1200;
      resized();
      height = 1800;
      rerender([item('older'), ...start]);
      expect(viewport.scrollTop).toBe(650);
    });

    describe('with item positions', () => {
      // Items are 100px tall, one after another; `shift` moves them all, as rows measured above would
      let shift: number;

      beforeEach(() => {
        shift = 0;
        jest
          .spyOn(Element.prototype, 'getBoundingClientRect')
          .mockImplementation(function rect(this: Element) {
            const viewport = this.closest<HTMLElement>('.mantine-ScrollArea-viewport');
            const items = viewport ? [...viewport.querySelectorAll('[data-message-id]')] : [];
            const index = items.indexOf(this);
            const top = index === -1 ? 0 : index * 100 + shift - viewport!.scrollTop;
            return { top, bottom: index === -1 ? 0 : top + 100 } as DOMRect;
          });
      });

      it('keeps the message in view where it was when older messages are prepended', () => {
        const { viewport, userScrollsTo, rerender } = setup();
        userScrollsTo(150);
        rerender([item('older'), ...start]);
        expect(viewport.scrollTop).toBe(250);
      });
    });

    it('does not pin with autoScroll off, and reads autoScroll when it fires', () => {
      const { viewport, userScrollsTo, rerender } = setup({ autoScroll: false });
      userScrollsTo(800);
      height = 1100;
      resized();
      expect(viewport.scrollTop).toBe(800);

      rerender(start, { autoScroll: true });
      resized();
      expect(viewport.scrollTop).toBe(1100);
    });

    it('asks for older items when a resize leaves the top in view', () => {
      const onLoadOlder = jest.fn();
      const { viewport, userScrollsTo } = setup({ onLoadOlder, hasOlder: true });
      userScrollsTo(500);
      resized();
      expect(onLoadOlder).not.toHaveBeenCalled();
      height = 200;
      setScrollTop(viewport, 0);
      resized();
      expect(onLoadOlder).toHaveBeenCalledTimes(1);
    });

    it('disconnects on unmount', () => {
      disconnect.mockClear();
      const view = render(
        <MessageList messages={start} renderMessage={({ message }) => message.id} />,
        {
          wrapper: MantineProvider,
        }
      );
      view.unmount();
      expect(disconnect).toHaveBeenCalled();
    });
  });

  it('passes scrollAreaProps to the scroll area, keeping its own viewport ref and scroll handler', () => {
    const viewportRef = React.createRef<HTMLDivElement>();
    const onScrollPositionChange = jest.fn();
    const onFollowChange = jest.fn();
    const { viewport, userScrollsTo } = setup({
      onFollowChange,
      scrollAreaProps: { viewportRef, onScrollPositionChange, className: 'mine', type: 'never' },
    });
    expect(viewportRef.current).toBe(viewport);
    expect(viewport.closest('.mantine-MessageList-scrollArea')).toHaveClass('mine');

    userScrollsTo(100);
    expect(onScrollPositionChange).toHaveBeenLastCalledWith({ x: 0, y: 100 });
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
  });

  it('never scrolls with autoScroll={false}', () => {
    const { rerender } = setup({ autoScroll: false, currentUserId: 'maya' });
    rerender([...start, item('d')]);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('asks for older items once, even when scroll events arrive before the next render', () => {
    const onLoadOlder = jest.fn();
    const { userScrollsTo, rerender } = setup({ onLoadOlder, hasOlder: true });
    userScrollsTo(10);
    userScrollsTo(0);
    expect(onLoadOlder).toHaveBeenCalledTimes(1);

    rerender(start, { onLoadOlder, hasOlder: true, loadingOlder: true });
    rerender(start, { onLoadOlder, hasOlder: true, loadingOlder: false });
    userScrollsTo(0);
    expect(onLoadOlder).toHaveBeenCalledTimes(2);

    rerender([item('a'), ...start], { onLoadOlder, hasOlder: true });
    userScrollsTo(0);
    expect(onLoadOlder).toHaveBeenCalledTimes(3);
  });
  it('follows the newest item while it grows at the bottom, and stops when the user scrolls up', () => {
    const { rerender, userScrollsTo, viewport } = setup();
    userScrollsTo(800);
    height = 1300;
    rerender([...start]);
    expect(viewport.scrollTop).toBe(1300);

    rerender([...start]);
    expect(viewport.scrollTop).toBe(1300);

    userScrollsTo(300);
    height = 1600;
    rerender([...start]);
    expect(viewport.scrollTop).toBe(300);
  });

  it('stops following as soon as the reader moves up, however little, so a growing answer never pulls them back', () => {
    const { rerender, userScrollsTo, viewport } = setup();
    userScrollsTo(800);
    userScrollsTo(770);
    height = 1300;
    rerender([...start]);
    expect(viewport.scrollTop).toBe(770);
    expect(screen.getByRole('button', { name: 'Jump to latest' })).toBeInTheDocument();

    userScrollsTo(1050);
    height = 1600;
    rerender([...start]);
    expect(viewport.scrollTop).toBe(1600);
  });

  it('keeps the view steady when older items and a new one arrive together', () => {
    const { rerender, userScrollsTo, viewport } = setup();
    userScrollsTo(50);
    scrollTo.mockClear();
    height = 1600;
    rerender([item('older'), ...start, item('d')]);
    expect(viewport.scrollTop).toBe(650);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does not follow growth with autoScroll off', () => {
    const { rerender, userScrollsTo, viewport } = setup({ autoScroll: false });
    userScrollsTo(800);
    height = 1300;
    rerender([...start]);
    expect(viewport.scrollTop).toBe(800);
  });

  it('asks for older items without a scroll when the items do not fill the view', () => {
    height = 200;
    const onLoadOlder = jest.fn();
    setup({ onLoadOlder, hasOlder: true });
    expect(onLoadOlder).toHaveBeenCalledTimes(1);
  });

  it('lets the reader scroll up while new items arrive faster than its own scrolls settle', () => {
    const { rerender, userScrollsTo, viewport } = setup();
    let list = start;
    const append = (id: string) => {
      list = [...list, item(id)];
      rerender(list);
    };
    append('d');
    append('e');

    userScrollsTo(300);
    scrollTo.mockClear();
    append('f');
    expect(scrollTo).not.toHaveBeenCalled();
    expect(viewport.scrollTop).toBe(300);
  });

  it('keeps following when the bottom moves away without the reader scrolling up', () => {
    const onFollowChange = jest.fn();
    const { userScrollsTo, rerender } = setup({ onFollowChange });
    userScrollsTo(800);

    // The content grew, or the viewport shrank: a scroll event with the same position
    height = 1300;
    userScrollsTo(800);
    expect(onFollowChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Jump to latest' })).not.toBeInTheDocument();

    // The list's own smooth scroll to a new item passes through positions far from the bottom
    scrollTo.mockImplementationOnce(() => {});
    rerender([...start, item('d')], { onFollowChange });
    userScrollsTo(900);
    expect(onFollowChange).not.toHaveBeenCalled();

    userScrollsTo(850);
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('button', { name: 'Jump to latest' })).toBeInTheDocument();
    userScrollsTo(900);
    expect(onFollowChange).toHaveBeenCalledTimes(1);
    userScrollsTo(1100);
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
  });

  it('reports when it stops and starts following the bottom, and shows a button that jumps to the latest message', () => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        }) as any
    );
    const onFollowChange = jest.fn();
    const { userScrollsTo, viewport } = setup({ onFollowChange });
    expect(onFollowChange).not.toHaveBeenCalled();

    userScrollsTo(300);
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
    userScrollsTo(200);
    expect(onFollowChange).toHaveBeenCalledTimes(1);
    userScrollsTo(800);

    expect(screen.queryByRole('button', { name: 'Jump to latest' })).not.toBeInTheDocument();
    userScrollsTo(300);
    fireEvent.click(screen.getByRole('button', { name: 'Jump to latest' }));
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
    expect(screen.queryByRole('button', { name: 'Jump to latest' })).not.toBeInTheDocument();
    expect(viewport.querySelector('[data-message-id="c"]')).toHaveFocus();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'smooth' });
    expect(viewport.scrollTop).toBe(800);
  });

  it('counts the messages that arrived since the reader left the bottom on the jump button', () => {
    const { userScrollsTo, rerender } = setup();
    userScrollsTo(300);
    expect(screen.getByRole('button')).toHaveTextContent('Jump to latest');

    rerender([...start, item('d')]);
    expect(screen.getByRole('button')).toHaveTextContent('1 new message');
    rerender([item('older'), ...start, item('d'), item('e')]);
    expect(screen.getByRole('button')).toHaveTextContent('2 new messages');

    rerender([item('older'), ...start, item('d'), item('e')], {
      labels: { newMessages: (count) => `${count} neu` },
    });
    expect(screen.getByRole('button')).toHaveTextContent('2 neu');

    userScrollsTo(800);
    userScrollsTo(300);
    expect(screen.getByRole('button')).toHaveTextContent('Jump to latest');
  });

  it('marks the jump button while it counts new messages, and passes jumpProps to it', () => {
    const { userScrollsTo, rerender } = setup({
      jumpProps: { fullWidth: true, variant: 'filled' },
    });
    userScrollsTo(300);
    const jump = screen.getByRole('button', { name: 'Jump to latest' });
    expect(jump).not.toHaveAttribute('data-new');
    expect(jump).toHaveAttribute('data-block', 'true');
    expect(jump).toHaveAttribute('data-variant', 'filled');
    expect(jump).toHaveClass('mantine-MessageList-jump');

    rerender([...start, item('d')]);
    expect(screen.getByRole('button', { name: '1 new message' })).toHaveAttribute(
      'data-new',
      'true'
    );
  });

  it('scrolls to a message by id through scrollToMessage of the store, focuses it and flashes it briefly', () => {
    jest.useFakeTimers();
    const scrollIntoView = jest.spyOn(Element.prototype, 'scrollIntoView');
    const storeRef = React.createRef<MessageListStore>();
    const { viewport } = setup({ storeRef });
    const target = viewport.querySelector<HTMLElement>('[data-message-id="b"]')!;

    act(() => expect(storeRef.current!.scrollToMessage('missing')).toBe(false));
    expect(scrollIntoView).not.toHaveBeenCalled();

    act(() => expect(storeRef.current!.scrollToMessage('b')).toBe(true));
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
    expect(scrollIntoView.mock.contexts[0]).toBe(target);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'smooth' });
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('data-highlighted', 'true');
    expect(viewport.querySelector('[data-message-id="c"]')).not.toHaveAttribute('data-highlighted');

    act(() => jest.advanceTimersByTime(2000));
    expect(target).not.toHaveAttribute('data-highlighted');
    jest.useRealTimers();
  });

  it('scrolls to the bottom and to a message without animating when the user prefers reduced motion', () => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        }) as any
    );
    const scrollIntoView = jest.spyOn(Element.prototype, 'scrollIntoView');
    const storeRef = React.createRef<MessageListStore>();
    const { userScrollsTo } = setup({ labels: { jumpToLatest: 'Newest' }, storeRef });
    userScrollsTo(300);
    fireEvent.click(screen.getByRole('button', { name: 'Newest' }));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'auto' });

    act(() => {
      storeRef.current!.scrollToMessage('b');
    });
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' });
  });

  it('keeps following in the store, and scrolls to the newest message from it', () => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: false,
          media: query,
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        }) as any
    );
    const storeRef = React.createRef<MessageListStore>();
    const { userScrollsTo } = setup({ storeRef });
    expect(storeRef.current!.following).toBe(true);

    userScrollsTo(100);
    expect(storeRef.current!.following).toBe(false);
    expect(screen.getByRole('button', { name: 'Jump to latest' })).toBeInTheDocument();

    act(() => storeRef.current!.scrollToBottom());
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'smooth' });
    expect(storeRef.current!.following).toBe(true);
  });

  describe('asking for older items without a scroll', () => {
    beforeEach(() => {
      height = 200;
    });

    it('asks again after older items arrive while the list still does not fill the view', () => {
      const onLoadOlder = jest.fn();
      const { rerender } = setup({ onLoadOlder, hasOlder: true });
      rerender(start, { onLoadOlder, hasOlder: true, loadingOlder: true });
      rerender([item('a'), ...start], { onLoadOlder, hasOlder: true, loadingOlder: true });
      expect(onLoadOlder).toHaveBeenCalledTimes(1);
      rerender([item('a'), ...start], { onLoadOlder, hasOlder: true });
      expect(onLoadOlder).toHaveBeenCalledTimes(2);
      rerender([item('z'), item('a'), ...start], { onLoadOlder, hasOlder: false });
      expect(onLoadOlder).toHaveBeenCalledTimes(2);
    });

    it('does not ask again for the same oldest item after a load that added nothing, until the user scrolls', () => {
      const onLoadOlder = jest.fn();
      const { rerender, userScrollsTo } = setup({ onLoadOlder, hasOlder: true });
      rerender(start, { onLoadOlder, hasOlder: true, loadingOlder: true });
      rerender(start, { onLoadOlder, hasOlder: true });
      expect(onLoadOlder).toHaveBeenCalledTimes(1);
      userScrollsTo(0);
      expect(onLoadOlder).toHaveBeenCalledTimes(2);
    });

    it('does not ask before the list has items, or when the items fill the view', () => {
      const onLoadOlder = jest.fn();
      const { rerender } = setup({ onLoadOlder, hasOlder: true }, []);
      expect(onLoadOlder).not.toHaveBeenCalled();
      height = 1000;
      rerender(start, { onLoadOlder, hasOlder: true });
      expect(onLoadOlder).not.toHaveBeenCalled();
    });
  });
});
