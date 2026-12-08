import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import type { ChatMessage } from '../types';
import { Message } from './Message';
import { TestMessage, type TestMessageProps } from '../../../test-utils/test-message';

const me = { id: 'me', name: 'Steve' };
const maya = { id: 'maya', name: 'Maya Chen' };
const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};
const props: TestMessageProps = { message, own: false, timeZone: 'UTC', withCopyButton: false };
const part = (container: HTMLElement, name: string) =>
  container.querySelector(`.mantine-Message-${name}`);
const root = (container: HTMLElement) => part(container, 'root')!;
const order = (container: HTMLElement) =>
  [...root(container).children].flatMap(
    (child) => /mantine-Message-(\w+)/.exec(child.className)?.[1] ?? []
  );

describe('Message layout: time', () => {
  it('sets the defaults of the layout on the root', () => {
    const { container } = render(<TestMessage {...props} />);
    expect(root(container)).toHaveAttribute('data-avatar-position', 'top');
    expect(root(container)).toHaveAttribute('data-actions-position', 'side');
    expect(root(container)).toHaveAttribute('data-time-display', 'always');
    expect(order(container)).toEqual(['avatar', 'author', 'body', 'meta']);
  });

  it('puts the time on the line of the author with Message.Time after Message.Author', () => {
    const { container } = render(
      <TestMessage {...props} variant="row" message={{ ...message, status: 'read' }}>
        <Message.Avatar />
        <Message.Author />
        <Message.Time />
        <Message.Body />
        <Message.Meta>
          <Message.Status />
        </Message.Meta>
      </TestMessage>
    );
    expect(order(container)).toEqual(['avatar', 'author', 'time', 'body', 'meta']);
    expect(container.querySelectorAll('time')).toHaveLength(1);
    expect(part(container, 'time')!.parentElement).toBe(root(container));
    expect(part(container, 'meta')).toHaveTextContent(/^Read$/);
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on Read');
  });

  it('leaves Message.Meta empty when its children render nothing, so it takes no line', () => {
    const { container } = render(
      <TestMessage {...props} variant="row" continued>
        <Message.Time />
        <Message.Body />
        <Message.Meta>
          <Message.Edited />
          <Message.Status />
        </Message.Meta>
      </TestMessage>
    );
    expect(order(container)).toEqual(['time', 'body', 'meta']);
    expect(part(container, 'meta')).toBeEmptyDOMElement();
  });

  it('hides Message.Meta from view when the default parts have nothing to show', () => {
    const { container } = render(<TestMessage {...props} timeDisplay="never" />);
    expect(part(container, 'meta')).toHaveAttribute('data-hidden', 'true');
  });
});

describe('Message layout: edited note', () => {
  const edited = { ...message, edited: true };
  const inText = (
    <Message.Body>
      <Message.Parts />
      <Message.Edited />
    </Message.Body>
  );

  it('keeps the edited note in Message.Meta by default, before the status', () => {
    const { container } = render(
      <TestMessage {...props} message={{ ...edited, status: 'read' }} />
    );
    expect(part(container, 'meta')).toHaveTextContent('9:41 AMEditedRead');
    expect(part(container, 'edited')!.tagName).toBe('SPAN');
  });

  it('puts the edited note after the text with Message.Edited in the body, where it is read with the body', () => {
    const { container } = render(
      <TestMessage
        {...props}
        message={{ ...edited, status: 'error' }}
        labels={{ edited: '(edited)' }}
      >
        {inText}
        <Message.Meta>
          <Message.Time />
          <Message.Status />
        </Message.Meta>
      </TestMessage>
    );
    const note = part(container, 'edited')!;
    expect(note).toHaveTextContent('(edited)');
    expect(note.previousElementSibling).toBe(part(container, 'text'));
    expect(container.querySelectorAll('.mantine-Message-edited')).toHaveLength(1);
    expect(part(container, 'state')).toHaveTextContent(/^Not delivered$/);
    expect(screen.getByRole('article')).toHaveAccessibleName(
      'Maya Chen 9:41 AM Launch is on (edited) Not delivered'
    );
  });

  it('takes children, and shows no note on a deleted or unedited message, or in the body while the text is edited', async () => {
    const onEdit = jest.fn();
    const { container, rerender } = render(
      <TestMessage {...props} message={edited}>
        <Message.Edited>changed</Message.Edited>
      </TestMessage>
    );
    expect(part(container, 'edited')).toHaveTextContent('changed');

    rerender(<TestMessage {...props} message={{ ...edited, deleted: true }} />);
    expect(part(container, 'edited')).not.toBeInTheDocument();

    rerender(<TestMessage {...props} />);
    expect(part(container, 'edited')).not.toBeInTheDocument();

    rerender(
      <TestMessage {...props} message={edited} own onEdit={onEdit}>
        {inText}
        <Message.Actions>
          <Message.EditAction />
        </Message.Actions>
        <Message.Meta />
      </TestMessage>
    );
    expect(container.querySelectorAll('.mantine-Message-edited')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(container.querySelectorAll('.mantine-Message-edited')).toHaveLength(1);
    expect(part(container, 'edited')!.parentElement).toBe(part(container, 'meta'));
  });
});

describe('Message layout: actions', () => {
  const answer: ChatMessage = { ...message, role: 'assistant' };

  it('sets data-actions-position on the root: the bottom under an assistant answer by default', () => {
    const { container: answered } = render(<TestMessage {...props} message={answer} />);
    expect(root(answered)).toHaveAttribute('data-actions-position', 'bottom');

    const { container: beside } = render(
      <TestMessage {...props} message={answer} actions={{ position: 'side' }} />
    );
    expect(root(beside)).toHaveAttribute('data-actions-position', 'side');

    const { container, rerender } = render(
      <TestMessage {...props} actions={{ position: 'bottom' }} onReply={jest.fn()} />
    );
    expect(root(container)).toHaveAttribute('data-actions-position', 'bottom');

    rerender(<TestMessage {...props} actions={{ position: 'floating' }} onReply={jest.fn()} />);
    expect(root(container)).toHaveAttribute('data-actions-position', 'floating');
  });

  it('sets data-actions-position from position of Message.Actions', () => {
    const { container, rerender } = render(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Body />
        <Message.Actions position="floating" />
      </TestMessage>
    );
    expect(root(container)).toHaveAttribute('data-actions-position', 'floating');

    rerender(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Body />
      </TestMessage>
    );
    expect(root(container)).toHaveAttribute('data-actions-position', 'side');
  });

  it('takes display, opened, defaultOpened and onOpenedChange from Message.Actions', async () => {
    const onOpenedChange = jest.fn();
    const { container, rerender } = render(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Body />
        <Message.Actions display="menu" defaultOpened onOpenedChange={onOpenedChange} />
      </TestMessage>
    );
    expect(root(container)).toHaveAttribute('data-actions-display', 'menu');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    expect(onOpenedChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Escape}');
    expect(onOpenedChange).toHaveBeenLastCalledWith(false);

    rerender(
      <TestMessage {...props} onReply={jest.fn()}>
        <Message.Body />
        <Message.Actions display="bar" opened />
      </TestMessage>
    );
    expect(root(container)).toHaveAttribute('data-actions-display', 'bar');
    expect(part(container, 'actions')).toHaveAttribute('data-opened', 'true');
  });

  it('pins the bar of the newest answer with Regenerate, and opened keeps a bar in view', () => {
    const { container, rerender } = render(
      <TestMessage {...props} message={answer} onRegenerate={jest.fn()} />
    );
    expect(part(container, 'actions')).toHaveAttribute('data-pinned', 'true');

    rerender(
      <TestMessage {...props} message={answer} onRegenerate={jest.fn()}>
        <Message.Body />
        <Message.Actions opened />
      </TestMessage>
    );
    expect(part(container, 'actions')).toHaveAttribute('data-opened', 'true');
  });
});

describe('Message layout: avatar and author', () => {
  it('shows the author on the first message of a run and the avatar on the last with avatarPosition="bottom"', () => {
    const { container, rerender } = render(<TestMessage {...props} avatarPosition="bottom" />);
    expect(root(container)).toHaveAttribute('data-avatar-position', 'bottom');
    expect(order(container)).toEqual(['author', 'body', 'meta']);

    rerender(<TestMessage {...props} avatarPosition="bottom" continued />);
    expect(order(container)).toEqual(['body', 'meta']);
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen 9:41 AM Launch is on');

    rerender(<TestMessage {...props} avatarPosition="bottom" continued lastInGroup />);
    expect(order(container)).toEqual(['avatar', 'body', 'meta']);

    rerender(<TestMessage {...props} avatarPosition="bottom" lastInGroup />);
    expect(order(container)).toEqual(['author', 'avatar', 'body', 'meta']);
  });

  it('puts the avatar after the quote, beside the body', () => {
    const replyTo = { id: '0', author: me, text: 'On?' };
    const { container } = render(
      <TestMessage
        {...props}
        avatarPosition="bottom"
        lastInGroup
        message={{ ...message, replyTo }}
      />
    );
    expect(order(container)).toEqual(['author', 'quote', 'avatar', 'body', 'meta']);
  });

  it('shows neither on own bubbles nor with withAuthor={false}, and both parts follow withAuthor', () => {
    const { container, rerender } = render(
      <TestMessage {...props} own avatarPosition="bottom" lastInGroup />
    );
    expect(order(container)).toEqual(['body', 'meta']);

    rerender(<TestMessage {...props} avatarPosition="bottom" lastInGroup withAuthor={false} />);
    expect(order(container)).toEqual(['body', 'meta']);

    rerender(<TestMessage {...props} avatarPosition="bottom" continued withAuthor />);
    expect(order(container)).toEqual(['author', 'body', 'meta']);
  });
});

describe('Message layout: reactions and bottom section', () => {
  it('renders bottomSection under the default parts, and under children', () => {
    const { container, rerender } = render(
      <TestMessage {...props} bottomSection={<button type="button">Yes</button>} />
    );
    expect(order(container)).toEqual(['avatar', 'author', 'body', 'meta', 'bottomSection']);
    expect(part(container, 'bottomSection')).toContainElement(
      screen.getByRole('button', { name: 'Yes' })
    );

    rerender(
      <TestMessage {...props} bottomSection="Replies">
        <Message.Body />
      </TestMessage>
    );
    expect(order(container)).toEqual(['body', 'bottomSection']);

    rerender(<TestMessage {...props} />);
    expect(part(container, 'bottomSection')).not.toBeInTheDocument();
  });

  it('keeps the layout props off the root element', () => {
    const { container } = render(
      <TestMessage
        {...props}
        timeDisplay="hover"
        actions={{ position: 'bottom' }}
        avatarPosition="bottom"
        bottomSection="x"
      />
    );
    const names = root(container).getAttributeNames();
    expect(
      names.filter((name) => /position|display|section/i.test(name) && !name.startsWith('data-'))
    ).toEqual([]);
  });
});
