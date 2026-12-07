import { factory, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { ReplyIcon } from './Message.icons';
import { after, type MessageBuiltInActionFactory } from './built-in-action';

/** Reply, with `onReply` */
export const MessageReplyAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ...others } = useProps('MessageReplyAction', null, _props);
  const ctx = useMessageContext();

  return ctx.onReply ? (
    <MessageAction
      label={ctx.labels.reply}
      {...others}
      onClick={after(onClick, () => ctx.onReply!(ctx.message))}
    >
      <ReplyIcon />
    </MessageAction>
  ) : null;
});

MessageReplyAction.displayName = 'mantine-chat/MessageReplyAction';
MessageReplyAction.classes = classes;
