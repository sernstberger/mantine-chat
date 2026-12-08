import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

describe('mantine-chat/MessageReactionPicker', () => {
  itIsMessagePart({
    component: Message.ReactionPicker,
    name: 'MessageReactionPicker',
    selector: 'react',
    refType: HTMLButtonElement,
    messageProps: { ...testProps, onReact: () => {} },
    needsMessage: false,
  });

  it('calls its own onClick, then opens the quick reactions; each emoji shows once', async () => {
    const onClick = jest.fn();
    const onReact = jest.fn();
    render(
      <Message.ReactionPicker
        onReact={onReact}
        onClick={onClick}
        quickReactions={['👍', '👍', '🎉']}
        classNames={{ quickReactions: 'own-row', quickReaction: 'own-emoji' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Add reaction' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    const emoji = await screen.findAllByRole('button', { name: /^(👍|🎉)$/ });
    expect(emoji.map((button) => button.textContent)).toEqual(['👍', '🎉']);
    expect(emoji[0]).toHaveClass('own-emoji');
    expect(emoji[0].parentElement).toHaveClass('mantine-Message-quickReactions', 'own-row');

    await userEvent.click(emoji[1]);
    expect(onReact).toHaveBeenCalledWith('🎉');
  });

  it('shows each emoji once in a menu as well', async () => {
    render(
      <TestMessage
        {...testProps}
        onReact={() => {}}
        quickReactions={['👍', '👍']}
        actions={{ display: 'menu' }}
      />
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(await screen.findAllByRole('menuitem', { name: '👍' })).toHaveLength(1);
  });
});
