import {
  AppShell,
  Avatar,
  Badge,
  ScrollArea,
  Text,
  TextInput,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import {
  IconBellOff,
  IconFile,
  IconMicrophone,
  IconPhoto,
  IconSearch,
  IconUsers,
} from '@tabler/icons-react';
import { ConversationList, readableInitials } from 'mantine-chat';
import React from 'react';
import { me } from '../../data';
import classes from './PrivateMessages.module.css';
import type { PrivateConversation, PrivateMessage } from './private-messages-data';
import { text } from './private-messages-text';
import { TICKS } from './Ticks';

/** A chat as its row shows it: with its last message, and whether the other person is typing */
export interface ChatRow extends PrivateConversation {
  last?: PrivateMessage;
  typing?: boolean;
}

const DAY = 24 * 60 * 60_000;
const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' });
const date = new Intl.DateTimeFormat('en-US', {
  month: 'numeric',
  day: 'numeric',
  year: '2-digit',
});
const dayOf = (value: Date) => new Date(value).setHours(0, 0, 0, 0);

/** The time today, "Yesterday", and the date before that */
function shortTime(value: PrivateMessage['createdAt']) {
  const at = new Date(value);
  const days = Math.round((dayOf(new Date()) - dayOf(at)) / DAY);
  return days === 0 ? time.format(at) : days === 1 ? text.yesterday : date.format(at);
}

/** The one line a row shows of a message: its text, or what it is, with an icon */
export function previewOf({ members }: PrivateConversation, message: PrivateMessage) {
  const body = message.parts.find((part) => part.type === 'text')?.text;
  const file = message.parts.find((part) => part.type === 'file');
  const kind = file?.mediaType?.split('/')[0];
  const own = message.author?.id === me.id;
  const sender = members && !own ? `${message.author?.name.split(' ')[0]}: ` : '';

  if (message.deleted) {
    return { words: text.deleted };
  }

  if (kind === 'audio') {
    return { Icon: IconMicrophone, words: `${sender}${text.voiceMessage}` };
  }

  if (kind === 'image') {
    return { Icon: IconPhoto, words: `${sender}${body ?? text.photo}` };
  }

  return file
    ? { Icon: IconFile, words: `${sender}${body ?? file.name}` }
    : { words: `${sender}${body}` };
}

export function ChatAvatar({ chat, size }: { chat: PrivateConversation; size: number }) {
  return chat.members ? (
    <Avatar size={size} color="gray" variant="filled" aria-hidden>
      <IconUsers size={size / 2} />
    </Avatar>
  ) : (
    <Avatar size={size} name={chat.title} color="initials" vars={readableInitials} aria-hidden />
  );
}

function Row({ chat }: { chat: ChatRow }) {
  const { last, unreadCount = 0 } = chat;
  const preview = last && previewOf(chat, last);
  const status = last?.author?.id === me.id && !last.deleted ? last.status : undefined;
  const tick = status && TICKS[status as keyof typeof TICKS];

  return (
    <>
      <ChatAvatar chat={chat} size={48} />
      <span className={classes.chatBody}>
        <Text span truncate className={classes.chatTitle}>
          {chat.title}
        </Text>
        {last && <span className={classes.chatTime}>{shortTime(last.createdAt)}</span>}
        <span className={classes.chatPreview} data-deleted={last?.deleted || undefined}>
          {chat.typing ? (
            <span className={classes.chatTyping}>{text.typing}</span>
          ) : (
            <>
              {tick && (
                <span className={classes.tick} data-status={status}>
                  {tick}
                  <VisuallyHidden>{text.status[status]}: </VisuallyHidden>
                </span>
              )}
              {preview?.Icon && <preview.Icon size={16} aria-hidden />}
              <Text span truncate inherit>
                {preview?.words}
              </Text>
            </>
          )}
        </span>
        <span className={classes.chatMarks}>
          {chat.muted && (
            <>
              <IconBellOff size={16} aria-hidden />
              <VisuallyHidden>{text.muted}</VisuallyHidden>
            </>
          )}
          {unreadCount > 0 && (
            <>
              <Badge circle={unreadCount < 10} color={chat.muted ? 'gray.7' : 'teal.9'} aria-hidden>
                {unreadCount}
              </Badge>
              <VisuallyHidden>{text.unread(unreadCount)}</VisuallyHidden>
            </>
          )}
        </span>
      </span>
    </>
  );
}

interface PrivateSidebarProps {
  ref: React.Ref<HTMLDivElement>;
  chats: ChatRow[];
  value: string;
  onChange: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
}

/** The first screen: the title, the search box and the chats */
export function PrivateSidebar(props: PrivateSidebarProps) {
  return (
    <AppShell.Navbar ref={props.ref} aria-label={text.chats}>
      <Title order={2} size="h3" px="md" pt="sm">
        {text.chats}
      </Title>
      <AppShell.Section grow component={ScrollArea}>
        <ConversationList
          conversations={props.chats}
          value={props.value}
          onChange={props.onChange}
          renderConversation={(chat) => <Row chat={chat} />}
          searchSection={
            <TextInput
              variant="filled"
              radius="xl"
              placeholder={text.search}
              aria-label={text.search}
              leftSection={<IconSearch size={16} />}
              classNames={{ input: classes.searchInput }}
              value={props.query}
              onChange={(event) => props.onQueryChange(event.currentTarget.value)}
            />
          }
        />
      </AppShell.Section>
    </AppShell.Navbar>
  );
}
