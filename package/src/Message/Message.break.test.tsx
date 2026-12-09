import { Modal } from '@mantine/core';
import { render, screen, userEvent } from '@mantine-tests/core';
import { act, fireEvent } from '@testing-library/react';
import React from 'react';
import type { ChatMessage } from '../types';
import { TestMessage } from '../../../test-utils/test-message';

const message: ChatMessage = {
  id: '1',
  role: 'user',
  author: { id: 'me', name: 'Steve' },
  createdAt: '2026-11-13T09:41:00Z',
  parts: [{ type: 'text', text: 'Launch is on' }],
};

describe('Message break-it', () => {
  it('closes the editor with Escape and keeps a Modal around the message open', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Pinned" transitionProps={{ duration: 0 }}>
        <TestMessage message={message} own timeZone="UTC" onEdit={jest.fn()} />
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('textbox', { name: 'Edit message' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the quick reactions with Escape and keeps a Modal around the message open', async () => {
    const onClose = jest.fn();
    render(
      <Modal opened onClose={onClose} title="Pinned" transitionProps={{ duration: 0 }}>
        <TestMessage message={message} timeZone="UTC" onReact={jest.fn()} />
      </Modal>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
    await screen.findByRole('button', { name: '👍' });
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: '👍' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('opens files and images in a new tab without telling their site which page linked them', () => {
    const files: ChatMessage = {
      ...message,
      parts: [
        {
          type: 'file',
          name: 'plan.pdf',
          mediaType: 'application/pdf',
          url: 'https://files.example/plan.pdf',
        },
        {
          type: 'file',
          name: 'notes.txt',
          mediaType: 'text/plain',
          url: 'https://files.example/notes.txt',
        },
        {
          type: 'file',
          name: 'photo.png',
          mediaType: 'image/png',
          url: 'https://files.example/photo.png',
        },
      ],
    };
    const { unmount } = render(<TestMessage message={files} timeZone="UTC" />);
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(3);
    links.forEach((link) => expect(link).toHaveAttribute('rel', 'noopener noreferrer'));
    unmount();

    render(<TestMessage message={files} timeZone="UTC" onMediaClick={jest.fn()} />);
    expect(screen.getByRole('link', { name: 'Download plan.pdf' })).toHaveAttribute(
      'rel',
      'noopener noreferrer'
    );
  });

  it('leaves the context menu and the long press of a link or an image in a message to the browser', async () => {
    jest.useFakeTimers();
    const linked: ChatMessage = {
      ...message,
      parts: [
        { type: 'text', text: 'See https://mantine.dev' },
        {
          type: 'file',
          name: 'photo.png',
          mediaType: 'image/png',
          url: 'https://files.example/photo.png',
        },
      ],
    };
    render(
      <TestMessage
        message={linked}
        timeZone="UTC"
        onReply={jest.fn()}
        actions={{ display: 'menu' }}
      />
    );
    const link = screen.getByRole('link', { name: 'https://mantine.dev' });
    const image = screen.getByRole('img', { name: 'photo.png' });
    expect(fireEvent.contextMenu(link)).toBe(true);
    expect(fireEvent.contextMenu(image)).toBe(true);
    fireEvent.mouseDown(link);
    act(() => jest.advanceTimersByTime(500));
    fireEvent.mouseUp(link);
    jest.useRealTimers();
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(fireEvent.contextMenu(screen.getByText('See'))).toBe(false);
    expect(await screen.findByRole('menu')).toBeInTheDocument();
  });

  it('shows nothing for parts of a type it does not know, even one named like a property of every object', () => {
    const odd = {
      ...message,
      parts: ['constructor', 'toString', '__proto__', 'hasOwnProperty'].map((type) => ({
        type,
        text: type,
      })),
    } as unknown as ChatMessage;
    render(
      <TestMessage
        message={{ ...odd, parts: [...odd.parts, { type: 'text', text: 'Kept' }] }}
        timeZone="UTC"
      />
    );
    expect(screen.getByText('Kept')).toBeInTheDocument();
  });

  it('shows a message whose status or tool state from a server is named like a property of every object', () => {
    const odd = {
      ...message,
      status: 'constructor',
      parts: [
        { type: 'tool', name: 'search', state: 'toString' },
        { type: 'text', text: 'Kept' },
      ],
    } as unknown as ChatMessage;
    render(<TestMessage message={odd} own timeZone="UTC" />);
    expect(screen.getByText('Kept')).toBeInTheDocument();
    expect(screen.getByText('search')).toBeInTheDocument();
  });

  it('shows the input and output of a tool step that JSON cannot write, instead of breaking', () => {
    const cycle: Record<string, unknown> = { name: 'loop' };
    cycle.self = cycle;
    const tool = {
      ...message,
      parts: [
        { type: 'tool', name: 'count', state: 'done', input: { big: BigInt(1) }, output: cycle },
        { type: 'tool', name: 'call', state: 'done', input: () => 1 },
        { type: 'text', text: 'Kept' },
      ],
    } as unknown as ChatMessage;
    render(<TestMessage message={tool} timeZone="UTC" />);
    expect(screen.getByText('Kept')).toBeInTheDocument();
    expect(screen.getByText('count')).toBeInTheDocument();
    expect(screen.getByText('call')).toBeInTheDocument();
  });

  it('cannot save an edit of only invisible characters, such as zero-width spaces', async () => {
    const onEdit = jest.fn();
    render(<TestMessage message={message} own timeZone="UTC" onEdit={onEdit} />);
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const box = screen.getByRole('textbox', { name: 'Edit message' });
    await userEvent.clear(box);
    await userEvent.type(box, '\u200b\u200d{Enter}');
    expect(onEdit).not.toHaveBeenCalled();
  });
});

describe('Message reasoning break-it', () => {
  it('says how long the reasoning took in whole seconds, from a duration an app measured to the millisecond', () => {
    render(
      <TestMessage
        message={{
          ...message,
          role: 'assistant',
          parts: [{ type: 'reasoning', text: 'Hmm', state: 'done', duration: 3.4829999 }],
        }}
        timeZone="UTC"
      />
    );
    expect(screen.getByText('Thought for 3s')).toBeInTheDocument();
  });
});

describe('Message reactions break-it', () => {
  it('names the first people who reacted, the current user, and how many others, not thousands of names', () => {
    const users = Array.from({ length: 3000 }, (_, index) => ({
      id: `u${index}`,
      name: `Person ${index}`,
    }));
    render(
      <TestMessage
        message={{ ...message, reactions: [{ emoji: '🎉', users }] }}
        timeZone="UTC"
        currentUserId="u2500"
        onReact={jest.fn()}
      />
    );
    expect(
      screen.getByRole('button', {
        name: '🎉 3000: Person 0, Person 1, Person 2, Person 3, Person 4, Person 5, Person 6, Person 7, Person 8, You, and 2990 others',
      })
    ).toBeInTheDocument();
  });

  it('names everyone up to ten people, and one other past them', () => {
    const users = Array.from({ length: 11 }, (_, index) => ({
      id: `u${index}`,
      name: `P${index}`,
    }));
    const { rerender } = render(
      <TestMessage
        message={{ ...message, reactions: [{ emoji: '🎉', users: users.slice(0, 10) }] }}
        timeZone="UTC"
      />
    );
    expect(screen.getByRole('img', { name: /P9$/ })).toBeInTheDocument();
    rerender(
      <TestMessage message={{ ...message, reactions: [{ emoji: '🎉', users }] }} timeZone="UTC" />
    );
    expect(screen.getByRole('img', { name: /P8, and 2 others$/ })).toBeInTheDocument();
    rerender(
      <TestMessage
        message={{ ...message, reactions: [{ emoji: '🎉', users }] }}
        timeZone="UTC"
        currentUserId="u10"
      />
    );
    expect(screen.getByRole('img', { name: /P8, You, and 1 other$/ })).toBeInTheDocument();
  });
});

describe('Message streaming break-it', () => {
  it('keeps the loader and "Writing" while a streaming answer has only a text part with no text yet, as the AI SDK starts one', () => {
    render(
      <TestMessage
        message={{
          ...message,
          role: 'assistant',
          status: 'streaming',
          parts: [{ type: 'text', text: '' }],
        }}
        timeZone="UTC"
      />
    );
    expect(screen.getByText('Writing')).toHaveAttribute('role', 'status');
  });
});

describe('Message editor direction break-it', () => {
  it('edits text in the direction of its first letters, as Hebrew from right to left', async () => {
    render(
      <TestMessage
        message={{ ...message, parts: [{ type: 'text', text: 'שלום' }] }}
        own
        timeZone="UTC"
        onEdit={jest.fn()}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('textbox', { name: 'Edit message' })).toHaveAttribute('dir', 'auto');
  });
});

describe('Message reaction counts break-it', () => {
  it('writes the count of a reaction in the locale', () => {
    const users = Array.from({ length: 1234 }, (_, index) => ({
      id: `u${index}`,
      name: `P${index}`,
    }));
    const reacted = { ...message, reactions: [{ emoji: '🎉', users }] };
    const { unmount } = render(<TestMessage message={reacted} timeZone="UTC" locale="en-US" />);
    expect(screen.getByText('1,234')).toBeInTheDocument();
    unmount();
    render(<TestMessage message={reacted} timeZone="UTC" locale="de-DE" />);
    expect(screen.getByText('1.234')).toBeInTheDocument();
  });
});
