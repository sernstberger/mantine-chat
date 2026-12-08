import data from '@emoji-mart/data';
import { EmptyState, ThemeIcon } from '@mantine/core';
import { emojiMartAdapter } from '@mantine/emoji';
import { IconArrowsExchange, IconMessages, IconPlus, IconUserCheck } from '@tabler/icons-react';
import { ChatMessage, Message, MessageList, MessageListItemContext } from 'mantine-chat';
import React, { useCallback } from 'react';
import { DEMO_TIME_ZONE } from '../../data';
import { EventKind, eventKind, isMention, me, mentionsMe, splitMentions } from './comments-data';
import { TEXT } from './comments-text';
import classes from './Comments.module.css';
import type { CommentActions } from './use-comments';

const emojiData = emojiMartAdapter(data);

const EVENT_ICONS: Record<EventKind, React.ReactNode> = {
  created: <IconPlus size={14} />,
  status: <IconArrowsExchange size={14} />,
  assignee: <IconUserCheck size={14} />,
};

const labels = {
  edited: TEXT.edited,
  deleteTitle: TEXT.deleteTitle,
  deleteDescription: TEXT.deleteDescription,
};

/** @mentions as marks; a mention of you is bold as well */
function renderMentions(words: string) {
  return splitMentions(words).map((piece, index) =>
    isMention(piece) ? (
      <span key={index} className={classes.mention} data-me={piece === `@${me.name}` || undefined}>
        {piece}
      </span>
    ) : (
      piece
    )
  );
}

/** A change to the task, such as a new status: an icon and a line of small text in the gutter of the comments */
function TaskEvent({ message }: { message: ChatMessage }) {
  return (
    <Message message={message} variant="row" timeZone={DEMO_TIME_ZONE} className={classes.event}>
      <ThemeIcon variant="light" color="gray" size="sm" radius="xl" aria-hidden>
        {EVENT_ICONS[eventKind(message)!]}
      </ThemeIcon>
      <Message.Body />
      <Message.Time />
    </Message>
  );
}

interface TaskActivityProps {
  messages: ChatMessage[];
  actions: CommentActions;
}

/** Comments and changes of the task, oldest first, with dates between the days */
export function TaskActivity({ messages, actions }: TaskActivityProps) {
  const renderMessage = useCallback(
    (message: ChatMessage, { continued }: MessageListItemContext) =>
      message.role === 'system' ? (
        <TaskEvent message={message} />
      ) : (
        <Message
          message={message}
          variant="row"
          continued={continued}
          currentUserId={me.id}
          timeZone={DEMO_TIME_ZONE}
          emojiData={emojiData}
          withAddReactionButton
          actionsPosition="floating"
          renderText={renderMentions}
          isMentioned={mentionsMe}
          labels={labels}
          onReact={actions.react}
          onReply={actions.reply}
          onEdit={actions.edit}
          onDelete={actions.remove}
        >
          <Message.Quote />
          {!continued && <Message.Avatar />}
          {!continued && <Message.Author />}
          <Message.Time />
          <Message.Body>
            <Message.Parts />
            <Message.Edited />
          </Message.Body>
          <Message.Actions />
          <Message.Reactions />
        </Message>
      ),
    [actions]
  );

  return (
    <MessageList
      className={classes.activity}
      aria-label={TEXT.activityList}
      messages={messages}
      currentUserId={me.id}
      timeZone={DEMO_TIME_ZONE}
      renderMessage={renderMessage}
      emptySection={
        <EmptyState
          icon={<IconMessages />}
          title={TEXT.emptyTitle}
          description={TEXT.emptyText}
          size="sm"
        />
      }
    />
  );
}
