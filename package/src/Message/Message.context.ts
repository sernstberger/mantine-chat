import { createSafeContext, GetStylesApi } from '@mantine/core';
import type { MessageFactory, MessageProps } from './Message';
import type { MessageLabels } from './Message.labels';

/** The props of `Message` after defaults, for its compound parts */
export interface MessageContextValue extends Omit<MessageProps, 'labels'> {
  getStyles: GetStylesApi<MessageFactory>;
  labels: MessageLabels;
  own: boolean;
  quickReactions: string[];
}

export const [MessageProvider, useMessageContext] = createSafeContext<MessageContextValue>(
  'Message component was not found in the tree'
);
