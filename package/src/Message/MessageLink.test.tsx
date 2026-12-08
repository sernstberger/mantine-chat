import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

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
      <TestMessage {...testProps}>
        <Message.Link href="https://mantine.dev" title="Docs" download hrefLang="en">
          Mantine
        </Message.Link>
      </TestMessage>
    );
    const link = screen.getByRole('link', { name: 'Mantine' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link).toHaveAttribute('title', 'Docs');
    expect(link).toHaveAttribute('download');
    expect(link).toHaveAttribute('hreflang', 'en');
  });

  // oxlint-disable-next-line no-script-url -- the test checks that a script url is dropped
  it.each(['javascript:alert(1)', ' JaVa\tscript:alert(1)', 'data:text/html,hi', 'vbscript:x'])(
    'leaves out an href that is not safe to follow: %s',
    (href) => {
      render(
        <TestMessage {...testProps}>
          <Message.Link href={href}>Unsafe</Message.Link>
        </TestMessage>
      );
      expect(screen.getByText('Unsafe').closest('a')).not.toHaveAttribute('href');
    }
  );

  it.each([
    'https://mantine.dev',
    'http://a.b',
    'mailto:a@b.c',
    'TEL:+15555550100',
    '/docs',
    '#top',
    '?q=1',
  ])('keeps a web, mail, phone or relative address: %s', (href) => {
    render(
      <TestMessage {...testProps}>
        <Message.Link href={href}>Safe</Message.Link>
      </TestMessage>
    );
    expect(screen.getByRole('link', { name: 'Safe' })).toHaveAttribute('href', href);
  });

  it('keeps the syntax node that react-markdown passes off the element', () => {
    const fromMarkdown = { node: { type: 'element' } } as object;
    render(
      <TestMessage {...testProps}>
        <Message.Link href="/" {...fromMarkdown}>
          Home
        </Message.Link>
      </TestMessage>
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('node');
  });
});
