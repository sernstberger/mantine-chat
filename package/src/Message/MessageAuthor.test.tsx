import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

describe('mantine-chat/MessageAuthor', () => {
  itIsMessagePart({
    component: Message.Author,
    name: 'MessageAuthor',
    selector: 'author',
    refType: HTMLDivElement,
    messageProps: testProps,
  });

  it('shows the name of the author, or its children, and a section after it', () => {
    const { container } = render(
      <Message {...testProps}>
        <Message.Author rightSection={<span>Admin</span>} />
        <Message.Author>Someone</Message.Author>
      </Message>
    );
    const [named, custom] = container.querySelectorAll('.mantine-Message-author');
    expect(named).toHaveTextContent('Maya ChenAdmin');
    expect(named).toHaveAttribute('data-with-right-section', 'true');
    expect(custom).toHaveTextContent(/^Someone$/);
  });
});
