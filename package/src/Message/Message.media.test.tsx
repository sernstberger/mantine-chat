import { render, screen, tests } from '@mantine-tests/core';
import { fireEvent } from '@testing-library/react';
import React from 'react';
import type { ChatFilePart, ChatMessage } from '../types';
import { Message, MessageProps } from './Message';

const image: ChatFilePart = {
  type: 'file',
  name: 'chart.png',
  url: '/chart.png',
  mediaType: 'image/png',
};
const withParts = (...parts: ChatMessage['parts']): ChatMessage => ({
  id: '1',
  role: 'assistant',
  author: { id: 'maya', name: 'Maya Chen' },
  createdAt: '2026-11-13T09:41:00Z',
  parts,
});
const props: MessageProps = { message: withParts(image), timeZone: 'UTC' };

describe('Message media', () => {
  tests.axe([<Message {...props} />, <Message {...props} onMediaClick={() => {}} />]);

  it('shows an image as a link that opens it in a new tab, without onMediaClick', () => {
    render(<Message {...props} />);
    expect(screen.getByRole('link', { name: 'chart.png' })).toHaveAttribute('href', '/chart.png');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('shows an image as a labeled button that calls onMediaClick with the part and the message', () => {
    const onMediaClick = jest.fn();
    render(<Message {...props} onMediaClick={onMediaClick} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Open image chart.png' });
    expect(button).toHaveClass('mantine-Message-imageLink');
    expect(button.querySelector('img')).toHaveAttribute('src', '/chart.png');

    fireEvent.click(button);
    expect(onMediaClick).toHaveBeenCalledTimes(1);
    expect(onMediaClick).toHaveBeenCalledWith(image, props.message);
  });

  it('moves focus to the image that was pressed, so a viewer returns focus to it when it closes', () => {
    render(<Message {...props} onMediaClick={() => {}} />);
    const button = screen.getByRole('button');
    // Safari does not focus a button on click; fireEvent does not either
    fireEvent.click(button);
    expect(button).toHaveFocus();
  });

  it('takes the label of the image button from labels', () => {
    render(
      <Message
        {...props}
        onMediaClick={() => {}}
        labels={{ openImage: (name) => `Bild ${name} öffnen` }}
      />
    );
    expect(screen.getByRole('button', { name: 'Bild chart.png öffnen' })).toBeInTheDocument();
  });

  it('keeps other files as links with onMediaClick', () => {
    const file = { type: 'file', name: 'plan.pdf', url: '/plan.pdf' } as const;
    render(<Message {...props} message={withParts(file)} onMediaClick={() => {}} />);
    expect(screen.getByRole('link', { name: 'plan.pdf' })).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
