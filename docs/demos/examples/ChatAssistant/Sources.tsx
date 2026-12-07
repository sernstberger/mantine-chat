import { Anchor, Avatar, Button, CloseButton, Group, ScrollArea, Text, Title } from '@mantine/core';
import { type ChatMessage, Message, useMessageContext } from 'mantine-chat';
import React, { createContext, use } from 'react';
import type { Source } from './answers';
import classes from './ChatAssistant.module.css';
import type { AssistantView, SourcesPart } from './chats';
import { TEXT } from './text';

export interface OpenSources {
  /** `nodeId` of the answer the sources belong to */
  id: string;
  sources: Source[];
}

/** Opens the sources of an answer: the app gives it once, around the messages */
export const OpenSourcesContext = createContext<(sources: OpenSources) => void>(() => {});

export const sourcesOf = (message: ChatMessage) =>
  message.parts.find((part): part is SourcesPart => part.type === 'data-sources')?.data;

/**
 * The link of markdown. `[1](#source-1)` is a citation, a small button that opens the sources of
 * the message it is in; any other link is the link of `Message`
 */
export function MarkdownLink({ href = '', children }: React.ComponentPropsWithoutRef<'a'>) {
  const { message } = useMessageContext();
  const open = use(OpenSourcesContext);
  const sources = sourcesOf(message);
  const index = Number(/^#source-(\d+)$/.exec(href)?.[1]);
  const source = sources?.[index - 1];

  if (!sources || !source) {
    return <Message.Link href={href}>{children}</Message.Link>;
  }

  return (
    <button
      type="button"
      className={classes.citation}
      aria-label={TEXT.source(index, source.title)}
      onClick={() => open({ id: (message as AssistantView).nodeId, sources })}
    >
      {index}
    </button>
  );
}

/** A letter in a circle for a site, in place of its icon */
function SiteMark({ site }: { site: string }) {
  return (
    <Avatar size={18} color="gray" variant="filled" className={classes.siteMark} aria-hidden>
      {site[0]}
    </Avatar>
  );
}

interface SourcesButtonProps {
  sources: Source[];
  opened: boolean;
  onOpen: () => void;
}

/** The chip under an answer that searched the web: the marks of its sites, and the panel opens from it */
export function SourcesButton({ sources, opened, onOpen }: SourcesButtonProps) {
  return (
    <Button
      variant="default"
      size="compact-sm"
      radius="xl"
      className={classes.sourcesButton}
      aria-expanded={opened}
      mod={{ opened }}
      leftSection={
        <Avatar.Group spacing={6}>
          {sources.slice(0, 3).map(({ site }) => (
            <SiteMark key={site} site={site} />
          ))}
        </Avatar.Group>
      }
      onClick={onOpen}
    >
      {TEXT.sources}
    </Button>
  );
}

interface SourcesPanelProps {
  sources: Source[];
  onClose: () => void;
}

/** The sources of one answer, numbered as its citations are */
export function SourcesPanel({ sources, onClose }: SourcesPanelProps) {
  return (
    <>
      <Group className={classes.panelHeader} justify="space-between" wrap="nowrap">
        <Title order={2} size="h5">
          {TEXT.sources}
        </Title>
        <CloseButton aria-label={TEXT.closeSources} data-autofocus onClick={onClose} />
      </Group>
      <ScrollArea flex={1}>
        <ol className={classes.sourceList}>
          {sources.map((source, index) => (
            <li key={source.url} className={classes.source}>
              <Group gap="xs" wrap="nowrap">
                <SiteMark site={source.site} />
                <Text size="xs" c="dimmed">
                  {index + 1} · {source.site}
                </Text>
              </Group>
              <Anchor
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                size="sm"
                fw={500}
                underline="always"
              >
                {source.title}
              </Anchor>
              <Text size="sm" c="dimmed">
                {source.snippet}
              </Text>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </>
  );
}
