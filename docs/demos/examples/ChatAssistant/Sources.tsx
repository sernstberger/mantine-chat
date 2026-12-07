import { Anchor, Avatar, Button, CloseButton, Group, ScrollArea, Text, Title } from '@mantine/core';
import React, { createContext, use } from 'react';
import type { Source } from './answers';
import classes from './ChatAssistant.module.css';
import { TEXT } from './text';

export interface OpenSources {
  /** `nodeId` of the answer the sources belong to */
  id: string;
  sources: Source[];
}

interface Citations {
  sources: Source[];
  onOpen: () => void;
}

/** The sources of the answer around a citation */
export const CitationsContext = createContext<Citations | null>(null);

/**
 * The link of markdown. `[1](#source-1)` is a citation, a small button that opens the sources;
 * any other link opens in a new tab, as the link of `Message` does
 */
export function MarkdownLink({ href = '', children }: React.ComponentPropsWithoutRef<'a'>) {
  const citations = use(CitationsContext);
  const index = Number(/^#source-(\d+)$/.exec(href)?.[1]);
  const source = citations?.sources[index - 1];

  if (!source) {
    return (
      <Anchor href={href} target="_blank" rel="noopener noreferrer" inherit underline="always">
        {children}
      </Anchor>
    );
  }

  return (
    <button
      type="button"
      className={classes.citation}
      aria-label={TEXT.source(index, source.title)}
      onClick={citations.onOpen}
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
      aria-label={TEXT.sourcesCount(sources.length)}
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
