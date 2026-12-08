import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import { ActionIcon, AppShell, Box, Button, Group, Text, Title, Tooltip } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconEdit, IconLayoutSidebarLeftExpand } from '@tabler/icons-react';
import {
  type ComposerSendPayload,
  createReactMarkdownAdapter,
  MarkdownAdapterProvider,
  MessageList,
  type MessageListItem,
  useMessageList,
} from 'mantine-chat';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { shikiAdapter } from '../../../shiki-adapter';
import classes from './AiChat.module.css';
import { AiChatTheme } from './AiChatTheme';
import type { Artifact } from './answers';
import { ArtifactPanel } from './Artifact';
import { ChatComposer } from './ChatComposer';
import { Answer, Prompt } from './ChatMessages';
import { Sidebar } from './Sidebar';
import { MODELS, SUGGESTIONS, TEXT } from './text';
import type { ChatView } from './tree';
import { useChats } from './use-chats';

interface AiChatProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

// The app brings the markdown engine: react-markdown here, with tables from remark-gfm
const markdown = createReactMarkdownAdapter(Markdown, { remarkPlugins: [remarkGfm] });

const MOBILE = '(max-width: 48em)';

function App({ headerSection }: AiChatProps) {
  const chats = useChats();
  const { messages, streaming } = chats;
  const mobile = useMediaQuery(MOBILE, false);
  const [sidebar, setSidebar] = useState({ desktop: true, mobile: false });
  const sidebarOpened = mobile ? sidebar.mobile : sidebar.desktop;
  const [artifact, setArtifact] = useState<Artifact | null>(null);
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [model, setModel] = useState(MODELS[1]);
  const input = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const openSidebar = useRef<HTMLButtonElement>(null);
  const closeSidebar = useRef<HTMLButtonElement>(null);
  const sidebarMoved = useRef(false);
  /** Counts the times the prompt box is asked to take focus: it is another element once the first prompt is sent */
  const [focusRequest, setFocusRequest] = useState(0);
  const empty = messages.length === 0;

  useEffect(() => {
    if (focusRequest > 0) {
      input.current?.focus();
    }
  }, [focusRequest]);

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [artifact]);

  // The button that opens the sidebar and the one that closes it take each other's place: focus follows
  useEffect(() => {
    if (sidebarMoved.current) {
      sidebarMoved.current = false;
      (sidebarOpened ? closeSidebar : openSidebar).current?.focus();
    }
  }, [sidebarOpened]);

  const toggleSidebar = () => {
    sidebarMoved.current = true;
    setSidebar((current) =>
      mobile ? { ...current, mobile: !current.mobile } : { ...current, desktop: !current.desktop }
    );
  };

  const open = (id: string | null) => {
    chats.open(id);
    setArtifact(null);
    setSidebar((current) => ({ ...current, mobile: false }));

    if (id === null || mobile) {
      setFocusRequest((count) => count + 1);
    }
  };

  const send = ({ text: prompt, files: attached }: ComposerSendPayload) => {
    chats.send(prompt, attached);
    setFocusRequest((count) => count + 1);
  };

  const openArtifact = useCallback((next: Artifact) => {
    opener.current = document.activeElement as HTMLElement;
    setArtifact(next);
  }, []);

  const closePanel = () => {
    setArtifact(null);
    opener.current?.focus();
  };

  const store = useMessageList({
    messages,
    onEdit: chats.edit,
    onRetry: chats.rewrite,
    onRegenerate: chats.retry,
  });

  const artifactId = artifact?.id;
  // Stable while nothing but the messages changes, so only the message that streams renders again
  const renderMessage = useCallback(
    ({ message }: MessageListItem<ChatView>) => {
      const Part = message.role === 'user' ? Prompt : Answer;
      return (
        <Part
          message={message}
          chats={chats}
          artifactId={artifactId}
          onOpenArtifact={openArtifact}
        />
      );
    },
    // The actions of `chats` are stable; only whether an answer streams changes what a message shows
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [chats.streaming, artifactId, openArtifact]
  );

  const composer = (
    <ChatComposer
      value={text}
      onChange={setText}
      files={files}
      onFilesChange={setFiles}
      onSend={send}
      streaming={streaming}
      onStop={chats.stop}
      inputRef={input}
      model={model}
      onModelChange={setModel}
    />
  );

  return (
    <AppShell
      layout="alt"
      header={{ height: 56 }}
      navbar={{
        width: 288,
        breakpoint: 'sm',
        collapsed: { desktop: !sidebar.desktop, mobile: !sidebar.mobile },
      }}
      aside={{
        width: { md: 400, lg: 480, xl: 600 },
        breakpoint: 'md',
        collapsed: { desktop: !artifact, mobile: !artifact },
      }}
      padding={0}
    >
      <AppShell.Header className={classes.header} withBorder={false}>
        <Group h="100%" px="sm" gap="xs" wrap="nowrap">
          {!sidebarOpened && (
            <>
              <Tooltip label={TEXT.openSidebar}>
                <ActionIcon
                  ref={openSidebar}
                  variant="subtle"
                  color="gray"
                  size="lg"
                  aria-label={TEXT.openSidebar}
                  aria-expanded={false}
                  onClick={toggleSidebar}
                >
                  <IconLayoutSidebarLeftExpand size={20} stroke={1.5} />
                </ActionIcon>
              </Tooltip>
              <Tooltip label={TEXT.newChat}>
                <ActionIcon
                  variant="subtle"
                  color="gray"
                  size="lg"
                  aria-label={TEXT.newChat}
                  onClick={() => open(null)}
                >
                  <IconEdit size={20} stroke={1.5} />
                </ActionIcon>
              </Tooltip>
            </>
          )}
          <Title order={1} size="h5" lineClamp={1} flex={1}>
            {chats.active?.title ?? TEXT.newChat}
          </Title>
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        className={classes.navbar}
        p="sm"
        aria-label={TEXT.chats}
        inert={!sidebarOpened}
      >
        <Sidebar chats={chats} onOpen={open} onClose={toggleSidebar} closeRef={closeSidebar} />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <MarkdownAdapterProvider adapter={markdown}>
          <MessageList
            className={classes.messages}
            store={store}
            renderMessage={renderMessage}
            labels={{ list: TEXT.conversation }}
            emptyState={
              <>
                <Title order={2} className={classes.greeting}>
                  {TEXT.greeting}
                </Title>
                <Box className={classes.emptyComposer}>{composer}</Box>
                <Group justify="center" gap="xs">
                  {SUGGESTIONS.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="default"
                      size="xs"
                      radius="xl"
                      onClick={() => send({ text: suggestion, files: [], replyTo: null })}
                    >
                      {suggestion}
                    </Button>
                  ))}
                </Group>
              </>
            }
          />
        </MarkdownAdapterProvider>
        <Box className={classes.dock}>
          {!empty && composer}
          <Text size="xs" c="dimmed" ta="center" mt={6}>
            {TEXT.disclaimer}
          </Text>
        </Box>
      </AppShell.Main>

      <AppShell.Aside
        ref={panel}
        className={classes.aside}
        aria-label={artifact?.title}
        inert={!artifact}
      >
        {artifact && <ArtifactPanel artifact={artifact} onClose={closePanel} />}
      </AppShell.Aside>
    </AppShell>
  );
}

/** A writing assistant: a history of chats, a centered conversation, answers that stream and a panel for documents and code */
export function AiChat(props: AiChatProps) {
  return (
    <AiChatTheme>
      <CodeHighlightAdapterProvider adapter={shikiAdapter}>
        <App {...props} />
      </CodeHighlightAdapterProvider>
    </AiChatTheme>
  );
}
