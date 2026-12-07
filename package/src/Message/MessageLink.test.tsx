import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

describe('mantine-chat/MessageLink', () => {
  itIsMessagePart({
    component: Message.Link,
    name: 'MessageLink',
    selector: 'link',
    refType: HTMLAnchorElement,
    messageProps: testProps,
    props: { href: 'https://mantine.dev', children: 'Mantine' },
  });

  it('opens in a new tab, and passes the other props of a link on', () => {
    render(
      <Message {...testProps}>
        <Message.Link href="https://mantine.dev" title="Docs" download hrefLang="en">
          Mantine
        </Message.Link>
      </Message>
    );
    const link = screen.getByRole('link', { name: 'Mantine' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('title', 'Docs');
    expect(link).toHaveAttribute('download');
    expect(link).toHaveAttribute('hreflang', 'en');
  });

  it('keeps the syntax node that react-markdown passes off the element', () => {
    const fromMarkdown = { node: { type: 'element' } } as object;
    render(
      <Message {...testProps}>
        <Message.Link href="/" {...fromMarkdown}>
          Home
        </Message.Link>
      </Message>
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('node');
  });
});
