import React from 'react';
import { MessageList, type MessageListProps } from '../package/src/MessageList/MessageList';
import {
  type MessageListStore,
  useMessageList,
  type UseMessageListOptions,
} from '../package/src/MessageList/use-message-list';
import type { ChatMessage } from '../package/src/types';

const OPTIONS = [
  'messages',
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
  'onLoadOlder',
  'hasOlder',
  'loadingOlder',
] as const;

export type TestListProps<T extends ChatMessage = ChatMessage> = Omit<
  MessageListProps<T>,
  'store' | 'messages'
> &
  UseMessageListOptions<T> & {
    /** Gets the store on each render */
    storeRef?: React.RefObject<MessageListStore<T> | null>;
  };

/** A `MessageList` with a store of `useMessageList`: the options of the hook among the props */
export function TestList<T extends ChatMessage = ChatMessage>(props: TestListProps<T>) {
  const options: Record<string, unknown> = {};
  const view: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(props)) {
    ((OPTIONS as readonly string[]).includes(key) ? options : view)[key] = value;
  }

  const store = useMessageList(options as unknown as UseMessageListOptions<T>);
  const { storeRef, ...rest } = view as { storeRef?: TestListProps<T>['storeRef'] };

  if (storeRef) {
    storeRef.current = store;
  }

  return <MessageList<T> {...(rest as MessageListProps<T>)} store={store} />;
}
