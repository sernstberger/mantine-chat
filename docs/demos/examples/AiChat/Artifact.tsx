import { CodeHighlight } from '@mantine/code-highlight';
import {
  ActionIcon,
  Box,
  CloseButton,
  CopyButton,
  Group,
  ScrollArea,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  Typography,
  UnstyledButton,
} from '@mantine/core';
import { IconCheck, IconCode, IconCopy, IconFileText } from '@tabler/icons-react';
import React from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import classes from './AiChat.module.css';
import type { Artifact } from './answers';
import { TEXT } from './text';

const ICONS = { document: IconFileText, code: IconCode };

interface ArtifactCardProps {
  artifact: Artifact;
  opened: boolean;
  onOpen: (artifact: Artifact) => void;
}

/** The card of a `data-artifact` part of an answer: a button that opens the panel */
export function ArtifactCard({ artifact, opened, onOpen }: ArtifactCardProps) {
  const Icon = ICONS[artifact.kind];

  return (
    <UnstyledButton
      className={classes.artifact}
      aria-expanded={opened}
      data-artifact={artifact.id}
      mod={{ opened }}
      onClick={() => onOpen(artifact)}
    >
      <ThemeIcon variant="default" size="xl" aria-hidden>
        <Icon size={22} stroke={1.5} />
      </ThemeIcon>
      <Box flex={1} miw={0}>
        <Text fw={600} truncate>
          {artifact.title}
        </Text>
        <Text size="xs" c="dimmed">
          {TEXT.artifactKinds[artifact.kind]}
        </Text>
      </Box>
      <Text size="sm" fw={500} className={classes.artifactOpen}>
        {TEXT.openArtifact}
      </Text>
    </UnstyledButton>
  );
}

interface ArtifactPanelProps {
  artifact: Artifact;
  onClose: () => void;
}

/** What the side panel shows: a document as markdown, or code */
export function ArtifactPanel({ artifact, onClose }: ArtifactPanelProps) {
  return (
    <>
      <Group className={classes.panelHeader} gap="xs" wrap="nowrap">
        <Box flex={1} miw={0}>
          <Title order={2} size="h5" lineClamp={1}>
            {artifact.title}
          </Title>
          <Text size="xs" c="dimmed">
            {TEXT.artifactKinds[artifact.kind]}
          </Text>
        </Box>
        <CopyButton value={artifact.content}>
          {({ copied, copy }) => (
            <Tooltip
              label={copied ? TEXT.copiedArtifact : TEXT.copyArtifact}
              floatingStrategy="fixed"
            >
              <ActionIcon
                variant="subtle"
                color="gray"
                aria-label={copied ? TEXT.copiedArtifact : TEXT.copyArtifact}
                onClick={copy}
              >
                {copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
              </ActionIcon>
            </Tooltip>
          )}
        </CopyButton>
        <CloseButton aria-label={TEXT.closeArtifact} data-autofocus onClick={onClose} />
      </Group>
      <ScrollArea flex={1} type="auto">
        {artifact.kind === 'code' ? (
          <CodeHighlight
            code={artifact.content}
            language={artifact.language}
            withCopyButton={false}
            radius={0}
            background="var(--mantine-color-default)"
            // Long lines scroll sideways: the keyboard reaches them through the code
            attributes={{ pre: { tabIndex: 0, 'aria-label': artifact.title } }}
          />
        ) : (
          <Typography p="lg">
            <Markdown remarkPlugins={[remarkGfm]}>{artifact.content}</Markdown>
          </Typography>
        )}
      </ScrollArea>
    </>
  );
}
