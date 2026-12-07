import type { ChatConversation, ChatMessage } from 'mantine-chat';

/** A message of a chat; messages with the same parent are versions of one another */
export interface ChatNode extends ChatMessage {
  /** The message this one follows; `null` for the first prompt */
  parentId: string | null;
  feedback?: 'up' | 'down';
}

/** A node as the list shows it, with its place among its versions */
export interface ChatView extends ChatNode {
  /** `id` of the node; `id` itself is shared by all versions, so the list keeps one item, and focus, when the version changes */
  nodeId: string;

  /** From 1 */
  version: number;
  versions: number;
}

export interface Chat extends ChatConversation {
  /** Index of `TEXT.days` */
  day: number;
  nodes: ChatNode[];

  /** The version that shows after each message, by the `id` of that message; the newest one by default */
  picked: Record<string, string>;
}

const ROOT = 'root';
const key = (parentId: string | null) => parentId ?? ROOT;

export const versionsOf = (chat: Chat, parentId: string | null) =>
  chat.nodes.filter((node) => node.parentId === parentId);

const views = new WeakMap<ChatNode, ChatView>();

/** The same object for the same node and place, so `MessageList` renders only what changed */
function view(node: ChatNode, siblings: ChatNode[]): ChatView {
  const version = siblings.indexOf(node) + 1;
  const cached = views.get(node);

  if (cached && cached.version === version && cached.versions === siblings.length) {
    return cached;
  }

  const created = {
    ...node,
    id: siblings[0].id,
    nodeId: node.id,
    version,
    versions: siblings.length,
  };
  views.set(node, created);
  return created;
}

/** The messages that show: from the first prompt down, the picked version at each step */
export function thread(chat: Chat): ChatView[] {
  const messages: ChatView[] = [];
  let parentId: string | null = null;

  for (;;) {
    const siblings = versionsOf(chat, parentId);
    const node = siblings.find(({ id }) => id === chat.picked[key(parentId)]) ?? siblings.at(-1);

    if (!node) {
      return messages;
    }

    messages.push(view(node, siblings));
    parentId = node.id;
  }
}

export const addNodes = (chat: Chat, nodes: ChatNode[]): Chat => ({
  ...chat,
  nodes: [...chat.nodes, ...nodes],
  picked: { ...chat.picked, [key(nodes[0].parentId)]: nodes[0].id },
});

export const changeNode = (
  chat: Chat,
  nodeId: string,
  change: (node: ChatNode) => ChatNode
): Chat => ({
  ...chat,
  nodes: chat.nodes.map((node) => (node.id === nodeId ? change(node) : node)),
});

/** Shows the version before (-1) or after (1) the one that shows now */
export function stepVersion(chat: Chat, { nodeId, parentId }: ChatView, step: number): Chat {
  const siblings = versionsOf(chat, parentId);
  const next = siblings[siblings.findIndex(({ id }) => id === nodeId) + step];
  return next ? { ...chat, picked: { ...chat.picked, [key(parentId)]: next.id } } : chat;
}
