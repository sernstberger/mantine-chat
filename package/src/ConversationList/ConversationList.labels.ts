import type { ConversationListLabels } from './ConversationList';

/** The English text of `ConversationList`: spread it to change some of the labels, or to translate from */
export const DEFAULT_CONVERSATION_LIST_LABELS: ConversationListLabels = {
  list: 'Conversations',
  unread: (count) => `${count} unread`,
  hasUnread: 'Unread',
  mentions: (count) => `${count} ${count === 1 ? 'mention' : 'mentions'}`,
  muted: 'Muted',
  draft: 'Draft:',
  menu: 'More actions',
  empty: 'No conversations',
  presence: {},
};
