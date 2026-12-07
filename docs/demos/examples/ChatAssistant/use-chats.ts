import { useCallbackRef } from '@mantine/hooks';
import type { ChatMessagePart } from 'mantine-chat';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addNodes, changeNode, stepVersion, thread, versionsOf } from '../AiChat/tree';
import { FAILS, findScript } from './answers';
import {
  ASSISTANT,
  type AssistantChat,
  type AssistantNode,
  type AssistantView,
  imagePart,
  searchPart,
  seedChats,
} from './chats';
import { MODELS, type ToolId } from './text';

const TOKEN_MS = 28;
const PAUSE_MS = 500;
const SEARCH_MS = 1100;
const TOKENS_BEFORE_FAILURE = 10;
const TITLE_LENGTH = 48;
const REASONING_MODEL = MODELS[2].id;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const textOf = (node?: AssistantNode) =>
  node?.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join(' ') ?? '';

const fileParts = (files: File[]): ChatMessagePart[] =>
  files.map((file) => ({
    type: 'file',
    name: file.name,
    size: file.size,
    mediaType: file.type,
    url: URL.createObjectURL(file),
  }));

export interface SendOptions {
  files?: File[];
  tools?: ToolId[];
  model: string;
  temporary?: boolean;
}

/** The chats, the open one and the fake stream that writes its answers. A real app sends the prompt to its server instead */
export function useChats() {
  const [chats, setChats] = useState(seedChats);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState(false);
  const run = useRef(0);
  const ids = useRef(0);
  const nextId = (prefix: string) => `${prefix}-new-${++ids.current}`;
  const active = chats.find((chat) => chat.id === activeId) ?? null;
  const messages = useMemo(() => (active ? (thread(active) as AssistantView[]) : []), [active]);

  useEffect(
    () => () => {
      run.current = -1;
    },
    []
  );

  const changeChat = (chatId: string, change: (chat: AssistantChat) => AssistantChat) =>
    setChats((all) => all.map((chat) => (chat.id === chatId ? change(chat) : chat)));

  /** Writes the answer `node` from the start: reasoning, a web search and its sources, the text token by token, then the image */
  const write = async (chatId: string, node: AssistantNode, prompt: AssistantNode, version = 0) => {
    const words = textOf(prompt);
    const script = findScript(words, prompt.tools);
    const answerText = script.versions[version % script.versions.length];
    const fails = FAILS.test(words) && version === 0;
    const current = ++run.current;
    const stopped = () => run.current !== current;
    const update = (change: (node: AssistantNode) => AssistantNode) =>
      changeChat(chatId, (chat) => ({ ...chat, ...changeNode(chat, node.id, change) }));
    const setParts = (change: (parts: ChatMessagePart[]) => ChatMessagePart[]) =>
      update((item) => ({ ...item, parts: change(item.parts) }));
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
    update((item) => ({ ...item, status: 'streaming', parts: [] }));
    await sleep(PAUSE_MS);

    if (stopped()) {
      return;
    }

    if (node.model === REASONING_MODEL) {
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
    }

    if (script.sources) {
      setParts((parts) => [...parts, searchPart('running')]);
      await sleep(SEARCH_MS);

      if (stopped()) {
        return;
      }

      replaceLast(searchPart('done'));
      setParts((parts) => [...parts, { type: 'data-sources', data: script.sources }]);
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

    const image = prompt.tools?.includes('image') && !fails;
    update((item) => ({
      ...item,
      status: fails ? 'error' : 'sent',
      parts: image ? [...item.parts, imagePart(words, version)] : item.parts,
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

  /** Adds an empty answer by `model` after `prompt` and starts to write it; each version of an answer differs */
  const answer = (chat: AssistantChat, prompt: AssistantNode, model: string): AssistantChat => {
    const node: AssistantNode = {
      id: nextId('answer'),
      parentId: prompt.id,
      role: 'assistant',
      author: ASSISTANT,
      createdAt: new Date(),
      status: 'streaming',
      model,
      parts: [],
    };
    void write(chat.id, node, prompt, versionsOf(chat, prompt.id).length);
    return { ...chat, ...addNodes(chat, [node]) };
  };

  /** Adds a prompt after `parentId`, as a new version when one is there already, and its answer */
  const ask = (
    chat: AssistantChat,
    parentId: string | null,
    parts: ChatMessagePart[],
    model: string,
    tools?: ToolId[]
  ): AssistantChat => {
    const prompt: AssistantNode = {
      id: nextId('prompt'),
      parentId,
      role: 'user',
      createdAt: new Date(),
      tools,
      parts,
    };
    return answer({ ...chat, ...addNodes(chat, [prompt]) }, prompt, model);
  };

  const put = (chat: AssistantChat) =>
    setChats((all) =>
      all.some(({ id }) => id === chat.id)
        ? all.map((item) => (item.id === chat.id ? chat : item))
        : [chat, ...all]
    );

  const send = useCallbackRef((text: string, options: SendOptions) => {
    const { files = [], tools, model, temporary } = options;
    const parts: ChatMessagePart[] = [
      ...fileParts(files),
      ...(text ? [{ type: 'text', text } as const] : []),
    ];
    const chat: AssistantChat = active ?? {
      id: nextId('chat'),
      title: (text || files[0].name).slice(0, TITLE_LENGTH),
      day: 0,
      nodes: [],
      picked: {},
      temporary,
    };
    put(ask(chat, messages.at(-1)?.nodeId ?? null, parts, model, tools));
    setActiveId(chat.id);
  });

  const promptOf = (message: AssistantView) =>
    active!.nodes.find(({ id }) => id === message.parentId)!;

  /** A new version of the answer by `model`, next to the one that is there */
  const retry = useCallbackRef((message: AssistantView, model: string) =>
    put(answer(active!, promptOf(message), model))
  );

  /** Writes a failed answer again, in place; this time it does not fail */
  const rewrite = useCallbackRef((message: AssistantView) => {
    const node = active!.nodes.find(({ id }) => id === message.nodeId)!;
    void write(active!.id, node, promptOf(message), 1);
  });

  /** A new version of the prompt with the new text, and an answer to it */
  const edit = useCallbackRef((message: AssistantView, text: string, model: string) => {
    const files = message.parts.filter((part) => part.type === 'file');
    put(ask(active!, message.parentId, [...files, { type: 'text', text }], model, message.tools));
  });

  const step = useCallbackRef((message: AssistantView, by: number) =>
    changeChat(active!.id, (chat) => ({ ...chat, ...stepVersion(chat, message, by) }))
  );

  const rate = useCallbackRef((message: AssistantView, feedback: 'up' | 'down') =>
    changeChat(active!.id, (chat) => ({
      ...chat,
      ...changeNode(chat, message.nodeId, (node) => ({
        ...node,
        feedback: node.feedback === feedback ? undefined : feedback,
      })),
    }))
  );

  const open = (id: string | null) => {
    if (streaming) {
      stop();
    }

    setChats((all) => all.filter((chat) => !chat.temporary || chat.id === id));
    setActiveId(id);
  };

  const rename = (id: string, title: string) => changeChat(id, (chat) => ({ ...chat, title }));

  const remove = (id: string) => {
    if (id === activeId) {
      open(null);
    }

    setChats((all) => all.filter((chat) => chat.id !== id));
  };

  const archive = (id: string) => {
    if (id === activeId) {
      open(null);
    }

    changeChat(id, (chat) => ({ ...chat, archived: true }));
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
    archive,
  };
}

export type Chats = ReturnType<typeof useChats>;
