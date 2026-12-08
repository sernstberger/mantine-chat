import { AppShell, Avatar, ScrollArea, TextInput, Title, VisuallyHidden } from '@mantine/core';
import { IconFile, IconMicrophone, IconPhoto, IconSearch, IconUsers } from '@tabler/icons-react';
import { ConversationList, INITIALS_COLORS } from 'mantine-chat';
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
    <Avatar
      size={size}
      name={chat.title}
      color="initials"
      allowedInitialsColors={INITIALS_COLORS}
      aria-hidden
    />
  );
}

/** The preview of a row: who is typing, or the last message after its ticks and its icon */
function rowPreview(chat: ChatRow) {
  const { last } = chat;

  if (chat.typing) {
    return <span className={classes.chatTyping}>{text.typing}</span>;
  }

  if (!last) {
    return undefined;
  }

  const { Icon, words } = previewOf(chat, last);
  const status = last.author?.id === me.id && !last.deleted ? last.status : undefined;
  const tick = status && TICKS[status as keyof typeof TICKS];

  return (
    <span className={last.deleted ? classes.chatDeleted : undefined}>
      {tick && (
        <span className={classes.tick} data-status={status}>
          {tick}
          <VisuallyHidden>{text.status[status]}: </VisuallyHidden>
        </span>
      )}
      {Icon && <Icon size={16} aria-hidden />} {words}
    </span>
  );
}

interface PrivateSidebarProps {
  ref: React.Ref<HTMLDivElement>;

  /** The list is off screen: AppShell collapsed it */
  inert: boolean;
  chats: ChatRow[];
  value: string;
  onChange: (id: string) => void;
  query: string;
  onQueryChange: (query: string) => void;
}

/** The first screen: the title, the search box and the chats */
export function PrivateSidebar(props: PrivateSidebarProps) {
  return (
    <AppShell.Navbar ref={props.ref} aria-label={text.chats} inert={props.inert}>
      <Title order={2} size="h3" px="md" pt="sm">
        {text.chats}
      </Title>
      <AppShell.Section grow component={ScrollArea}>
        <ConversationList
          conversations={props.chats.map((chat) => ({
            ...chat,
            leftSection: <ChatAvatar chat={chat} size={48} />,
            preview: rowPreview(chat),
            lastMessageAt: chat.last?.createdAt,
          }))}
          value={props.value}
          onChange={props.onChange}
          topSection={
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
