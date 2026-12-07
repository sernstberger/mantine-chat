import { TextInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { ConversationList } from 'mantine-chat';
import React, { useState } from 'react';
import { conversations, DEMO_TIME_ZONE } from './data';

const code = `
import { useState } from 'react';
import { TextInput } from '@mantine/core';
import { ConversationList } from 'mantine-chat';
import { conversations } from './data';

function Demo() {
  const [value, setValue] = useState<string | null>('maya');
  const [query, setQuery] = useState('');
  const shown = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ConversationList
      conversations={shown}
      value={value}
      onChange={setValue}
      searchSection={
        <TextInput
          placeholder="Search"
          aria-label="Search conversations"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      }
    />
  );
}
`;

function Demo() {
  const [value, setValue] = useState<string | null>('maya');
  const [query, setQuery] = useState('');
  const shown = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <ConversationList
      conversations={shown}
      value={value}
      onChange={setValue}
      timeZone={DEMO_TIME_ZONE}
      searchSection={
        <TextInput
          placeholder="Search"
          aria-label="Search conversations"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
        />
      }
    />
  );
}

export const conversationList: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 360,
  centered: true,
};
