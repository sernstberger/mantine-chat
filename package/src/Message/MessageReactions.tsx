import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  Tooltip,
  UnstyledButton,
  useProps,
} from '@mantine/core';
import React from 'react';
import type { ChatReaction } from '../types';
import classes from './Message.module.css';
import { useMessageContext } from './Message.context';
import { MessageReactButton } from './MessageReactButton';

export interface MessageReactionsProps
  extends BoxProps, CompoundStylesApiProps<MessageReactionsFactory>, ElementProps<'div'> {}

export type MessageReactionsFactory = Factory<{
  props: MessageReactionsProps;
  ref: HTMLDivElement;
  stylesNames: 'reactions';
  compound: true;
}>;

function Reaction({ emoji, users }: ChatReaction) {
  const { getStyles, unstyled, labels, locale, message, currentUserId, onReact } =
    useMessageContext();
  const mine = users.some((user) => user.id === currentUserId);
  const people = new Intl.ListFormat(locale, { type: 'conjunction' }).format(
    users.map((user) => (user.id === currentUserId ? labels.you : user.name))
  );
  const shared = {
    'aria-label': labels.reaction(emoji, users.length, people),
    mod: { active: mine },
    ...getStyles('reaction'),
  };
  const content = (
    <>
      <span>{emoji}</span>
      <span {...getStyles('reactionCount')}>{users.length}</span>
    </>
  );

  return (
    <Tooltip label={people} events={{ hover: true, focus: true, touch: true }} unstyled={unstyled}>
      {onReact ? (
        <UnstyledButton
          aria-pressed={mine}
          unstyled={unstyled}
          onClick={() => onReact(message, emoji)}
          {...shared}
        >
          {content}
        </UnstyledButton>
      ) : (
        <Box role="img" {...shared}>
          {content}
        </Box>
      )}
    </Tooltip>
  );
}

/** Reactions to the message as emoji with counts, and the button that adds one when `onReact` is set */
export const MessageReactions = factory<MessageReactionsFactory>((_props) => {
  const { classNames, className, style, styles, vars, ...others } = useProps(
    'MessageReactions',
    null,
    _props
  );
  const ctx = useMessageContext();
  const reactions = (ctx.message.reactions ?? []).filter(({ users }) => users.length > 0);

  if (reactions.length === 0 && !ctx.onReact) {
    return null;
  }

  return (
    <Box
      mod={{ empty: reactions.length === 0 }}
      {...ctx.getStyles('reactions', { className, style, classNames, styles })}
      {...others}
    >
      {reactions.map((reaction) => (
        <Reaction key={reaction.emoji} {...reaction} />
      ))}
      {ctx.onReact && <MessageReactButton />}
    </Box>
  );
});

MessageReactions.displayName = 'MessageReactions';
MessageReactions.classes = classes;
