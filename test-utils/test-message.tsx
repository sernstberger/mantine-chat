import { MantineThemeProvider } from '@mantine/core';
import React from 'react';
import {
  Message,
  type MessageActionsProps,
  type MessageProps,
} from '../package/src/Message/Message';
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

    /** Theme defaults of `MessageActions`, as an app sets them */
    actions?: Partial<MessageActionsProps>;

    /** Theme defaults of other parts by name, for example `{ MessageStatus: { withIcons: true } }` */
    parts?: Record<string, Record<string, unknown>>;
  };

/** A `Message` with a store of `useMessageList` that holds the message, and the options among the props */
export function TestMessage(props: TestMessageProps) {
  const options: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(props)) {
    ((OPTIONS as readonly string[]).includes(key) ? options : rest)[key] = value;
  }

  const store = useMessageList({ ...options, messages: props.messages ?? [props.message] });
  const { messages: _, actions, parts, ...messageProps } = rest as unknown as TestMessageProps;
  const message = <Message {...messageProps} store={store} />;
  const defaults = { ...parts, ...(actions && { MessageActions: actions }) };
  const components = Object.fromEntries(
    Object.entries(defaults).map(([name, defaultProps]) => [name, { defaultProps }])
  );

  return actions || parts ? (
    <MantineThemeProvider theme={{ components }} inherit>
      {message}
    </MantineThemeProvider>
  ) : (
    message
  );
}
