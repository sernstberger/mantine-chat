import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

const replyTo = {
  id: '0',
  author: { id: 'me', name: 'Steve' },
  text: 'Are we on?',
  image: 'a.png',
};
const reply = { ...testMessage, replyTo };

describe('mantine-chat/MessageQuote', () => {
  itIsMessagePart({
    component: Message.Quote,
    name: 'MessageQuote',
    selector: 'quote',
    refType: HTMLDivElement,
    messageProps: { ...testProps, message: reply },
  });

  it('passes its classNames and styles to the author, the text and the picture', () => {
    const { container } = render(
      <Message {...testProps} message={reply}>
        <Message.Quote
          classNames={{ quoteAuthor: 'own-author', quoteText: 'own-text', quoteImage: 'own-image' }}
          styles={{ quoteText: { opacity: 0.5 } }}
        />
      </Message>
    );
    expect(screen.getByText('Steve')).toHaveClass('mantine-Message-quoteAuthor', 'own-author');
    expect(screen.getByText('Are we on?')).toHaveClass('own-text');
    expect(screen.getByText('Are we on?')).toHaveStyle({ opacity: '0.5' });
    expect(container.querySelector('img')).toHaveClass('own-image');
  });

  it('renders nothing for a message that answers no other', () => {
    const { container } = render(
      <Message {...testProps}>
        <Message.Quote />
      </Message>
    );
    expect(container.querySelector('.mantine-Message-quote')).not.toBeInTheDocument();
  });
});
