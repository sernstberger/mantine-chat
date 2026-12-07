import { useCallbackRef } from '@mantine/hooks';
import type { ChatMessagePart } from 'mantine-chat';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FAILS, findScript } from './answers';
import { ASSISTANT, seedChats, toolPart } from './chats';
import {
  addNodes,
  changeNode,
  type Chat,
  type ChatNode,
  type ChatView,
  stepVersion,
  thread,
  versionsOf,
} from './tree';

const TOKEN_MS = 28;
const PAUSE_MS = 500;
const LATENCY_MS = 250;
const TOOL_MS = 1100;
const TOKENS_BEFORE_FAILURE = 10;
const TITLE_LENGTH = 48;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const textOf = (node?: ChatNode) =>
  node?.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join(' ') ?? '';

const fileParts = (files: File[]): ChatMessagePart[] =>
  files.map((file) => ({
    type: 'file',
    name: file.name,
    size: file.size,
    mediaType: file.type,
    url: URL.createObjectURL(file),
  }));

/** The chats, the open one and the fake stream that writes its answers. A real app sends the prompt to its server instead */
export function useChats() {
  const [chats, setChats] = useState(seedChats);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const run = useRef(0);
  const ids = useRef(0);
  const nextId = (prefix: string) => `${prefix}-new-${++ids.current}`;
  const active = chats.find((chat) => chat.id === activeId) ?? null;
  const messages = useMemo(() => (active ? thread(active) : []), [active]);

  useEffect(
    () => () => {
      run.current = -1;
    },
    []
  );

  const changeChat = (chatId: string, change: (chat: Chat) => Chat) =>
    setChats((all) => all.map((chat) => (chat.id === chatId ? change(chat) : chat)));

  /** Writes the answer `nodeId` from the start: reasoning, a tool step, the text token by token, then the artifact */
  const write = async (
    chatId: string,
    nodeId: string,
    prompt: string,
    version = 0,
    late?: ChatNode
  ) => {
    const script = findScript(prompt);
    const answerText = script.versions[version % script.versions.length];
    const fails = FAILS.test(prompt);
    const current = ++run.current;
    const stopped = () => run.current !== current;
    const update = (change: (node: ChatNode) => ChatNode) =>
      changeChat(chatId, (chat) => changeNode(chat, nodeId, change));
    const setParts = (change: (parts: ChatMessagePart[]) => ChatMessagePart[]) =>
      update((node) => ({ ...node, parts: change(node.parts) }));
    const replaceLast = (part: ChatMessagePart) =>
      setParts((parts) => [...parts.slice(0, -1), part]);
    /** Resolves to `false` when the stream was stopped */
    const type = async (text: string, show: (text: string) => void, limit = Infinity) => {
      const tokens = text.match(/\S+\s*/g)!;

      for (let count = 1; count <= Math.min(tokens.length, limit); count += 1) {
        await sleep(TOKEN_MS);

        if (stopped()) {
          return false;
        }

        show(tokens.slice(0, count).join(''));
      }

      return true;
    };

    setStreaming(true);

    if (late) {
      await sleep(LATENCY_MS);

      if (stopped()) {
        return;
      }

      changeChat(chatId, (chat) => addNodes(chat, [late]));
    }

    update((node) => ({ ...node, status: 'streaming', parts: [] }));
    await sleep(PAUSE_MS);

    if (stopped()) {
      return;
    }

    setParts(() => [{ type: 'reasoning', text: '', state: 'streaming' }]);
    const thought = await type(script.reasoning, (text) =>
      replaceLast({ type: 'reasoning', text, state: 'streaming' })
    );

    if (!thought) {
      return;
    }

    replaceLast({
      type: 'reasoning',
      text: script.reasoning,
      state: 'done',
      duration: script.seconds,
    });

    if (script.tool) {
      const step = toolPart(script.tool);
      setParts((parts) => [...parts, step]);
      await sleep(TOOL_MS);

      if (stopped()) {
        return;
      }

      replaceLast({ ...step, title: script.tool.done, state: 'done', output: script.tool.output });
    }

    setParts((parts) => [...parts, { type: 'text', text: '' }]);
    const written = await type(
      answerText,
      (text) => replaceLast({ type: 'text', text }),
      fails ? TOKENS_BEFORE_FAILURE : undefined
    );

    if (!written) {
      return;
    }

    const { artifact } = script;
    update((node) => ({
      ...node,
      status: fails ? 'error' : 'sent',
      parts:
        artifact && !fails
          ? [...node.parts, { type: 'data-artifact', data: artifact }]
          : node.parts,
    }));
    setStreaming(false);
  };

  const stop = useCallbackRef(() => {
    run.current += 1;
    setStreaming(false);
    setChats((all) =>
      all.map((chat) => ({
        ...chat,
        nodes: chat.nodes.map((node) =>
          node.status === 'streaming'
            ? {
                ...node,
                status: 'cancelled',
                parts: node.parts
                  .filter((part) => !(part.type === 'tool' && part.state === 'running'))
                  .map((part) => (part.type === 'reasoning' ? { ...part, state: 'done' } : part)),
              }
            : node
        ),
      }))
    );
  });

  /**
   * Adds an empty answer after the prompt `parentId` and starts to write it; each version of an
   * answer differs. After a new prompt the answer comes `late`, as it does from a server:
   * `MessageList` scrolls to a prompt only while it is the newest message
   */
  const answer = (chat: Chat, parentId: string, prompt: string, late = false): Chat => {
    const node: ChatNode = {
      id: nextId('answer'),
      parentId,
      role: 'assistant',
      author: ASSISTANT,
      createdAt: new Date(),
      status: 'streaming',
      parts: [],
    };
    void write(
      chat.id,
      node.id,
      prompt,
      versionsOf(chat, parentId).length,
      late ? node : undefined
    );
    return late ? chat : addNodes(chat, [node]);
  };

  /** Adds a prompt after `parentId`, as a new version when one is there already, and its answer */
  const ask = (chat: Chat, parentId: string | null, parts: ChatMessagePart[]): Chat => {
    const prompt: ChatNode = {
      id: nextId('prompt'),
      parentId,
      role: 'user',
      createdAt: new Date(),
      parts,
    };
    return answer(addNodes(chat, [prompt]), prompt.id, textOf(prompt), true);
  };

  const put = (chat: Chat) =>
    setChats((all) =>
      all.some(({ id }) => id === chat.id)
        ? all.map((item) => (item.id === chat.id ? chat : item))
        : [chat, ...all]
    );

  const send = useCallbackRef((text: string, files: File[] = []) => {
    const parts: ChatMessagePart[] = [
      ...fileParts(files),
      ...(text ? [{ type: 'text', text } as const] : []),
    ];
    const chat: Chat = active ?? {
      id: nextId('chat'),
      title: (text || files[0].name).slice(0, TITLE_LENGTH),
      day: 0,
      nodes: [],
      picked: {},
    };
    put(ask(chat, messages.at(-1)?.nodeId ?? null, parts));
    setActiveId(chat.id);
  });

  /** A new version of the answer, next to the one that is there */
  const retry = useCallbackRef((message: ChatView) => {
    const prompt = active!.nodes.find(({ id }) => id === message.parentId);
    put(answer(active!, message.parentId!, textOf(prompt)));
  });

  /** Writes a failed answer again, in place; this time it does not fail */
  const rewrite = useCallbackRef((message: ChatView) => {
    const prompt = active!.nodes.find(({ id }) => id === message.parentId);
    void write(active!.id, message.nodeId, textOf(prompt).replace(FAILS, ''));
  });

  /** A new version of the prompt with the new text, and an answer to it */
  const edit = useCallbackRef((message: ChatView, text: string) => {
    const files = message.parts.filter((part) => part.type === 'file');
    put(ask(active!, message.parentId, [...files, { type: 'text', text }]));
  });

  const step = useCallbackRef((message: ChatView, by: number) =>
    changeChat(active!.id, (chat) => stepVersion(chat, message, by))
  );

  const rate = useCallbackRef((message: ChatView, feedback: 'up' | 'down') =>
    changeChat(active!.id, (chat) =>
      changeNode(chat, message.nodeId, (node) => ({
        ...node,
        feedback: node.feedback === feedback ? undefined : feedback,
      }))
    )
  );

  const open = (id: string | null) => {
    if (streaming) {
      stop();
    }

    setActiveId(id);
  };

  const rename = (id: string, title: string) => changeChat(id, (chat) => ({ ...chat, title }));

  const remove = (id: string) => {
    if (id === activeId) {
      open(null);
    }

    setChats((all) => all.filter((chat) => chat.id !== id));
  };

  return {
    chats,
    active,
    messages,
    streaming,
    send,
    stop,
    retry,
    rewrite,
    edit,
    step,
    rate,
    open,
    rename,
    remove,
  };
}

export type Chats = ReturnType<typeof useChats>;
