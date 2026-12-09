import React, { createContext, useContext } from 'react';
import type { MessageListBehavior } from './use-message-list';

/** What a `Message` gets from the `MessageList` item it is rendered in */
export interface MessageListItemValue {
  /** Names the item with the elements of the message: their `id`s, as for `aria-labelledby` */
  setLabelledBy: (ids?: string) => void;

  /** Moves focus to the item, for example after its editor closes */
  focus: () => void;

  /** Says `text` in the polite live region of the list */
  announce: (text: string) => void;

  /** Sets what gets the keys pressed on the item while it has focus, before the list moves with them: `onKeyDown` of the message */
  setKeyDown: (handler?: React.KeyboardEventHandler<HTMLElement>) => void;

  /** What the message does: the behavior of the store of the list */
  behavior: MessageListBehavior;

  /** Where the message is in the list, for the props of `Message` of the same names */
  continued: boolean;
  lastInGroup: boolean;
  selected: boolean;

  /** The newest message of the list */
  last: boolean;

  /** `locale` and `timeZone` of the list */
  locale?: string;
  timeZone?: string;

  /** Nothing hovers, `(hover: none)`: read once by the list for all its messages */
  touch?: boolean;

  /** The message it quotes is in the list: the message renders again when that changes, so its quote becomes a button or stops being one */
  quoteFound?: boolean;
}

const MessageListItemContext = createContext<MessageListItemValue | null>(null);

export const MessageListItemProvider = MessageListItemContext.Provider;

/** `null` for a `Message` outside a `MessageList` */
export const useMessageListItem = () => useContext(MessageListItemContext);

const MessageListAnnounceContext = createContext<((text: string) => void) | null>(null);

/** Gives what renders in a `MessageList` outside its messages, as a `Message` in `topSection`, the live region of the list */
export const MessageListAnnounceProvider = MessageListAnnounceContext.Provider;

/** `announce` of the `MessageList` around, `null` outside one */
export const useMessageListAnnounce = () => useContext(MessageListAnnounceContext);
