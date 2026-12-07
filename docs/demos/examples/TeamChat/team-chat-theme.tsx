import data from '@emoji-mart/data';
import { createTheme, Modal, Portal } from '@mantine/core';
import { emojiMartAdapter } from '@mantine/emoji';
import { Composer, ConversationList, Message, MessageList } from 'mantine-chat';
import React from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import { MY_MENTION } from './team-chat-data';
import { text } from './team-chat-text';
import classes from './TeamChat.module.css';

/** @mentions as marks: a mention of you is stronger, and bold as well as tinted */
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

/** The look and the app-wide settings of the team chat: nothing here forks a component */
export const teamChatTheme = createTheme({
  primaryColor: 'indigo',
  defaultRadius: 'md',
  components: {
    // Menus, dialogs and tooltips render outside the shell: their own node carries the colors
    Portal: Portal.extend({ defaultProps: { reuseTargetNode: false, className: classes.vars } }),
    // The close button of the share dialog gets a name
    Modal: Modal.extend({ defaultProps: { closeButtonProps: { 'aria-label': text.close } } }),
    Message: Message.extend({
      defaultProps: {
        variant: 'row',
        // The name and the time share a line, "(edited)" follows the text and the bar floats over the row
        timePosition: 'top',
        editedPosition: 'text',
        actionsPosition: 'floating',
        withAddReactionButton: true,
        timeZone: DEMO_TIME_ZONE,
        emojiData: emojiMartAdapter(data),
        renderText: renderMentions,
        // You are an admin: Delete shows on the messages of others too
        canDelete: () => true,
        labels: { edited: text.edited },
      },
      classNames: {
        root: classes.message,
        avatar: classes.avatar,
        author: classes.author,
        body: classes.body,
      },
    }),
    MessageAvatar: { defaultProps: { radius: 'md' } },
    MessageList: MessageList.extend({
      defaultProps: { timeZone: DEMO_TIME_ZONE },
      classNames: { list: classes.list, divider: classes.divider, topSection: classes.topSection },
    }),
    Composer: Composer.extend({
      defaultProps: {
        radius: 'md',
        withAttachments: true,
        withAttachButton: false,
        withSendButton: false,
      },
      classNames: { section: classes.composerSection },
    }),
    ConversationList: ConversationList.extend({
      defaultProps: { radius: 'sm' },
      classNames: {
        root: classes.channelList,
        list: classes.channels,
        groupLabel: classes.sectionLabel,
        item: classes.channel,
        title: classes.channelName,
        unread: classes.mentions,
      },
    }),
  },
});
