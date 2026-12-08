import { CodeHighlightAdapterProvider } from '@mantine/code-highlight';
import {
  ActionIcon,
  AppShell,
  Badge,
  Box,
  Button,
  Group,
  Image,
  Menu,
  Modal,
  Stack,
  Text,
  ThemeIcon,
  Title,
  Tooltip,
  VisuallyHidden,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconChevronDown,
  IconEdit,
  IconLayoutSidebarLeftExpand,
  IconMessageCircleOff,
} from '@tabler/icons-react';
import {
  type ChatFilePart,
  type ComposerSendPayload,
  createReactMarkdownAdapter,
  MarkdownAdapterProvider,
  MessageList,
  type MessageListItemContext,
} from 'mantine-chat';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { shikiAdapter } from '../../../shiki-adapter';
import classes from './ChatAssistant.module.css';
import { ChatAssistantTheme } from './ChatAssistantTheme';
import { ChatComposer } from './ChatComposer';
import { Answer, Prompt } from './ChatMessages';
import type { AssistantView } from './chats';
import { Sidebar } from './Sidebar';
import { MarkdownLink, type OpenSources, OpenSourcesContext, SourcesPanel } from './Sources';
import { type CustomAssistant, MODELS, type Starter, STARTERS, TEXT, type ToolId } from './text';
import { useChats } from './use-chats';
import { useReadAloud } from './use-read-aloud';

interface ChatAssistantProps {
  /** Controls at the end of the header, for example a color scheme switch */
  headerSection?: React.ReactNode;
}

// The app brings the markdown engine: react-markdown here, with tables from remark-gfm, and its own link for citations
const markdown = createReactMarkdownAdapter(Markdown, {
  remarkPlugins: [remarkGfm],
  components: { a: MarkdownLink },
});

const MOBILE = '(max-width: 48em)';

function App({ headerSection }: ChatAssistantProps) {
  const chats = useChats();
  const { messages, streaming } = chats;
  const reader = useReadAloud();
  const mobile = useMediaQuery(MOBILE, false);
  const [sidebar, setSidebar] = useState({ desktop: true, mobile: false });
  const sidebarOpened = mobile ? sidebar.mobile : sidebar.desktop;
  const [sources, setSources] = useState<OpenSources | null>(null);
  const [text, setText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [tools, setTools] = useState<ToolId[]>([]);
  const [model, setModel] = useState(MODELS[0]);
  const [temporary, setTemporary] = useState(false);
  const [assistant, setAssistant] = useState<CustomAssistant | null>(null);
  const [voice, setVoice] = useState(false);
  const [image, setImage] = useState<ChatFilePart | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const openSidebar = useRef<HTMLButtonElement>(null);
  const closeSidebar = useRef<HTMLButtonElement>(null);
  const sidebarMoved = useRef(false);
  /** Counts the times the prompt box is asked to take focus: it is another element once the first prompt is sent */
  const [focusRequest, setFocusRequest] = useState(0);
  const focusInput = () => setFocusRequest((count) => count + 1);
  const empty = messages.length === 0;

  useEffect(() => {
    if (focusRequest > 0) {
      input.current?.focus();
    }
  }, [focusRequest]);

  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
  }, [sources]);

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

  const open = (id: string | null, custom?: CustomAssistant) => {
    chats.open(id);
    reader.stop();
    setSources(null);
    setTools([]);
    setAssistant(custom ?? null);
    setTemporary(false);
    setSidebar((current) => ({ ...current, mobile: false }));

    if (id === null || mobile) {
      focusInput();
    }
  };

  const send = ({ text: prompt, files: attached }: ComposerSendPayload) => {
    chats.send(prompt, { files: attached, tools, model: model.id, temporary });
    setTools([]);
    focusInput();
  };

  const start = ({ prompt, tool }: Starter) => {
    setText(prompt);
    setTools(tool ? [tool] : []);
    focusInput();
  };

  const closePanel = () => {
    setSources(null);
    opener.current?.focus();
  };

  /** Opens the sources of an answer, and closes them when they show already */
  const toggleSources = useCallback((next: OpenSources) => {
    opener.current = document.activeElement as HTMLElement;
    setSources((current) => (current?.id === next.id ? null : next));
  }, []);

  const sourcesId = sources?.id;
  // Stable while nothing but the messages changes, so only the message that streams renders again
  const renderMessage = useCallback(
    (message: AssistantView, { next }: MessageListItemContext<AssistantView>) => {
      const Part = message.role === 'user' ? Prompt : Answer;
      return (
        <Part
          message={message}
          chats={chats}
          model={model.id}
          last={!next}
          reader={reader}
          sourcesId={sourcesId}
          onOpenSources={toggleSources}
          onOpenImage={setImage}
        />
      );
    },
    // The actions of `chats` and `reader` are stable; only what a message shows is listed
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [chats.streaming, model.id, reader.supported, reader.readingId, sourcesId]
  );

  const composer = (
    <ChatComposer
      value={text}
      onChange={setText}
      files={files}
      onFilesChange={setFiles}
      tools={tools}
      onToolsChange={(next) => {
        setTools(next);
        focusInput();
      }}
      onVoice={() => setVoice(true)}
      onSend={send}
      streaming={streaming}
      onStop={chats.stop}
      inputRef={input}
    />
  );

  return (
    <AppShell
      layout="alt"
      header={{ height: 56 }}
      navbar={{
        width: 260,
        breakpoint: 'sm',
        collapsed: { desktop: !sidebar.desktop, mobile: !sidebar.mobile },
      }}
      aside={{
        width: { md: 360, lg: 400 },
        breakpoint: 'md',
        collapsed: { desktop: !sources, mobile: !sources },
      }}
      padding={0}
    >
      <AppShell.Header className={classes.header} withBorder={false}>
        <Group h="100%" px="sm" gap={4} wrap="nowrap">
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
          <VisuallyHidden>
            <Title order={1}>{chats.active?.title ?? assistant?.name ?? TEXT.newChat}</Title>
          </VisuallyHidden>
          <Menu withInitialFocusPlaceholder={false} position="bottom-start" width={300}>
            <Menu.Target>
              <Button
                variant="subtle"
                color="gray"
                className={classes.model}
                aria-label={`${TEXT.model}: ${model.name}`}
                rightSection={<IconChevronDown size={16} />}
              >
                {model.name}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>{TEXT.model}</Menu.Label>
              <Menu.RadioGroup
                value={model.id}
                onChange={(id) => setModel(MODELS.find((item) => item.id === id)!)}
              >
                {MODELS.map((item) => (
                  <Menu.RadioItem key={item.id} value={item.id} closeMenuOnClick>
                    <Text size="sm" fw={500}>
                      {item.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {item.description}
                    </Text>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
              <Menu.Divider />
              <Menu.CheckboxItem
                checked={temporary}
                closeMenuOnClick
                onChange={(on) => {
                  open(null);
                  setTemporary(on);
                }}
              >
                <Text size="sm" fw={500}>
                  {TEXT.temporary}
                </Text>
                <Text size="xs" c="dimmed">
                  {TEXT.temporaryDescription}
                </Text>
              </Menu.CheckboxItem>
            </Menu.Dropdown>
          </Menu>
          {temporary && (
            <>
              <Badge
                variant="default"
                size="lg"
                tt="none"
                fw={500}
                visibleFrom="sm"
                leftSection={<IconMessageCircleOff size={14} />}
              >
                {TEXT.temporary}
              </Badge>
              {/* No room for the words beside the model on a phone */}
              <Tooltip label={TEXT.temporary}>
                <ThemeIcon
                  variant="default"
                  radius="xl"
                  hiddenFrom="sm"
                  role="img"
                  aria-label={TEXT.temporary}
                >
                  <IconMessageCircleOff size={14} />
                </ThemeIcon>
              </Tooltip>
            </>
          )}
          <Box flex={1} />
          {headerSection}
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        className={classes.navbar}
        p="sm"
        aria-label={TEXT.sidebar}
        inert={!sidebarOpened}
      >
        <Sidebar
          chats={chats}
          assistantId={empty ? assistant?.id : undefined}
          onOpen={open}
          onClose={toggleSidebar}
          closeRef={closeSidebar}
        />
      </AppShell.Navbar>

      <AppShell.Main className={classes.main}>
        <MarkdownAdapterProvider adapter={markdown}>
          <OpenSourcesContext value={toggleSources}>
            <MessageList
              className={classes.messages}
              messages={messages}
              renderMessage={renderMessage}
              labels={{ list: TEXT.conversation }}
              emptySection={
                <>
                  <Stack gap={4}>
                    <Title order={2} className={classes.greeting}>
                      {assistant?.name ?? TEXT.greeting}
                    </Title>
                    {(assistant || temporary) && (
                      <Text c="dimmed">{assistant?.description ?? TEXT.temporaryNote}</Text>
                    )}
                  </Stack>
                  <Box className={classes.emptyComposer}>{composer}</Box>
                  <Group justify="center" gap="xs">
                    {STARTERS.map((starter) => (
                      <Button
                        key={starter.id}
                        variant="default"
                        size="sm"
                        radius="xl"
                        fw={400}
                        onClick={() => start(starter)}
                      >
                        {starter.label}
                      </Button>
                    ))}
                  </Group>
                </>
              }
            />
          </OpenSourcesContext>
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
        aria-label={sources ? TEXT.sources : undefined}
        inert={!sources}
      >
        {sources && <SourcesPanel sources={sources.sources} onClose={closePanel} />}
      </AppShell.Aside>

      <Modal
        opened={image !== null}
        onClose={() => setImage(null)}
        closeButtonProps={{ 'aria-label': TEXT.close }}
        title={image?.name}
        size="lg"
        centered
      >
        {image && <Image src={image.url} alt={image.name} radius="md" />}
      </Modal>

      <Modal
        opened={voice}
        onClose={() => setVoice(false)}
        closeButtonProps={{ 'aria-label': TEXT.close }}
        title={TEXT.voiceTitle}
        centered
      >
        <Stack align="center" gap="md" py="md">
          <Box className={classes.orb} aria-hidden />
          <Text fw={500}>{TEXT.voiceListening}</Text>
          <Text size="sm" c="dimmed" ta="center">
            {TEXT.voiceNote}
          </Text>
          <Button data-autofocus onClick={() => setVoice(false)}>
            {TEXT.voiceEnd}
          </Button>
        </Stack>
      </Modal>
    </AppShell>
  );
}

/** An AI chat: a sidebar of assistants and chats, a model switcher, answers that stream with sources, versions, and a prompt box with tools and voice */
export function ChatAssistant(props: ChatAssistantProps) {
  return (
    <ChatAssistantTheme>
      <CodeHighlightAdapterProvider adapter={shikiAdapter}>
        <App {...props} />
      </CodeHighlightAdapterProvider>
    </ChatAssistantTheme>
  );
}
