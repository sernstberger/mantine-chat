import { createTheme, Portal, rem } from '@mantine/core';
import { Composer, ConversationList, Message, MessageList } from 'mantine-chat';
import { me } from '../../data';
import classes from './PrivateMessages.module.css';
import { text } from './private-messages-text';

/** The look of the example: default props and Styles API class names, set once for every component */
export const privateTheme = createTheme({
  primaryColor: 'teal',
  components: {
    // Menus, dialogs and tooltips render outside the shell: their own node carries the colors
    Portal: Portal.extend({ defaultProps: { reuseTargetNode: false, className: classes.vars } }),
    Message: Message.extend({
      defaultProps: {
        radius: rem(8),
        // The time shares the last line of the text, the reactions hang over the lower edge, and every bubble keeps its fill
        timePosition: 'inline',
        reactionsPosition: 'edge',
        bubbleDisplay: 'always',
        withStatusIcons: true,
        canDelete: () => true,
        // Your own messages can be taken back for everyone; what others wrote leaves your copy only
        deleteScopes: (message) => (message.author?.id === me.id ? ['me', 'everyone'] : ['me']),
        // The dialog has a button for each choice: Cancel closes it
        deleteModalProps: { withCloseButton: false, size: rem(480) },
        labels: text.messageLabels,
      },
      classNames: {
        root: classes.message,
        body: classes.bubble,
        author: classes.author,
        meta: classes.meta,
        statusIcon: classes.tick,
        quote: classes.quote,
        reaction: classes.reaction,
        image: classes.image,
        file: classes.file,
      },
    }),
    MessageList: MessageList.extend({
      defaultProps: { labels: text.listLabels },
      classNames: {
        list: classes.list,
        divider: classes.day,
        unread: classes.day,
        typing: classes.typing,
        typingLabel: classes.typingLabel,
      },
    }),
    Composer: Composer.extend({
      defaultProps: { radius: rem(24), labels: text.composerLabels },
      classNames: { field: classes.composer, section: classes.composerSection },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { labels: text.chatListLabels },
      classNames: {
        topSection: classes.search,
        list: classes.chats,
        item: classes.chat,
        time: classes.chatTime,
        preview: classes.chatPreview,
        unread: classes.chatCount,
      },
    }),
  },
});
