import { createSafeContext, GetStylesApi } from '@mantine/core';
import type { ChatMessage } from '../types';
import type { MessageFactory, MessageProps } from './Message';
import type { MessageLabels } from './Message.labels';

export interface MessageContextValue {
  getStyles: GetStylesApi<MessageFactory>;
  unstyled: boolean | undefined;
  message: ChatMessage;
  renderPart: MessageProps['renderPart'];
  onRetry: MessageProps['onRetry'];
  onRegenerate: MessageProps['onRegenerate'];
  withCopyButton: boolean | undefined;
  labels: MessageLabels;
  withTime: boolean | undefined;
  locale: string | undefined;
  timeZone: string | undefined;
}

export const [MessageProvider, useMessageContext] = createSafeContext<MessageContextValue>(
  'Message.Avatar, Message.Author, Message.Body and Message.Meta must be used inside Message'
);
