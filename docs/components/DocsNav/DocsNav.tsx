import { Button, Container, Group, ScrollArea } from '@mantine/core';
import Link from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';

export const PAGES = [
  { href: '/', label: 'Getting started' },
  { href: '/features', label: 'Features' },
  { href: '/conversation-list', label: 'ConversationList' },
  { href: '/message-list', label: 'MessageList' },
  { href: '/message', label: 'Message' },
  { href: '/composer', label: 'Composer' },
  { href: '/demos/messenger', label: 'Messenger demo' },
  { href: '/demos/assistant', label: 'Assistant demo' },
];

export function DocsNav() {
  const { pathname } = useRouter();

  return (
    <nav aria-label="Documentation">
      <ScrollArea type="never">
        <Container size="lg" py="sm">
          <Group gap="xs" wrap="nowrap">
            {PAGES.map((page) => {
              const active = page.href === pathname;
              return (
                <Button
                  key={page.href}
                  component={Link}
                  href={page.href}
                  size="compact-sm"
                  variant={active ? 'light' : 'subtle'}
                  color={active ? undefined : 'gray'}
                  td={active ? 'underline' : undefined}
                  aria-current={active ? 'page' : undefined}
                >
                  {page.label}
                </Button>
              );
            })}
          </Group>
        </Container>
      </ScrollArea>
    </nav>
  );
}
