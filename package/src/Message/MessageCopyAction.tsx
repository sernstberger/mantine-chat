import { factory, useProps } from '@mantine/core';
import React from 'react';
import { classes } from './Message.classes';
import { useMessageContext } from './Message.context';
import { MessageAction } from './MessageAction';
import { useClipboard } from '@mantine/hooks';
import { CheckIcon, CopyIcon } from './Message.icons';
import { after, hasCopy, type MessageBuiltInActionFactory } from './built-in-action';

/** Copies the text parts, unless `withCopyButton` is off; a check mark for a moment */
export const MessageCopyAction = factory<MessageBuiltInActionFactory>((_props) => {
  const { onClick, ...others } = useProps('MessageCopyAction', null, _props);
  const ctx = useMessageContext();
  const { copied, copy } = useClipboard({ timeout: 1000 });

  return hasCopy(ctx) ? (
    <MessageAction
      label={copied ? ctx.labels.copied : ctx.labels.copy}
      mod={{ copied }}
      {...others}
      onClick={after(onClick, () => {
        copy(ctx.text);
        ctx.announce(ctx.labels.copied);
      })}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </MessageAction>
  ) : null;
});

MessageCopyAction.displayName = 'mantine-chat/MessageCopyAction';
MessageCopyAction.classes = classes;
