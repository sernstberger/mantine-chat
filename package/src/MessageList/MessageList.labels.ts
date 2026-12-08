import type { MessageListLabels } from './MessageList';
import { defaultTypingLabel } from './MessageListTyping';

/** The English text of `MessageList`: spread it to change some of the labels, or to translate from */
export const DEFAULT_MESSAGE_LIST_LABELS: MessageListLabels = {
  list: 'Messages',
  loadingOlder: 'Loading older messages',
  jumpToLatest: 'Jump to latest',
  newMessage: (author, text) => (author ? `${author}: ${text}` : text),
  newMessages: (count) => `${count} new ${count === 1 ? 'message' : 'messages'}`,
  unreadLine: 'New messages',
  typing: defaultTypingLabel,
};
