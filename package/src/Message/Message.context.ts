import { createSafeContext, GetStylesApi } from '@mantine/core';
import type React from 'react';
import type { MessageFactory, MessageProps } from './Message.types';
import type { MessageLabels } from './Message.labels';

/** The props of `Message` after defaults, for its compound parts */
export interface MessageContextValue extends Omit<MessageProps, 'labels'> {
  getStyles: GetStylesApi<MessageFactory>;
  labels: MessageLabels;
  own: boolean;
  quickReactions: string[];

  /** The text of the message is being edited in place */
  editing: boolean;
  setEditing: (editing: boolean) => void;

  /** `id`s of the parts that name the message for screen readers */
  ids: Record<
    'who' | 'author' | 'time' | 'body' | 'state' | 'alert' | 'reactions' | 'quote' | 'thread',
    string
  >;

  /** Says a text in the polite live region of the list, or of the message outside a list */
  announce: (text: string) => void;

  /** Calls `onReact` and says whether the reaction was added or removed */
  react: (emoji: string) => void;

  /** The text parts of the message: what Copy copies and Edit edits */
  text: string;

  /** Edit applies: `onEdit` is set, the message has text and `canEdit` allows it */
  editable: boolean;

  /** Delete applies: `onDelete` is set and `canDelete` allows it */
  deletable: boolean;

  /** Deletes the message through `onDelete` */
  requestDelete: (skipConfirm?: boolean) => void;

  /** The button that gets focus back when editing ends outside a list: "More actions", or Edit in the bar */
  focusRef: React.RefObject<HTMLButtonElement | null>;
}

export const [MessageProvider, useMessageContext] = createSafeContext<MessageContextValue>(
  'Message component was not found in the tree'
);
