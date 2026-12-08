import { Menu, TextInput } from '@mantine/core';
import React, { useState } from 'react';
import { conversations, DEMO_TIME_ZONE } from '../../../docs/demos/data';
import { ConversationList } from './ConversationList';

export default { title: 'ConversationList' };

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={conversations}
        defaultValue="maya"
        timeZone={DEMO_TIME_ZONE}
      />
    </div>
  );
}

export function WithSearch() {
  const [value, setValue] = useState<string | null>('maya');
  const [query, setQuery] = useState('');
  const shown = conversations.filter((conversation) =>
    conversation.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={shown}
        value={value}
        onChange={setValue}
        timeZone={DEMO_TIME_ZONE}
        topSection={
          <TextInput
            placeholder="Search"
            aria-label="Search conversations"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
          />
        }
      />
    </div>
  );
}

export function WithMenu() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={conversations}
        defaultValue="maya"
        timeZone={DEMO_TIME_ZONE}
        renderMenu={() => (
          <>
            <Menu.Item>Mark as unread</Menu.Item>
            <Menu.Item>Mute</Menu.Item>
          </>
        )}
      />
    </div>
  );
}

export function Sections() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={[
          { id: 'pinned', group: 'Pinned', items: conversations.slice(0, 2), collapsible: true },
          { id: 'direct', group: 'Direct messages', items: conversations.slice(2) },
        ]}
        defaultValue="maya"
        timeZone={DEMO_TIME_ZONE}
      />
    </div>
  );
}

export function OneLine() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={[
          {
            id: 'channels',
            group: 'Channels',
            items: conversations.map((item) => ({ ...item, leftSection: <span>#</span> })),
          },
          { id: 'direct', group: 'Direct messages', items: [{ id: 'lena', title: 'Lena Vogel' }] },
        ]}
        defaultValue="maya"
        withAvatar={false}
        withPreview={false}
        renderMenu={() => <Menu.Item>Mute</Menu.Item>}
      />
    </div>
  );
}

export function CustomRow() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList
        conversations={conversations}
        defaultValue="maya"
        renderConversation={({ conversation, selected }) => (
          <span>
            # {conversation.title}
            {selected && ' (open)'}
          </span>
        )}
      />
    </div>
  );
}

export function Empty() {
  return (
    <div style={{ padding: 40, maxWidth: 360 }}>
      <ConversationList conversations={[]} />
    </div>
  );
}
