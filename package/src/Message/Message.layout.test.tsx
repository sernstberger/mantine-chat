import { render, screen } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const me = { id: 'me', name: 'Steve' };
const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: MessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const root = (container: HTMLElement) => part(container, 'root')!;
const order = (container: HTMLElement) =>
  [...root(container).children].flatMap(
    (child) => /mantine-Message-(\w+)/.exec(child.className)?.[1] ?? []
  );

describe('Message layout: time', () => {
  it('sets no layout attributes by default', () => {
    const { container } = render(<Message {...props} />);
    const names = root(container).getAttributeNames();
    expect(names.filter((name) => name.endsWith('-position'))).toEqual([]);
    expect(order(container)).toEqual(['avatar', 'author', 'body', 'meta']);
  });

  it('puts the time on the line of the author with timePosition="top"', () => {
    const { container } = render(
      <Message
        {...props}
        variant="row"
        timePosition="top"
        message={{ ...message, status: 'read' }}
      />
    );
    expect(root(container)).toHaveAttribute('data-time-position', 'top');
    expect(order(container)).toEqual(['avatar', 'author', 'time', 'body', 'meta']);
    expect(container.querySelectorAll('time')).toHaveLength(1);
    expect(part(container, 'meta')).toHaveTextContent(/^Read$/);
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on Read');
  });

  it('keeps the time of a continued message for the gutter, and hides a meta with nothing in it', () => {
    const { container } = render(<Message {...props} variant="row" timePosition="top" continued />);
    expect(order(container)).toEqual(['time', 'body', 'meta']);
    expect(part(container, 'meta')).toHaveAttribute('data-hidden', 'true');
    expect(part(container, 'meta')).toBeEmptyDOMElement();
  });

  it('keeps Message.Meta with children as it is with timePosition="top"', () => {
    const { container } = render(
      <Message {...props} timePosition="top">
        <Message.Body />
        <Message.Meta>
          <Message.Time />
        </Message.Meta>
      </Message>
    );
    expect(part(container, 'meta')).toContainElement(part(container, 'time') as HTMLElement);
    expect(part(container, 'meta')).not.toHaveAttribute('data-hidden');
  });
});

describe('Message layout: edited note', () => {
  const edited = { ...message, edited: true };

  it('puts the edited note in the line of the text with editedPosition="text"', () => {
    const { container } = render(
      <Message {...props} editedPosition="text" message={edited} labels={{ edited: '(edited)' }} />
    );
    const note = part(container, 'edited')!;
    expect(note).toHaveTextContent('(edited)');
    expect(part(container, 'text')).toContainElement(note as HTMLElement);
    expect(part(container, 'status')).not.toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName(
      'Maya Chen 9:41 AM Launch is on (edited)'
    );
  });

  it('puts the note after the last text part only, and after the parts when the last one is not text', () => {
    const file = { type: 'file', name: 'plan.pdf', url: '/plan.pdf' } as const;
    const two = [...message.parts, { type: 'text', text: 'Second' } as const];
    const { container, rerender } = render(
      <Message {...props} editedPosition="text" message={{ ...edited, parts: two }} />
    );
    expect(container.querySelectorAll('.mantine-Message-edited')).toHaveLength(1);
    expect(container.querySelectorAll('.mantine-Message-text')[1]).toContainElement(
      part(container, 'edited') as HTMLElement
    );

    rerender(
      <Message {...props} editedPosition="text" message={{ ...edited, parts: [...two, file] }} />
    );
    expect(part(container, 'edited')!.parentElement).toBe(part(container, 'body'));
    expect(part(container, 'body')!.lastElementChild).toBe(part(container, 'edited'));
  });

  it('keeps the status beside an inline edited note, and shows no note on a deleted or unedited message', () => {
    const { container, rerender } = render(
      <Message {...props} editedPosition="text" message={{ ...edited, status: 'error' }} />
    );
    expect(part(container, 'state')).toHaveTextContent(/^Not delivered$/);
    expect(part(container, 'edited')).toHaveTextContent('Edited');

    rerender(<Message {...props} editedPosition="text" message={{ ...edited, deleted: true }} />);
    expect(part(container, 'edited')).not.toBeInTheDocument();

    rerender(<Message {...props} editedPosition="text" />);
    expect(part(container, 'edited')).not.toBeInTheDocument();
  });

  it('keeps the edited note in the status by default', () => {
    const { container } = render(<Message {...props} message={edited} />);
    expect(part(container, 'edited')).not.toBeInTheDocument();
    expect(part(container, 'state')).toHaveTextContent('Edited');
  });
});

describe('Message layout: actions', () => {
  const answer: ChatMessage = { ...message, role: 'assistant' };

  it('sets data-actions-position on the root', () => {
    const { container, rerender } = render(
      <Message {...props} actionsPosition="bottom" onReply={jest.fn()} />
    );
    expect(root(container)).toHaveAttribute('data-actions-position', 'bottom');

    rerender(<Message {...props} actionsPosition="floating" onReply={jest.fn()} />);
    expect(root(container)).toHaveAttribute('data-actions-position', 'floating');
  });

  it('keeps the bar in view with pinned on Message.Actions', () => {
    const { container, rerender } = render(
      <Message {...props} onReply={jest.fn()}>
        <Message.Body />
        <Message.Actions pinned />
      </Message>
    );
    expect(part(container, 'actions')).toHaveAttribute('data-pinned', 'true');

    rerender(
      <Message {...props} onReply={jest.fn()}>
        <Message.Body />
        <Message.Actions />
      </Message>
    );
    expect(part(container, 'actions')).not.toHaveAttribute('data-pinned');
  });

  it('pins the bar of an answer with Regenerate by default, unless pinned is false', () => {
    const { container, rerender } = render(
      <Message {...props} message={answer} onRegenerate={jest.fn()} />
    );
    expect(part(container, 'actions')).toHaveAttribute('data-pinned', 'true');

    rerender(
      <Message {...props} message={answer} onRegenerate={jest.fn()}>
        <Message.Body />
        <Message.Actions pinned={false} />
      </Message>
    );
    expect(part(container, 'actions')).not.toHaveAttribute('data-pinned');
  });
});

describe('Message layout: avatar and author', () => {
  it('shows the author on the first message of a run and the avatar on the last with avatarPosition="bottom"', () => {
    const { container, rerender } = render(<Message {...props} avatarPosition="bottom" />);
    expect(root(container)).toHaveAttribute('data-avatar-position', 'bottom');
    expect(order(container)).toEqual(['author', 'body', 'meta']);

    rerender(<Message {...props} avatarPosition="bottom" continued />);
    expect(order(container)).toEqual(['body', 'meta']);
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on');

    rerender(<Message {...props} avatarPosition="bottom" continued lastInGroup />);
    expect(order(container)).toEqual(['avatar', 'body', 'meta']);

    rerender(<Message {...props} avatarPosition="bottom" lastInGroup />);
    expect(order(container)).toEqual(['author', 'avatar', 'body', 'meta']);
  });

  it('puts the avatar after the quote, beside the body', () => {
    const replyTo = { id: '0', author: me, text: 'On?' };
    const { container } = render(
      <Message {...props} avatarPosition="bottom" lastInGroup message={{ ...message, replyTo }} />
    );
    expect(order(container)).toEqual(['author', 'quote', 'avatar', 'body', 'meta']);
  });

  it('shows neither on own bubbles nor with withAuthor={false}, and both parts follow withAuthor', () => {
    const { container, rerender } = render(
      <Message {...props} own avatarPosition="bottom" lastInGroup />
    );
    expect(order(container)).toEqual(['body', 'meta']);

    rerender(<Message {...props} avatarPosition="bottom" lastInGroup withAuthor={false} />);
    expect(order(container)).toEqual(['body', 'meta']);

    rerender(<Message {...props} avatarPosition="bottom" continued withAuthor />);
    expect(order(container)).toEqual(['author', 'body', 'meta']);
  });
});

describe('Message layout: reactions and bottom section', () => {
  const reactions = [{ emoji: '👍', users: [me] }];

  it('puts the reactions on the bubble with reactionsPosition="corner"', () => {
    const { container, rerender } = render(
      <Message {...props} reactionsPosition="corner" message={{ ...message, reactions }} />
    );
    expect(root(container)).toHaveAttribute('data-reactions-position', 'corner');
    expect(part(container, 'body')).toContainElement(part(container, 'reactions') as HTMLElement);
    expect(container.querySelectorAll('.mantine-Message-reactions')).toHaveLength(1);
    expect(order(container)).toEqual(['avatar', 'author', 'body', 'meta']);

    rerender(<Message {...props} message={{ ...message, reactions }} />);
    expect(part(container, 'reactions')!.parentElement).toBe(root(container));
  });

  it('keeps the children of Message.Body as they are with reactionsPosition="corner"', () => {
    const { container } = render(
      <Message {...props} reactionsPosition="corner" message={{ ...message, reactions }}>
        <Message.Body>Mine</Message.Body>
      </Message>
    );
    expect(part(container, 'reactions')).not.toBeInTheDocument();
  });

  it('renders bottomSection under the default parts, and under children', () => {
    const { container, rerender } = render(
      <Message {...props} bottomSection={<button type="button">Yes</button>} />
    );
    expect(order(container)).toEqual(['avatar', 'author', 'body', 'meta', 'bottomSection']);
    expect(part(container, 'bottomSection')).toContainElement(
      screen.getByRole('button', { name: 'Yes' })
    );

    rerender(
      <Message {...props} bottomSection="Replies">
        <Message.Body />
      </Message>
    );
    expect(order(container)).toEqual(['body', 'bottomSection']);

    rerender(<Message {...props} />);
    expect(part(container, 'bottomSection')).not.toBeInTheDocument();
  });

  it('keeps the layout props off the root element', () => {
    const { container } = render(
      <Message
        {...props}
        timePosition="top"
        editedPosition="text"
        actionsPosition="bottom"
        avatarPosition="bottom"
        reactionsPosition="corner"
        bottomSection="x"
      />
    );
    const names = root(container).getAttributeNames();
    expect(
      names.filter((name) => /position|section/i.test(name) && !name.startsWith('data-'))
    ).toEqual([]);
  });
});
