import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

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
      <Message {...testProps} message={edited} labels={{ edited: '(edited)' }}>
        <Message.Edited />
      </Message>
    );
    expect(screen.getByText('(edited)')).toBeInTheDocument();
    expect(screen.getByRole('article')).toHaveAccessibleName('(edited)');
  });

  it('renders nothing for a message that was not edited', () => {
    const { container } = render(
      <Message {...testProps}>
        <Message.Edited />
      </Message>
    );
    expect(container.querySelector('.mantine-Message-edited')).not.toBeInTheDocument();
  });
});
