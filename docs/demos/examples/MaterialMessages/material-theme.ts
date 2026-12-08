import { createTheme, Portal, rem } from '@mantine/core';
import { Composer, ConversationList, Message, MessageActions, MessageList } from 'mantine-chat';
import classes from './MaterialMessages.module.css';
import { text } from './material-messages-text';

export const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

/** The look of the example: default props and Styles API class names, set once for every component */
export const materialTheme = createTheme({
  primaryColor: 'blue',
  defaultRadius: 'xl',
  components: {
    // Menus and dialogs render outside the app: the class gives them its colors
    Portal: Portal.extend({
      defaultProps: { reuseTargetNode: false, className: `${classes.material} ${classes.portal}` },
    }),
    Message: Message.extend({
      defaultProps: {
        radius: rem(20),
        // A press on a bubble shows its time, and the next press hides it
        timeDisplay: 'click',
        labels: text.messageLabels,
      },
      classNames: {
        root: classes.message,
        body: classes.bubble,
        author: classes.author,
        quote: classes.quote,
        reactions: classes.reactions,
        reaction: classes.reaction,
        actions: classes.actions,
        meta: classes.meta,
      },
    }),
    // Long press selects, so the actions never fold into the long-press menu
    MessageActions: MessageActions.extend({ defaultProps: { display: 'bar' } }),
    MessageList: MessageList.extend({
      defaultProps: { dividers: 'time' },
      classNames: {
        root: classes.messageList,
        list: classes.list,
        item: classes.item,
        divider: classes.time,
        typing: classes.typing,
        typingLabel: classes.typingLabel,
      },
    }),
    Composer: Composer.extend({
      defaultProps: { radius: rem(28), labels: text.composerLabels },
      classNames: {
        root: classes.composerRoot,
        field: classes.composer,
        input: classes.composerInput,
        section: classes.composerSection,
        attach: classes.fieldButton,
        send: classes.send,
      },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { labels: text.listLabels },
      classNames: {
        root: classes.conversations,
        topSection: classes.search,
        item: classes.row,
        title: classes.rowTitle,
      },
    }),
  },
});
