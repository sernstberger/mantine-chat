import { Message, type MessageProps } from 'mantine-chat';
import React from 'react';

export interface MaterialBubbleProps extends MessageProps {
  /** A conversation of three or more: other people's runs get a name above and an avatar below */
  group: boolean;

  /** Messages are being picked: a press picks one more, so nothing inside a message is a button */
  selecting: boolean;
}

/** One bubble: its reactions sit on its lower edge, and the only action beside it is React */
export function MaterialBubble({
  group,
  selecting,
  onReact,
  onQuoteClick,
  ...others
}: MaterialBubbleProps) {
  const { own, continued, lastInGroup } = others;
  const named = group && !own;

  return (
    <Message
      avatarPosition={group ? 'bottom' : undefined}
      // While messages are picked a press picks one more, and shows no time
      timeDisplay={selecting ? 'never' : undefined}
      onReact={selecting ? undefined : onReact}
      onQuoteClick={selecting ? undefined : onQuoteClick}
      {...others}
    >
      {named && !continued && <Message.Author />}
      <Message.Quote />
      {named && lastInGroup && <Message.Avatar />}
      <Message.Body />
      <Message.Reactions />
      {!selecting && (
        <Message.Actions>
          <Message.ReactAction />
        </Message.Actions>
      )}
      <Message.Meta />
    </Message>
  );
}
