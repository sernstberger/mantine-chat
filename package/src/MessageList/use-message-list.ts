import type { EmojiPickerData } from '@mantine/emoji';
import { useCallbackRef, useUncontrolled } from '@mantine/hooks';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChatFilePart, ChatMessage } from '../types';
import { isViewableFile } from '../utils/media';
import { canRegenerate } from '../utils/message';

/** Who a message is deleted for */
export type MessageDeleteScope = 'me' | 'everyone';

export const DEFAULT_QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export interface UseMessageListOptions<T extends ChatMessage = ChatMessage> {
  /** Messages, oldest first */
  messages: T[];

  /** `id` of the current user: their messages are own, their reactions read as "You", and the list always scrolls to the ones they send. Without it, messages with `role: 'user'` are own */
  currentUserId?: string;

  /** Whether a message mentions the current user, by your own rule: such a message has `data-mentioned`, a tint with an edge, and screen readers hear "Mentions you". Keep it stable */
  isMentioned?: (message: T, currentUserId: string | undefined) => boolean;

  /** Called with the message when the user presses Reply; set `replyTo` of `Composer` here */
  onReply?: (message: T) => void;

  /** Called with the message and an emoji when the user presses a reaction or picks one; your app adds the user to the reaction or removes them. Adds the button that opens the quick reactions */
  onReact?: (message: T, emoji: string) => void;

  /** Emoji shown when the react button is pressed; used with `onReact` @default ['👍', '❤️', '😂', '😮', '😢', '🙏'] */
  quickReactions?: string[];

  /** Data for the emoji picker of `@mantine/emoji` behind "More emoji": `emojiMartAdapter(data)` or `emojibaseAdapter(data)`. Used with `onReact` */
  emojiData?: EmojiPickerData;

  /** Called with the message and its new text when the user saves an edit; adds Edit to the menu of the messages `canEdit` allows */
  onEdit?: (message: T, text: string) => void;

  /** Whether Edit shows for a message, for example only for 15 minutes; used with `onEdit`. Keep it stable @default own messages */
  canEdit?: (message: T) => boolean;

  /** Called with the message and the scope when the user deletes it; adds Delete to the menu of the messages `canDelete` allows */
  onDelete?: (message: T, scope: MessageDeleteScope) => void;

  /** Whether Delete shows for a message, for example for an admin; used with `onDelete`. Keep it stable @default own messages */
  canDelete?: (message: T) => boolean;

  /** Who a message can be deleted for: the dialog has a button for each, and without the dialog the first one is used. Keep it stable @default ['everyone'] */
  deleteScopes?: (message: T) => MessageDeleteScope[];

  /** Asks in a dialog before `onDelete` is called; Shift held while Delete is pressed skips it. `false` calls `onDelete` at once, for example to show an undo toast of your own @default true */
  withDeleteConfirm?: boolean;

  /** Called with the message when the user presses Retry, after a send that failed and in the alert under an answer that failed */
  onRetry?: (message: T) => void;

  /** Called with an assistant answer when the user presses Regenerate in its action bar */
  onRegenerate?: (message: T) => void;

  /** Whether Regenerate shows on an answer, for example `(message) => message.id === messages.at(-1)?.id` for the newest only; used with `onRegenerate`. Keep it stable @default every answer that is done */
  canRegenerate?: (message: T) => boolean;

  /** Called with the message when its thread summary is pressed: the summary becomes a button */
  onThreadOpen?: (message: T) => void;

  /** Called with the message and the `id` of the message it quotes when the quote is pressed. By default the list scrolls to the quoted message */
  onQuoteClick?: (message: T, replyToId: string) => void;

  /** Called with the message and a file part when a file that `canOpenMedia` allows is opened, for example to show it in `Lightbox` of `@mantine/lightbox`. Without it an image and a file are links that open in a new tab */
  onMediaClick?: (message: T, part: ChatFilePart) => void;

  /** Whether `onMediaClick` can show a file; a file it cannot show stays a link. Keep it stable @default images, videos and PDF files */
  canOpenMedia?: (part: ChatFilePart) => boolean;

  /** Content of the "More actions" menu of a message, for example `Message.Action` and the built-in actions; messages it returns nothing for have no menu. Keep it stable @default Edit and Delete where they apply */
  renderMenu?: (payload: { message: T }) => React.ReactNode;

  /** Shows Copy in the action bar of a message with text @default true */
  withCopyButton?: boolean;

  /** A selection mode: a long press or the context menu picks a message, then a press picks or drops one, Space picks the message that has focus and Escape ends it */
  withSelection?: boolean;

  /** Controlled `id`s of the picked messages */
  selectedIds?: string[];

  /** Uncontrolled `id`s of the picked messages at first */
  defaultSelectedIds?: string[];

  /** Called with the next `selectedIds`, also without the picked messages that leave `messages` */
  onSelectionChange?: (selectedIds: string[]) => void;

  /** Called when the top of the list is in view while `hasOlder` and not `loadingOlder`: as the reader scrolls near the top, and without a scroll while the messages do not fill the view */
  onLoadOlder?: () => void;

  /** More messages exist before the first one */
  hasOlder?: boolean;

  /** Older messages are loading; shows a loader at the top */
  loadingOlder?: boolean;
}

/** What the messages of a store read: the options they use, with handlers that stay the same function */
export interface MessageListBehavior {
  currentUserId?: string;
  isMentioned?: (message: ChatMessage, currentUserId: string | undefined) => boolean;
  onReply?: (message: ChatMessage) => void;
  onReact?: (message: ChatMessage, emoji: string) => void;
  quickReactions: string[];
  emojiData?: EmojiPickerData;
  onEdit?: (message: ChatMessage, text: string) => void;
  canEdit?: (message: ChatMessage) => boolean;
  onDelete?: (message: ChatMessage, scope: MessageDeleteScope) => void;
  canDelete?: (message: ChatMessage) => boolean;
  deleteScopes?: (message: ChatMessage) => MessageDeleteScope[];
  withDeleteConfirm: boolean;
  onRetry?: (message: ChatMessage) => void;
  onRegenerate?: (message: ChatMessage) => void;
  canRegenerate: (message: ChatMessage) => boolean;
  onThreadOpen?: (message: ChatMessage) => void;

  /** `onQuoteClick`, or a scroll to the quoted message; `undefined` when neither can act on the `id` */
  getQuoteClick: (replyToId: string) => ((message: ChatMessage) => void) | undefined;
  onMediaClick?: (message: ChatMessage, part: ChatFilePart) => void;
  canOpenMedia: (part: ChatFilePart) => boolean;
  renderMenu?: (payload: { message: ChatMessage }) => React.ReactNode;
  withCopyButton: boolean;

  /** A long press picks the message, with `withSelection` */
  onLongPress?: (message: ChatMessage) => void;
}

/** What a mounted `MessageList` gives its store */
export interface MessageListHandle {
  scrollToMessage: (id: string) => void;
  scrollToBottom: () => void;
  announce: (text: string) => void;
}

export interface MessageListStore<T extends ChatMessage = ChatMessage> {
  /** `messages` of the options */
  messages: T[];

  /** `currentUserId` of the options */
  currentUserId?: string;

  /** `id`s of the picked messages that are in `messages` */
  selectedIds: string[];
  setSelectedIds: (selectedIds: string[]) => void;

  /** Scrolls to the message with the `id`, flashes it and moves focus to it; `false` when it is not in `messages` */
  scrollToMessage: (id: string) => boolean;

  /** Scrolls to the newest message and follows new ones again */
  scrollToBottom: () => void;

  /** Says a text to screen readers in the polite live region of the list, for example "Message unsent" */
  announce: (text: string) => void;

  /** The reader is at the newest message, and the list follows new ones */
  following: boolean;

  /** Internal: the options of the hook, for `MessageList` */
  options: UseMessageListOptions<T>;

  /** Internal: what the messages read; a new object only when an option they use changes */
  behavior: MessageListBehavior;

  /** Internal: `MessageList` gives its scroll functions while it is mounted, and tells when it starts or stops following. With two lists, the one mounted last gets them */
  register: (handle: MessageListHandle) => () => void;
  setFollowing: (following: boolean) => void;
}

type Handler<Args extends unknown[]> = ((...args: Args) => void) | undefined;

/** A handler that is always the same function while it is set, so an inline arrow renders no message again */
function useHandler<Args extends unknown[]>(handler: Handler<Args>): Handler<Args> {
  const stable = useCallbackRef(handler);
  return handler && (stable as (...args: Args) => void);
}

/**
 * State and behavior of a `MessageList`: its messages, what each action does, the selection and
 * the scroll functions. Pass the store to `<MessageList store>`, and to `<Message store>` for a
 * message outside the list. Handlers may be inline arrows; keep predicates and `renderMenu` stable
 */
export function useMessageList<T extends ChatMessage = ChatMessage>(
  options: UseMessageListOptions<T>
): MessageListStore<T> {
  type Loose = (...args: any[]) => any;
  const { messages, currentUserId } = options;
  const handle = useRef<MessageListHandle | null>(null);
  const ids = useRef(new Set<string>());
  ids.current = new Set(messages.map((message) => message.id));
  const [following, setFollowing] = useState(true);
  const [picked, setSelectedIds] = useUncontrolled({
    value: options.selectedIds,
    defaultValue: options.defaultSelectedIds,
    finalValue: [],
    onChange: options.onSelectionChange,
  });
  const selectedIds = useMemo(
    () =>
      picked.every((id) => ids.current.has(id))
        ? picked
        : picked.filter((id) => ids.current.has(id)),
    [picked, messages]
  );

  useEffect(() => {
    if (selectedIds !== picked) {
      setSelectedIds(selectedIds);
    }
  }, [selectedIds]);
  const selected = useRef(selectedIds);
  selected.current = selectedIds;

  const scrollToMessage = useCallback((id: string) => {
    if (!ids.current.has(id) || !handle.current) {
      return false;
    }

    handle.current.scrollToMessage(id);
    return true;
  }, []);
  const scrollToBottom = useCallback(() => handle.current?.scrollToBottom(), []);
  const announce = useCallback((text: string) => handle.current?.announce(text), []);
  const register = useCallback((next: MessageListHandle) => {
    handle.current = next;
    return () => {
      if (handle.current === next) {
        handle.current = null;
      }
    };
  }, []);

  const onQuoteClick = useHandler(options.onQuoteClick as Loose);
  const getQuoteClick = useCallback(
    (replyToId: string) =>
      onQuoteClick
        ? (message: ChatMessage) => onQuoteClick(message, replyToId)
        : ids.current.has(replyToId)
          ? () => scrollToMessage(replyToId)
          : undefined,
    [onQuoteClick, scrollToMessage]
  );
  const onSelect = useCallbackRef((message: ChatMessage) => {
    if (!selected.current.includes(message.id)) {
      setSelectedIds([...selected.current, message.id]);
    }
  });

  const handlers = {
    onReply: useHandler(options.onReply as Loose),
    onReact: useHandler(options.onReact as Loose),
    onEdit: useHandler(options.onEdit as Loose),
    onDelete: useHandler(options.onDelete as Loose),
    onRetry: useHandler(options.onRetry as Loose),
    onRegenerate: useHandler(options.onRegenerate as Loose),
    onThreadOpen: useHandler(options.onThreadOpen as Loose),
    onMediaClick: useHandler(options.onMediaClick as Loose),
    onLongPress: options.withSelection ? onSelect : undefined,
  };
  const {
    isMentioned,
    canEdit,
    canDelete,
    deleteScopes,
    canRegenerate: canRegenerateOption,
    canOpenMedia = isViewableFile,
    renderMenu,
    emojiData,
    withDeleteConfirm = true,
    withCopyButton = true,
  } = options;

  // An inline array renders no message again while its emoji stay the same
  const reactionsKey = JSON.stringify(options.quickReactions ?? DEFAULT_QUICK_REACTIONS);
  const quickReactions = useMemo<string[]>(() => JSON.parse(reactionsKey), [reactionsKey]);

  const behavior = useMemo<MessageListBehavior>(
    () => ({
      ...handlers,
      currentUserId,
      isMentioned: isMentioned as MessageListBehavior['isMentioned'],
      canEdit: canEdit as MessageListBehavior['canEdit'],
      canDelete: canDelete as MessageListBehavior['canDelete'],
      deleteScopes: deleteScopes as MessageListBehavior['deleteScopes'],
      canRegenerate: (canRegenerateOption as Loose | undefined) ?? canRegenerate,
      canOpenMedia,
      renderMenu: renderMenu as MessageListBehavior['renderMenu'],
      quickReactions,
      emojiData,
      withDeleteConfirm,
      withCopyButton,
      getQuoteClick,
    }),
    // Each handler is one stable function while it is set: only whether it is set counts
    [
      ...Object.values(handlers),
      currentUserId,
      isMentioned,
      canEdit,
      canDelete,
      deleteScopes,
      canRegenerateOption,
      canOpenMedia,
      renderMenu,
      quickReactions,
      emojiData,
      withDeleteConfirm,
      withCopyButton,
      getQuoteClick,
    ]
  );

  return {
    messages,
    currentUserId,
    selectedIds,
    setSelectedIds,
    scrollToMessage,
    scrollToBottom,
    announce,
    following,
    options,
    behavior,
    register,
    setFollowing,
  };
}

/** Picks or drops a message; false without `withSelection`, so the key stays its own */
export function toggleSelected(store: MessageListStore, id: string) {
  const { selectedIds } = store;

  if (store.options.withSelection) {
    store.setSelectedIds(
      selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id]
    );
  }

  return Boolean(store.options.withSelection);
}
