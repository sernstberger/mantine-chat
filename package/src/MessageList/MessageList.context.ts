import { createContext, useContext } from 'react';

/** What a `Message` gets from the `MessageList` item it is rendered in */
export interface MessageListItemValue {
  /** Names the item with the elements of the message: their `id`s, as for `aria-labelledby` */
  setLabelledBy: (ids?: string) => void;

  /** Moves focus to the item, for example after its editor closes */
  focus: () => void;

  /** Says `text` in the polite live region of the list */
  announce: (text: string) => void;

  /** `currentUserId` of the list: the default of `currentUserId` of the message */
  currentUserId?: string;

  /** The current user wrote the message of the item: the default of `own` of the message */
  own?: boolean;
}

const MessageListItemContext = createContext<MessageListItemValue | null>(null);

export const MessageListItemProvider = MessageListItemContext.Provider;

/** `null` for a `Message` outside a `MessageList` */
export const useMessageListItem = () => useContext(MessageListItemContext);
