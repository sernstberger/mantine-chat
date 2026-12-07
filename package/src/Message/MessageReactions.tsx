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
import React, { use } from 'react';
import type { ChatReaction } from '../types';
import { classes } from './Message.classes';
import { getReactionPeople } from './Message.words';
import { MessageBodyContext, useMessageContext } from './Message.context';
import { ReactionPickerBase } from './MessageReactionPicker';

export interface MessageReactionsProps
  extends BoxProps, CompoundStylesApiProps<MessageReactionsFactory>, ElementProps<'div'> {}

export type MessageReactionsFactory = Factory<{
  props: MessageReactionsProps;
  ref: HTMLDivElement;
  stylesNames: 'reactions';
  compound: true;
}>;

function Reaction({ emoji, users }: ChatReaction) {
  const ctx = useMessageContext();
  const { getStyles, unstyled, labels, currentUserId, onReact } = ctx;
  const mine = users.some((user) => user.id === currentUserId);
  const people = getReactionPeople({ emoji, users }, ctx);
  const shared = {
    'aria-label': labels.reaction(emoji, users.length, people),
    mod: { active: mine, count: users.length },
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
          onClick={() => ctx.react(emoji)}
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

/** Reactions to the message as emoji with counts; with `onReact` each one is a button that toggles the reaction of the current user, and `withAddReactionButton` ends them with a button that adds one. Under the body by default; in `Message.Body` they sit on the corner of the bubble */
export const MessageReactions = factory<MessageReactionsFactory>((_props) => {
  const { classNames, className, style, styles, vars, mod, ...others } = useProps(
    'MessageReactions',
    null,
    _props
  );
  const ctx = useMessageContext();
  const inBody = use(MessageBodyContext);
  const reactions = (ctx.message.reactions ?? []).filter(({ users }) => users.length > 0);

  if (reactions.length === 0 || ctx.message.deleted) {
    return null;
  }

  return (
    <Box
      id={ctx.ids.reactions}
      mod={[{ 'in-body': inBody }, mod]}
      {...ctx.getStyles('reactions', { className, style, classNames, styles })}
      {...others}
    >
      {reactions.map((reaction) => (
        <Reaction key={reaction.emoji} {...reaction} />
      ))}
      {ctx.withAddReactionButton && ctx.onReact && <ReactionPickerBase stylesName="reactionAdd" />}
    </Box>
  );
});

MessageReactions.displayName = 'mantine-chat/MessageReactions';
MessageReactions.classes = classes;
