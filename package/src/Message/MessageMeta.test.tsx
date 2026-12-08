import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const classNamesOf = (element: Element) =>
  [...element.children].map((child) => /mantine-Message-(\w+)/.exec(child.className)![1]);

describe('mantine-chat/MessageMeta', () => {
  itIsMessagePart({
    component: Message.Meta,
    name: 'MessageMeta',
    selector: 'meta',
    refType: HTMLDivElement,
    messageProps: testProps,
  });

  it('holds the time, the edited note and the status, or its children', () => {
    const message = { ...testMessage, edited: true, status: 'read' as const };
    const { container, rerender } = render(
      <TestMessage {...testProps} message={message}>
        <Message.Meta />
      </TestMessage>
    );
    const meta = () => container.querySelector('.mantine-Message-meta')!;
    expect(classNamesOf(meta())).toEqual(['time', 'edited', 'status']);

    rerender(
      <TestMessage {...testProps} message={message}>
        <Message.Meta>
          <Message.Status />
        </Message.Meta>
      </TestMessage>
    );
    expect(classNamesOf(meta())).toEqual(['status']);
    expect(screen.getByText('Read')).toBeInTheDocument();
  });
});
