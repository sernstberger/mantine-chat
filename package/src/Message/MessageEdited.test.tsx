import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const edited = { ...testMessage, edited: true };

describe('mantine-chat/MessageEdited', () => {
  itIsMessagePart({
    component: Message.Edited,
    name: 'MessageEdited',
    selector: 'edited',
    refType: HTMLSpanElement,
    messageProps: { ...testProps, message: edited },
  });

  it('says that the message was edited, with the label of the message', () => {
    render(
      <TestMessage {...testProps} message={edited} labels={{ edited: '(edited)' }}>
        <Message.Edited />
      </TestMessage>
    );
    expect(screen.getByText('(edited)')).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName('Maya Chen (edited)');
  });

  it('renders nothing for a message that was not edited', () => {
    const { container } = render(
      <TestMessage {...testProps}>
        <Message.Edited />
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-edited')).not.toBeInTheDocument();
  });
});
