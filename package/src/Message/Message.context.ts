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

  /** The "More actions" button, which gets focus back when editing ends */
  moreRef: React.RefObject<HTMLButtonElement | null>;
}

export const [MessageProvider, useMessageContext] = createSafeContext<MessageContextValue>(
  'Message component was not found in the tree'
);
