import { createTheme, rem } from '@mantine/core';
import { Composer, ConversationList, Message, MessageList } from 'mantine-chat';
import classes from './PhoneMessages.module.css';
import { text } from './phone-messages-text';

/** Messages of one person within this time are one group, under one centered time */
const GROUP_GAP_MS = 15 * 60_000;

/** The look of the example: default props and Styles API class names, set once for every component */
export const phoneTheme = createTheme({
  primaryColor: 'blue',
  components: {
    Message: Message.extend({
      defaultProps: {
        radius: rem(18),
        withTime: false,
        quickReactions: ['❤️', '👍', '👎', '😂', '‼️', '❓'],
        deleteScopes: () => ['me'],
        canDelete: () => true,
        // The dialog is a sheet with two buttons: Cancel closes it
        deleteModalProps: { withCloseButton: false },
        labels: text.messageLabels,
      },
      classNames: {
        root: classes.message,
        body: classes.bubble,
        author: classes.author,
        avatar: classes.avatar,
        quote: classes.quote,
        quoteAuthor: classes.quoteAuthor,
        reactions: classes.tapbacks,
        reaction: classes.tapback,
        reactionCount: classes.tapbackCount,
        meta: classes.meta,
        state: classes.state,
      },
    }),
    MessageList: MessageList.extend({
      defaultProps: { withTimeDividers: true, timeDividerGap: GROUP_GAP_MS },
      classNames: {
        list: classes.list,
        divider: classes.time,
        typing: classes.typing,
        typingLabel: classes.typingLabel,
      },
    }),
    Composer: Composer.extend({
      defaultProps: { radius: rem(20), labels: text.composerLabels },
      classNames: {
        root: classes.composer,
        attach: classes.attach,
        send: classes.send,
        section: classes.composerSection,
      },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { labels: text.listLabels },
      classNames: {
        search: classes.search,
        groupLabel: classes.groupLabel,
        item: classes.row,
        title: classes.rowTitle,
      },
    }),
  },
});
