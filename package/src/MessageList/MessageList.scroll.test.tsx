import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import type { MessageBase } from '../types';
import {
  MessageList,
  MessageListHandlers,
  MessageListProps,
  MessageListRowsProps,
} from './MessageList';

const item = (id: string, authorId = 'maya'): MessageBase => ({
  id,
  authorId,
  createdAt: new Date(2026, 10, 15, 9),
});

const start = [item('b'), item('c')];
let height = 1000;
let now = 0;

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
  now = 10_000;
  jest.spyOn(Date, 'now').mockImplementation(() => now);
});

afterEach(() => jest.restoreAllMocks());

function setup(props: Partial<MessageListProps> = {}, items = start) {
  const renderItem = (entry: MessageBase) => <span>{entry.id}</span>;
  const view = render(<MessageList items={items} renderItem={renderItem} {...props} />, {
    wrapper: MantineProvider,
  });
  const viewport = view.container.querySelector<HTMLDivElement>('.mantine-ScrollArea-viewport')!;
  const rerender = (next: MessageBase[], nextProps: Partial<MessageListProps> = props) =>
    view.rerender(<MessageList items={next} renderItem={renderItem} {...nextProps} />);
  const userScrollsTo = (top: number) => {
    now += 1000;
    setScrollTop(viewport, top);
    fireEvent.scroll(viewport);
  };
  const userScrollsNow = (top: number) => {
    setScrollTop(viewport, top);
    fireEvent.scroll(viewport);
  };
  return { rerender, userScrollsTo, userScrollsNow, viewport };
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

  it('follows a new item at the bottom and opens at the bottom', () => {
    const { rerender, userScrollsTo } = setup({ isOwn: (entry) => entry.authorId === 'me' });
    expect(scrollTo).toHaveBeenCalledWith({ top: 1000, behavior: 'auto' });
    userScrollsTo(800);
    rerender([...start, item('d')]);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'smooth' });
  });

  it('scrolls to an own item even when reading older ones', () => {
    const { rerender, userScrollsTo } = setup({ isOwn: (entry) => entry.authorId === 'me' });
    userScrollsTo(0);
    scrollTo.mockClear();
    rerender([...start, item('d')]);
    expect(scrollTo).not.toHaveBeenCalled();
    rerender([...start, item('d'), item('e', 'me')]);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('jumps to an item and flashes it for 1.6 seconds', () => {
    jest.useFakeTimers({ doNotFake: ['Date'] });
    const scrollIntoView = jest.spyOn(Element.prototype, 'scrollIntoView');
    render(
      <MessageList
        items={start}
        renderItem={(entry, context) => (
          <button
            type="button"
            data-highlighted={context.highlighted}
            onClick={() => context.jumpTo('b')}
          >
            {entry.id}
          </button>
        )}
      />,
      { wrapper: MantineProvider }
    );

    fireEvent.click(screen.getByText('c'));
    expect(scrollIntoView.mock.contexts[0]).toBe(document.querySelector('[data-item-id="b"]'));
    expect(screen.getByText('b')).toHaveAttribute('data-highlighted', 'true');
    act(() => jest.advanceTimersByTime(1600));
    expect(screen.getByText('b')).toHaveAttribute('data-highlighted', 'false');
    jest.useRealTimers();
  });

  it('jumps and flashes from outside the list through handlersRef', () => {
    jest.useFakeTimers({ doNotFake: ['Date'] });
    const scrollIntoView = jest.spyOn(Element.prototype, 'scrollIntoView');
    const control = React.createRef<MessageListHandlers>();
    render(
      <MessageList
        items={start}
        handlersRef={control}
        renderItem={(entry, context) => (
          <span data-highlighted={context.highlighted}>{entry.id}</span>
        )}
      />,
      { wrapper: MantineProvider }
    );

    act(() => control.current!.jumpTo('b'));
    expect(scrollIntoView.mock.contexts[0]).toBe(document.querySelector('[data-item-id="b"]'));
    expect(screen.getByText('b')).toHaveAttribute('data-highlighted', 'true');
    act(() => jest.advanceTimersByTime(1600));
    expect(screen.getByText('b')).toHaveAttribute('data-highlighted', 'false');
    jest.useRealTimers();
  });

  it('moves focus to the item it jumps to, without a second scroll', () => {
    const control = React.createRef<MessageListHandlers>();
    render(
      <MessageList
        items={start}
        handlersRef={control}
        renderItem={(entry) => <span>{entry.id}</span>}
      />,
      { wrapper: MantineProvider }
    );
    const target = document.querySelector<HTMLElement>('[data-item-id="b"]')!;
    const focus = jest.spyOn(target, 'focus');
    act(() => control.current!.jumpTo('b'));
    expect(target).toHaveFocus();
    expect(target).toHaveAttribute('tabindex', '-1');
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('leaves focus alone with { focus: false }, and ignores an unknown id', () => {
    const control = React.createRef<MessageListHandlers>();
    render(
      <>
        <input aria-label="Search" />
        <MessageList
          items={start}
          handlersRef={control}
          renderItem={(entry) => <span>{entry.id}</span>}
        />
      </>,
      { wrapper: MantineProvider }
    );
    const search = screen.getByRole('textbox', { name: 'Search' });
    search.focus();
    act(() => control.current!.jumpTo('b', { focus: false }));
    expect(search).toHaveFocus();
    expect(document.querySelector('[data-item-id="b"]')).not.toHaveAttribute('tabindex');
    expect(() => act(() => control.current!.jumpTo('missing'))).not.toThrow();
    expect(search).toHaveFocus();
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
        jest.useFakeTimers({ doNotFake: ['Date'] });
        jest
          .spyOn(Element.prototype, 'getBoundingClientRect')
          .mockImplementation(function rect(this: Element) {
            const viewport = this.closest<HTMLElement>('.mantine-ScrollArea-viewport');
            const items = viewport ? [...viewport.querySelectorAll('[data-item-id]')] : [];
            const index = items.indexOf(this);
            const top = index === -1 ? 0 : index * 100 + shift - viewport!.scrollTop;
            return { top, bottom: index === -1 ? 0 : top + 100 } as DOMRect;
          });
      });

      afterEach(() => jest.useRealTimers());

      it('keeps the item in view where it was when older items are prepended, while rows settle', () => {
        const { viewport, userScrollsTo, rerender } = setup();
        userScrollsTo(150);
        rerender([item('older'), ...start]);
        expect(viewport.scrollTop).toBe(250);

        shift = 30;
        resized();
        expect(viewport.scrollTop).toBe(280);

        shift = 45;
        act(() => jest.advanceTimersByTime(16));
        expect(viewport.scrollTop).toBe(295);

        act(() => jest.advanceTimersByTime(1000));
        shift = 0;
        resized();
        expect(viewport.scrollTop).toBe(295);
      });

      it('falls back to the growth of the list when the item in view is not rendered after the prepend', () => {
        function FirstTwo({ rows }: MessageListRowsProps) {
          return rows
            .filter((row) => row.type === 'item')
            .slice(0, 2)
            .map((row) => <MessageList.Row key={row.key} row={row} />);
        }
        const { viewport, userScrollsTo, rerender } = setup({ rowsComponent: FirstTwo });
        userScrollsTo(150);
        height = 1400;
        rerender([item('o1'), item('o2'), ...start], { rowsComponent: FirstTwo });
        expect(viewport.scrollTop).toBe(550);

        shift = 30;
        act(() => jest.advanceTimersByTime(16));
        expect(viewport.scrollTop).toBe(550);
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
      const view = render(<MessageList items={start} renderItem={(entry) => entry.id} />, {
        wrapper: MantineProvider,
      });
      view.unmount();
      expect(disconnect).toHaveBeenCalled();
    });
  });

  it('never scrolls with autoScroll={false}', () => {
    const { rerender } = setup({ autoScroll: false, isOwn: () => true });
    rerender([...start, item('d')]);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('jumps without animating when the user prefers reduced motion', () => {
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
    render(
      <MessageList
        items={start}
        renderItem={(entry, context) => (
          <button type="button" onClick={() => context.jumpTo('b')}>
            {entry.id}
          </button>
        )}
      />,
      { wrapper: MantineProvider }
    );
    fireEvent.click(screen.getByText('c'));
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center', behavior: 'auto' });
  });

  it('stops following the bottom when it jumps to an item', () => {
    const control = React.createRef<MessageListHandlers>();
    const { rerender } = setup({ handlersRef: control });
    act(() => control.current!.jumpTo('b'));
    scrollTo.mockClear();
    rerender([...start, item('d')], { handlersRef: control });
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
    const { rerender, userScrollsNow, viewport } = setup();
    let list = start;
    const append = (id: string) => {
      now += 150;
      list = [...list, item(id)];
      rerender(list);
    };
    append('d');
    append('e');

    fireEvent.wheel(viewport, { deltaY: -400 });
    userScrollsNow(300);
    scrollTo.mockClear();
    append('f');
    expect(scrollTo).not.toHaveBeenCalled();
    expect(viewport.scrollTop).toBe(300);
  });

  it('reports when it stops and starts following the bottom, and scrolls there on request', () => {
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
    const control = React.createRef<MessageListHandlers>();
    const { userScrollsTo, viewport } = setup({ onFollowChange, handlersRef: control });
    expect(onFollowChange).not.toHaveBeenCalled();

    userScrollsTo(300);
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
    userScrollsTo(200);
    expect(onFollowChange).toHaveBeenCalledTimes(1);

    act(() => control.current!.scrollToBottom());
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'smooth' });
    expect(viewport.scrollTop).toBe(800);
  });

  it('scrolls to the bottom on request without animating when the user prefers reduced motion', () => {
    jest.spyOn(window, 'matchMedia').mockImplementation(
      (query) =>
        ({
          matches: query.includes('reduce'),
          media: query,
          addEventListener: jest.fn(),
          removeEventListener: jest.fn(),
        }) as any
    );
    const control = React.createRef<MessageListHandlers>();
    setup({ handlersRef: control });
    act(() => control.current!.scrollToBottom());
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 1000, behavior: 'auto' });
  });

  describe('while its own follow scrolls settle', () => {
    // Follows one new item, so scroll positions are ignored for 600 ms, then runs `intent`
    function followThen(intent: (viewport: HTMLDivElement) => void) {
      const onFollowChange = jest.fn();
      const { rerender, userScrollsNow, viewport } = setup({ onFollowChange });
      rerender([...start, item('d')], { onFollowChange });
      intent(viewport);
      return { onFollowChange, userScrollsNow, rerender, viewport };
    }

    it('ignores a scroll that is not from the reader', () => {
      const { onFollowChange, userScrollsNow } = followThen(() => {});
      userScrollsNow(300);
      expect(onFollowChange).not.toHaveBeenCalled();
    });

    it.each([
      ['a wheel down', (viewport: HTMLElement) => fireEvent.wheel(viewport, { deltaY: 100 })],
      ['ArrowDown', (viewport: HTMLElement) => fireEvent.keyDown(viewport, { key: 'ArrowDown' })],
      ['End', (viewport: HTMLElement) => fireEvent.keyDown(viewport, { key: 'End' })],
      [
        'a scrollbar drag',
        (viewport: HTMLElement) => {
          // jsdom lays nothing out, so ScrollArea renders no scrollbar; stand one in beside the viewport
          const scrollbar = document.createElement('div');
          viewport.parentElement!.append(scrollbar);
          fireEvent.pointerDown(scrollbar);
        },
      ],
      [
        'a finger moving up',
        (viewport: HTMLElement) => {
          fireEvent.touchStart(viewport, { touches: [{ clientY: 300 }] });
          fireEvent.touchMove(viewport, { touches: [{ clientY: 250 }] });
        },
      ],
    ])('reads the next scroll position after %s', (_, intent) => {
      const { onFollowChange, userScrollsNow } = followThen(intent);
      expect(onFollowChange).not.toHaveBeenCalled();
      userScrollsNow(300);
      expect(onFollowChange).toHaveBeenCalledWith(false);
    });

    it.each([
      ['a wheel up', (viewport: HTMLElement) => fireEvent.wheel(viewport, { deltaY: -100 })],
      ['ArrowUp', (viewport: HTMLElement) => fireEvent.keyDown(viewport, { key: 'ArrowUp' })],
      ['PageUp', (viewport: HTMLElement) => fireEvent.keyDown(viewport, { key: 'PageUp' })],
      ['Home', (viewport: HTMLElement) => fireEvent.keyDown(viewport, { key: 'Home' })],
      [
        'a finger moving down',
        (viewport: HTMLElement) => {
          fireEvent.touchStart(viewport, { touches: [{ clientY: 300 }] });
          fireEvent.touchMove(viewport, { touches: [{ clientY: 350 }] });
        },
      ],
    ])('stops following at once after %s, before the next item arrives', (_, intent) => {
      const { onFollowChange, rerender, viewport } = followThen(intent);
      expect(onFollowChange).toHaveBeenCalledWith(false);
      scrollTo.mockClear();
      rerender([...start, item('d'), item('e')], { onFollowChange });
      expect(scrollTo).not.toHaveBeenCalled();
      expect(viewport.scrollTop).toBe(800);
    });

    it('ignores other keys, keys typed in a field, and pointers on the items', () => {
      const { onFollowChange, userScrollsNow, viewport } = followThen((element) => {
        const field = document.createElement('textarea');
        element.querySelector('[data-item-id="b"]')!.append(field);
        fireEvent.keyDown(element, { key: 'a' });
        fireEvent.keyDown(field, { key: 'ArrowUp' });
        fireEvent.pointerDown(field);
      });
      userScrollsNow(300);
      expect(onFollowChange).not.toHaveBeenCalled();
      expect(viewport.querySelector('textarea')).toBeInTheDocument();
    });

    it('removes its listeners on unmount', () => {
      const view = render(<MessageList items={start} renderItem={(entry) => entry.id} />, {
        wrapper: MantineProvider,
      });
      const viewport = view.container.querySelector<HTMLElement>('.mantine-ScrollArea-viewport')!;
      const scrollArea = viewport.parentElement!;
      const removed = jest.spyOn(viewport, 'removeEventListener');
      const removedFromArea = jest.spyOn(scrollArea, 'removeEventListener');
      view.unmount();
      expect(removed.mock.calls.map(([type]) => type)).toEqual(
        expect.arrayContaining(['wheel', 'keydown', 'touchstart', 'touchmove'])
      );
      expect(removedFromArea.mock.calls.map(([type]) => type)).toContain('pointerdown');
    });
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
