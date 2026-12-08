import { MantineDemo } from '@mantinex/demo';
import { ChatMessage, Message, useMessageList } from 'mantine-chat';
import React, { useState } from 'react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { DEMO_TIME_ZONE, me, threads, toggleReaction } from './data';

const reactionsCode = `
import { useState } from 'react';
import data from '@emoji-mart/data';
import { emojiMartAdapter } from '@mantine/emoji';
import { ChatMessage, ChatReaction, ChatUser, Message, useMessageList } from 'mantine-chat';

const emojiData = emojiMartAdapter(data);
const me: ChatUser = { id: 'me', name: 'You' };
const maya: ChatUser = { id: 'maya', name: 'Maya Chen' };
const omar: ChatUser = { id: 'omar', name: 'Omar Haddad' };

const initial: ChatMessage = {
  id: '1',
  role: 'user',
  author: maya,
  createdAt: '2026-11-13T09:48:00Z',
  parts: [{ type: 'text', text: 'Perfect, see you at 10' }],
  reactions: [
    { emoji: '👍', users: [omar, me] },
    { emoji: '🎉', users: [omar] },
  ],
};

// Adds the user to the reaction with this emoji, or removes them
function toggleReaction(reactions: ChatReaction[] = [], emoji: string, user: ChatUser) {
  const existing = reactions.find((reaction) => reaction.emoji === emoji);

  if (!existing) {
    return [...reactions, { emoji, users: [user] }];
  }

  const mine = existing.users.some((item) => item.id === user.id);
  const users = mine
    ? existing.users.filter((item) => item.id !== user.id)
    : [...existing.users, user];
  return reactions.map((reaction) => (reaction === existing ? { emoji, users } : reaction));
}

function Demo() {
  const [message, setMessage] = useState(initial);

  const chat = useMessageList({
    messages: [message],
    currentUserId: me.id,
    emojiData,
    onReact: (_, emoji) =>
      setMessage({ ...message, reactions: toggleReaction(message.reactions, emoji, me) }),
  });

  return (
    <Message message={message} own={false} store={chat} />
  );
}
`;

const emojiData = emojiMartAdapter(data);

const omar = { id: 'omar', name: 'Omar Haddad' };

function ReactionsDemo() {
  const [message, setMessage] = useState<ChatMessage>({
    ...threads.maya.at(-1)!,
    reactions: [
      { emoji: '👍', users: [omar, me] },
      { emoji: '🎉', users: [omar] },
    ],
  });

  const chat = useMessageList({
    messages: [message],
    currentUserId: me.id,
    emojiData,
    onReact: (_, emoji) =>
      setMessage({ ...message, reactions: toggleReaction(message.reactions, emoji, me) }),
  });

  return <Message message={message} own={false} timeZone={DEMO_TIME_ZONE} store={chat} />;
}

export const messageReactions: MantineDemo = {
  type: 'code',
  component: ReactionsDemo,
  code: reactionsCode,
};
