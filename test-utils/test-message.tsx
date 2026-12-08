import React from 'react';
import { Message, type MessageProps } from '../package/src/Message/Message';
import {
  useMessageList,
  type UseMessageListOptions,
} from '../package/src/MessageList/use-message-list';

const OPTIONS = [
  'currentUserId',
  'isMentioned',
  'onReply',
  'onReact',
  'quickReactions',
  'emojiData',
  'onEdit',
  'canEdit',
  'onDelete',
  'canDelete',
  'deleteScopes',
  'withDeleteConfirm',
  'onRetry',
  'onRegenerate',
  'canRegenerate',
  'onThreadOpen',
  'onQuoteClick',
  'onMediaClick',
  'canOpenMedia',
  'renderMenu',
  'withCopyButton',
  'withSelection',
  'selectedIds',
  'defaultSelectedIds',
  'onSelectionChange',
] as const;

export type TestMessageProps = MessageProps &
  Omit<UseMessageListOptions, 'messages'> & {
    /** The messages of the store; the message alone by default */
    messages?: UseMessageListOptions['messages'];
  };

/** A `Message` with a store of `useMessageList` that holds the message, and the options among the props */
export function TestMessage(props: TestMessageProps) {
  const options: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(props)) {
    ((OPTIONS as readonly string[]).includes(key) ? options : rest)[key] = value;
  }

  const store = useMessageList({ ...options, messages: props.messages ?? [props.message] });
  const { messages: _, ...messageProps } = rest as unknown as TestMessageProps;
  return <Message {...messageProps} store={store} />;
}
