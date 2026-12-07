import { createSafeContext, GetStylesApi } from '@mantine/core';
import type React from 'react';
import type { ChatFilePart } from '../types';
import type { MessageFactory, MessageProps } from './Message.types';
import type { MessageLabels } from './Message.labels';

/** The props of `Message` after defaults, for its compound parts */
export interface MessageContextValue extends Omit<MessageProps, 'labels'> {
  getStyles: GetStylesApi<MessageFactory>;
  labels: MessageLabels;
  own: boolean;
  quickReactions: string[];
  isViewable: (part: ChatFilePart) => boolean;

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

  /** The "More actions" button, which gets focus back when editing ends */
  moreRef: React.RefObject<HTMLButtonElement | null>;
}

export const [MessageProvider, useMessageContext] = createSafeContext<MessageContextValue>(
  'Message component was not found in the tree'
);
