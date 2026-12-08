import { render, screen } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const reacted = {
  ...testMessage,
  reactions: [{ emoji: '👍', users: [{ id: 'me', name: 'Steve' }] }],
};

describe('mantine-chat/MessageReactions', () => {
  itIsMessagePart({
    component: Message.Reactions,
    name: 'MessageReactions',
    selector: 'reactions',
    refType: HTMLDivElement,
    messageProps: { ...testProps, message: reacted },
  });

  it('passes its classNames and styles to each reaction, its count and the button that adds one', () => {
    const { container } = render(
      <TestMessage {...testProps} message={reacted} onReact={() => {}}>
        <Message.Reactions
          withAddButton
          classNames={{ reaction: 'own-chip', reactionCount: 'own-count', reactionAdd: 'own-add' }}
          styles={{ reaction: { opacity: 0.5 }, reactionAdd: { order: 2 } }}
        />
      </TestMessage>
    );
    const chip = container.querySelector('.mantine-Message-reaction');
    expect(chip).toHaveClass('own-chip');
    expect(chip).toHaveStyle({ opacity: '0.5' });
    expect(container.querySelector('.mantine-Message-reactionCount')).toHaveClass('own-count');
    expect(screen.getByRole('button', { name: 'Add reaction' })).toHaveClass(
      'mantine-Message-reactionAdd',
      'own-add'
    );
    expect(screen.getByRole('button', { name: 'Add reaction' })).toHaveStyle({ order: '2' });
  });

  it('renders nothing for a message without reactions', () => {
    const { container } = render(
      <TestMessage {...testProps}>
        <Message.Reactions />
      </TestMessage>
    );
    expect(container.querySelector('.mantine-Message-reactions')).not.toBeInTheDocument();
  });
});
