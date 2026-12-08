import { render, screen, userEvent } from '@mantine-tests/core';
import type { EmojiPickerData } from '@mantine/emoji';
import { fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const answer: ChatMessage = { ...message, role: 'assistant' };
const emojiData: EmojiPickerData = {
  categories: [{ id: 'people', label: 'Smileys', emojis: ['grinning'] }],
  emojis: { grinning: { id: 'grinning', name: 'Grinning Face', keywords: ['smile'], emoji: '😀' } },
};
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const button = (name: string) => screen.getByRole('button', { name });
const noMenu = () => expect(screen.queryByRole('menu')).not.toBeInTheDocument();

/** The picker renders only the rows that fit its height, and jsdom has no layout */
function giveThePickerRoom() {
  jest.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(320);
}

describe('Message.ReactionPicker', () => {
  afterEach(() => jest.restoreAllMocks());

  it('works outside a message, in a bar of the app: the quick reactions behind a button', async () => {
    const onReact = jest.fn();
    render(<Message.ReactionPicker onReact={onReact} />);
    expect(screen.queryByRole('button', { name: '👍' })).not.toBeInTheDocument();

    await userEvent.click(button('Add reaction'));
    expect(
      (await screen.findAllByRole('button')).map((item) => item.textContent).filter(Boolean)
    ).toEqual(['👍', '❤️', '😂', '😮', '😢', '🙏']);
    expect(screen.queryByRole('button', { name: 'More emoji' })).not.toBeInTheDocument();

    await userEvent.click(button('❤️'));
    expect(onReact).toHaveBeenCalledWith('❤️');
    await waitFor(() => expect(screen.queryByRole('button', { name: '❤️' })).toBeNull());
  });

  it('takes its own reactions, labels, emoji data and button', async () => {
    giveThePickerRoom();
    const onReact = jest.fn();
    const onClick = jest.fn();
    render(
      <Message.ReactionPicker
        onReact={onReact}
        quickReactions={['🚀']}
        emojiData={emojiData}
        labels={{ moreEmoji: 'All emoji' }}
      >
        <button type="button" onClick={onClick}>
          React to the picked message
        </button>
      </Message.ReactionPicker>
    );
    expect(screen.queryByRole('button', { name: 'Add reaction' })).not.toBeInTheDocument();
    await userEvent.click(button('React to the picked message'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole('button', { name: '🚀' })).toBeInTheDocument();

    await userEvent.click(button('All emoji'));
    await userEvent.click(await screen.findByRole('gridcell', { name: 'Grinning Face' }));
    expect(onReact).toHaveBeenCalledWith('😀');
  });

  it('is the react button of a message inside one, with the reactions and the labels of the message', async () => {
    const onReact = jest.fn();
    render(
      <TestMessage {...props} onReact={onReact} quickReactions={['🚀']} labels={{ react: 'React' }}>
        <Message.Body />
        <Message.Actions>
          <Message.ReactionPicker />
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(button('React'));
    await userEvent.click(await screen.findByRole('button', { name: '🚀' }));
    expect(onReact).toHaveBeenCalledWith(message, '🚀');
  });

  it('renders nothing without a handler, inside a message and outside one', () => {
    const { container } = render(
      <>
        <Message.ReactionPicker />
        <TestMessage {...props}>
          <Message.Actions>
            <Message.ReactionPicker />
          </Message.Actions>
        </TestMessage>
      </>
    );
    expect(container.querySelector('button')).toBeNull();
  });

  it('prefers its own onReact inside a message', async () => {
    const [onReact, own] = [jest.fn(), jest.fn()];
    render(
      <TestMessage {...props} onReact={onReact}>
        <Message.Body />
        <Message.Actions>
          <Message.ReactionPicker onReact={own} />
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(button('Add reaction'));
    await userEvent.click(await screen.findByRole('button', { name: '👍' }));
    expect(own).toHaveBeenCalledWith('👍');
    expect(onReact).not.toHaveBeenCalled();
  });
});

describe('Message menu: more emoji', () => {
  afterEach(() => jest.restoreAllMocks());

  it('ends the quick reactions of the menu with More emoji when the message has emoji data', async () => {
    giveThePickerRoom();
    const onReact = jest.fn();
    const onKeyDown = jest.fn();
    render(
      <TestMessage
        {...props}
        actions={{ display: 'menu' }}
        onReact={onReact}
        emojiData={emojiData}
        onKeyDown={onKeyDown}
      />
    );
    await userEvent.click(button('More actions'));
    const more = await screen.findByRole('menuitem', { name: 'More emoji' });
    expect(more.parentElement).toHaveAccessibleName('Add reaction');

    await userEvent.click(more);
    expect(screen.getByRole('menu')).toBeInTheDocument();
    // The arrow keys move in the picker: the menu, and the message around it, do not get them
    fireEvent.keyDown(await screen.findByRole('gridcell', { name: 'Grinning Face' }), {
      key: 'ArrowDown',
    });
    expect(onKeyDown).not.toHaveBeenCalled();
    await userEvent.click(await screen.findByRole('gridcell', { name: 'Grinning Face' }));
    expect(onReact).toHaveBeenCalledWith(message, '😀');
    await waitFor(noMenu);
  });

  it('has no More emoji in the menu without emoji data', async () => {
    render(<TestMessage {...props} actions={{ display: 'menu' }} onReact={jest.fn()} />);
    await userEvent.click(button('More actions'));
    expect(await screen.findByRole('menuitem', { name: '👍' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'More emoji' })).not.toBeInTheDocument();
  });

  it('closes the menu of More actions in a bar as well, when an emoji is picked there', async () => {
    giveThePickerRoom();
    const onReact = jest.fn();
    render(
      <TestMessage
        {...props}
        onReact={onReact}
        emojiData={emojiData}
        renderMenu={() => <Message.ReactAction />}
      />
    );
    await userEvent.click(button('More actions'));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'More emoji' }));
    await userEvent.click(await screen.findByRole('gridcell', { name: 'Grinning Face' }));
    expect(onReact).toHaveBeenCalledWith(message, '😀');
    await waitFor(noMenu);
  });
});

describe('Message.RegenerateAction with a menu', () => {
  const items = (
    <>
      <Message.Action label="Try again" onClick={() => {}} />
      <Message.Action label="Try with Lumen Pro" onClick={() => {}} />
    </>
  );
  const withMenu = (extra?: Partial<TestMessageProps>) => (
    <TestMessage {...props} message={answer} onRegenerate={() => {}} {...extra}>
      <Message.Body />
      <Message.Actions>
        <Message.RegenerateAction label="Try again with…">{items}</Message.RegenerateAction>
      </Message.Actions>
    </TestMessage>
  );

  it('opens its children as a menu instead of calling onRegenerate, and still pins the bar', async () => {
    const onRegenerate = jest.fn();
    const { container } = render(withMenu({ onRegenerate }));
    expect(container.querySelector('.mantine-Message-actions')).toHaveAttribute('data-pinned');

    const target = button('Try again with…');
    expect(target).toHaveAttribute('aria-haspopup', 'menu');
    await userEvent.click(target);
    expect((await screen.findAllByRole('menuitem')).map((item) => item.textContent)).toEqual([
      'Try again',
      'Try with Lumen Pro',
    ]);
    expect(onRegenerate).not.toHaveBeenCalled();
  });

  it('closes its tooltip when the menu opens', async () => {
    render(withMenu());
    await userEvent.hover(button('Try again with…'));
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Try again with…');

    await userEvent.click(button('Try again with…'));
    await screen.findByRole('menu');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('shows nothing without onRegenerate, or on an answer that is not done', () => {
    const { rerender } = render(withMenu({ onRegenerate: undefined }));
    expect(screen.queryByRole('button', { name: 'Try again with…' })).not.toBeInTheDocument();

    rerender(withMenu({ message: { ...answer, status: 'streaming' } }));
    expect(screen.queryByRole('button', { name: 'Try again with…' })).not.toBeInTheDocument();
  });

  it('lists its items under its label in the menu of a touch screen', async () => {
    render(
      <TestMessage
        {...props}
        message={answer}
        actions={{ display: 'menu' }}
        onRegenerate={() => {}}
      >
        <Message.Body />
        <Message.Actions>
          <Message.RegenerateAction>{items}</Message.RegenerateAction>
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(button('More actions'));
    const menu = await screen.findByRole('menu');
    expect(menu).toHaveTextContent('RegenerateTry againTry with Lumen Pro');
    expect(screen.getAllByRole('menuitem')).toHaveLength(2);
  });

  it('keeps the tooltip of More actions closed while its menu is open too', async () => {
    render(<TestMessage {...props} own onDelete={() => {}} />);
    await userEvent.hover(button('More actions'));
    expect(await screen.findByRole('tooltip')).toBeInTheDocument();
    await userEvent.click(button('More actions'));
    await screen.findByRole('menu');
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });
});
