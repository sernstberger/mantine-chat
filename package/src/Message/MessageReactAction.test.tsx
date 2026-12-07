import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testMessage, testProps } from '../../../test-utils/message';
import { Message } from './Message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;

describe('mantine-chat/MessageReactAction', () => {
  itIsMessagePart({
    component: Message.ReactAction,
    name: 'MessageReactAction',
    selector: 'react',
    refType: HTMLButtonElement,
    messageProps: { ...testProps, onReact: () => {} },
    wrap: inBar,
  });

  it('calls its own onClick, then opens the quick reactions, with its own label and emoji', async () => {
    const onClick = jest.fn();
    const onReact = jest.fn();
    render(
      <Message {...testProps} onReact={onReact}>
        {inBar(<Message.ReactAction label="React" quickReactions={['🎉']} onClick={onClick} />)}
      </Message>
    );
    await userEvent.click(screen.getByRole('button', { name: 'React' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    await userEvent.click(await screen.findByRole('button', { name: '🎉' }));
    expect(onReact).toHaveBeenCalledWith(testMessage, '🎉');
  });

  it('is the quick reactions in a menu, with its className and Styles API, and nothing without onReact', async () => {
    const { rerender } = render(
      <Message {...testProps} onReact={() => {}}>
        <Message.Actions>
          <Message.MoreAction>
            <Message.ReactAction
              className="own-class"
              classNames={{ quickReaction: 'from-part' }}
              quickReactions={['🎉']}
            />
          </Message.MoreAction>
        </Message.Actions>
      </Message>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    expect(await screen.findByRole('group', { name: 'Add reaction' })).toHaveClass('own-class');
    expect(screen.getByRole('menuitem', { name: '🎉' })).toHaveClass('from-part');

    rerender(<Message {...testProps}>{inBar(<Message.ReactAction />)}</Message>);
    expect(screen.queryByRole('button', { name: 'Add reaction' })).not.toBeInTheDocument();
  });
});
