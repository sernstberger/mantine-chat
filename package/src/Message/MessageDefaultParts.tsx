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
import { MessageTime } from './MessageTime';

/** What `Message` renders without children: every part where the position props put it, and only the body and the time of a system message */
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
  const quoteOnTop = ctx.quotePosition === 'top';

  return (
    <>
      {quoteOnTop && <MessageQuote />}
      {!beside && avatar}
      {ctx.withAuthor && <MessageAuthor />}
      {ctx.timePosition === 'top' && <MessageTime />}
      {!quoteOnTop && <MessageQuote />}
      {beside && avatar}
      <MessageBody />
      <MessageActions />
      {ctx.reactionsPosition !== 'corner' && <MessageReactions />}
      <MessageThread />
      {ctx.timePosition !== 'inline' && <MessageMeta />}
    </>
  );
}
