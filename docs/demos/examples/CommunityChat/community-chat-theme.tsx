import data from '@emoji-mart/data';
import { createTheme, Portal } from '@mantine/core';
import { emojiMartAdapter } from '@mantine/emoji';
import { IconPlus } from '@tabler/icons-react';
import { Composer, ConversationList, Message, MessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import { mentionsMe, MY_MENTION } from './community-chat-data';
import { text } from './community-chat-text';
import classes from './CommunityChat.module.css';

export const emojiData = emojiMartAdapter(data);

/** The round "+" before the text box, for the `leftSection` of a composer */
export const attachButton = (
  <Composer.Attach variant="filled" color="gray.7" radius="xl" size="sm">
    <IconPlus size={16} stroke={2.5} />
  </Composer.Attach>
);

/** @mentions as marks: a mention of you is bold as well as tinted */
function renderMentions(words: string) {
  return words.split(/(@\w+)/).map((piece, index) =>
    piece.startsWith('@') ? (
      <span key={index} className={classes.mention} data-me={piece === MY_MENTION || undefined}>
        {piece}
      </span>
    ) : (
      piece
    )
  );
}

/** The look and the app-wide settings of the community chat: nothing here forks a component */
export const communityChatTheme = createTheme({
  primaryColor: 'violet',
  defaultRadius: 'md',
  components: {
    // Menus, dialogs and tooltips render outside the shell: their own node carries the colors
    Portal: Portal.extend({ defaultProps: { reuseTargetNode: false, className: classes.vars } }),
    Message: Message.extend({
      defaultProps: {
        variant: 'row',
        timePosition: 'top',
        editedPosition: 'text',
        actionsPosition: 'floating',
        // The line of an answer runs above the avatar and the name
        quotePosition: 'top',
        // A message that mentions you is a tinted row with an edge
        isMentioned: mentionsMe,
        withAddReactionButton: true,
        timeZone: DEMO_TIME_ZONE,
        emojiData,
        renderText: renderMentions,
        // You moderate the server: Delete shows on the messages of others too
        canDelete: () => true,
        labels: { edited: text.edited, inReplyTo: text.inReplyTo },
      },
      classNames: {
        root: classes.message,
        avatar: classes.avatar,
        author: classes.author,
        body: classes.body,
        quote: classes.quote,
        quoteAuthor: classes.quoteAuthor,
        reaction: classes.reaction,
        reactionAdd: classes.reaction,
      },
    }),
    MessageList: MessageList.extend({
      defaultProps: {
        timeZone: DEMO_TIME_ZONE,
        labels: { jumpToLatest: text.jumpToLatest, newMessages: text.newMessages },
      },
      classNames: {
        list: classes.list,
        divider: classes.divider,
        topSection: classes.topSection,
        jump: classes.jump,
      },
    }),
    Composer: Composer.extend({
      defaultProps: { withAttachments: true, withAttachButton: false, variant: 'filled' },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { radius: 'sm', withPreview: false },
      classNames: {
        list: classes.channels,
        groupLabel: classes.category,
        item: classes.channel,
        title: classes.channelName,
        leftSection: classes.channelIcon,
        unread: classes.mentions,
      },
    }),
  },
});
