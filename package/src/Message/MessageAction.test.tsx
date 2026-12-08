import { render, screen, userEvent } from '@mantine-tests/core';
import React from 'react';
import { itIsMessagePart } from '../../../test-utils/it-is-message-part';
import { testProps } from '../../../test-utils/message';
import { Message } from './Message';
import { TestMessage } from '../../../test-utils/test-message';

const inBar = (part: React.ReactNode) => <Message.Actions>{part}</Message.Actions>;

describe('mantine-chat/MessageAction', () => {
  itIsMessagePart({
    component: Message.Action,
    name: 'MessageAction',
    selector: 'action',
    refType: HTMLButtonElement,
    messageProps: testProps,
    props: { label: 'Pin' },
    wrap: inBar,
  });

  it('is an icon button named by its label in the bar', async () => {
    const onClick = jest.fn();
    render(
      <TestMessage {...testProps}>
        <Message.Actions>
          <Message.Action label="Pin" onClick={onClick}>
            <span data-testid="icon" />
          </Message.Action>
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Pin' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('is an item of a menu with the actionItem selector, which its classNames and styles reach', async () => {
    render(
      <TestMessage {...testProps} classNames={{ actionItem: 'from-message' }}>
        <Message.Actions>
          <Message.MoreAction>
            <Message.Action
              label="Pin"
              className="own-class"
              classNames={{ action: 'bar-and-menu', actionItem: 'menu-only' }}
              styles={{ action: { opacity: 0.5 }, actionItem: { order: 2 } }}
            />
            <Message.Action label="Plain" />
          </Message.MoreAction>
        </Message.Actions>
      </TestMessage>
    );
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    const item = await screen.findByRole('menuitem', { name: 'Pin' });
    expect(item).toHaveClass(
      'mantine-Message-actionItem',
      'from-message',
      'own-class',
      'bar-and-menu',
      'menu-only'
    );
    expect(item).not.toHaveClass('mantine-Message-action');
    expect(item).toHaveStyle({ opacity: '0.5', order: '2' });
    expect(screen.getByRole('menuitem', { name: 'Plain' })).toHaveClass(
      'mantine-Message-actionItem'
    );
  });
});
