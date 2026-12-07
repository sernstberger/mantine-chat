import React from 'react';
import { useMessageContext } from './Message.context';
import { MessageActions } from './MessageActions';
import { MessageAuthor } from './MessageAuthor';
import { MessageAvatar } from './MessageAvatar';
import { MessageBody } from './MessageBody';
import { MessageMeta } from './MessageMeta';
import { MessageQuote } from './MessageQuote';
import { MessageReactions } from './MessageReactions';
import { MessageThread } from './MessageThread';

/** What `Message` renders without children: every part in its usual place, and only the body and the time of a system message */
export function MessageDefaultParts() {
  const ctx = useMessageContext();

  if (ctx.message.role === 'system') {
    return (
      <>
        <MessageBody />
        <MessageMeta />
      </>
    );
  }

  const avatar = ctx.withAvatar && <MessageAvatar />;
  const beside = ctx.avatarPosition === 'bottom';

  return (
    <>
      {!beside && avatar}
      {ctx.withAuthor && <MessageAuthor />}
      <MessageQuote />
      {beside && avatar}
      <MessageBody />
      <MessageActions />
      <MessageReactions />
      <MessageThread />
      <MessageMeta />
    </>
  );
}
