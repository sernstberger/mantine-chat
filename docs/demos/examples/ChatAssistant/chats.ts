import type { ChatDataPart, ChatMessagePart } from 'mantine-chat';
import type { Chat, ChatNode, ChatView } from '../AiChat/tree';
import { type AnswerScript, drawImage, SCRIPTS, type Source } from './answers';
import { MODELS, TEXT, type ToolId } from './text';

export const ASSISTANT = { id: 'assistant', name: TEXT.assistant };

/** The sources of an answer, a part of its own that comes with the search, before the text that cites it */
export type SourcesPart = ChatDataPart<'sources', Source[]>;

export interface AssistantNode extends ChatNode {
  /** `id` of the model that wrote an answer */
  model?: string;

  /** The tools a prompt was sent with */
  tools?: ToolId[];
}

export type AssistantView = ChatView & AssistantNode;

export interface AssistantChat extends Chat {
  nodes: AssistantNode[];

  /** Not in the history, and gone when another chat opens */
  temporary?: boolean;
  archived?: boolean;
}

export const searchPart = (state: 'running' | 'done') =>
  ({
    type: 'tool',
    name: 'web_search',
    title: state === 'done' ? TEXT.searched : TEXT.searching,
    state,
  }) as const;

export const imagePart = (prompt: string, version: number) =>
  ({
    type: 'file',
    name: TEXT.imageName(prompt),
    url: drawImage(version),
    mediaType: 'image/svg+xml',
  }) as const;

export interface AnswerOptions {
  /** The model reasons first */
  reasons?: boolean;

  /** The prompt of an image to draw */
  image?: string;
  version?: number;
}

/** The parts of an answer once its stream has ended */
export function finishedParts(
  script: AnswerScript,
  { reasons, image, version = 0 }: AnswerOptions = {}
): ChatMessagePart[] {
  const { sources } = script;

  return [
    ...(reasons
      ? [
          {
            type: 'reasoning',
            text: script.reasoning,
            state: 'done',
            duration: script.seconds,
          } as const,
        ]
      : []),
    ...(sources
      ? [searchPart('done'), { type: 'data-sources', data: sources } satisfies SourcesPart]
      : []),
    { type: 'text', text: script.versions[version % script.versions.length] },
    ...(image === undefined ? [] : [imagePart(image, version)]),
  ];
}

const prompt = (id: string, parentId: string | null, text: string, at: string): AssistantNode => ({
  id,
  parentId,
  role: 'user',
  createdAt: at,
  parts: [{ type: 'text', text }],
});

const answer = (
  id: string,
  parentId: string,
  parts: ChatMessagePart[],
  at: string,
  model = MODELS[0].id
): AssistantNode => ({
  id,
  parentId,
  role: 'assistant',
  author: ASSISTANT,
  createdAt: at,
  model,
  parts,
});

const text = (value: string): ChatMessagePart[] => [{ type: 'text', text: value }];

const [plants, , sales, names] = SCRIPTS;

/** The chat history; the houseplants chat has sources and an answer that was tried again */
export const seedChats: AssistantChat[] = [
  {
    id: 'plants',
    title: 'Houseplants for beginners',
    day: 0,
    picked: {},
    nodes: [
      prompt('plants-1', null, 'Which houseplants are good for beginners?', '2026-11-13T09:40:00Z'),
      answer('plants-2', 'plants-1', finishedParts(plants, { version: 1 }), '2026-11-13T09:40:10Z'),
      answer(
        'plants-3',
        'plants-1',
        finishedParts(plants, { reasons: true }),
        '2026-11-13T09:41:00Z',
        MODELS[2].id
      ),
    ],
  },
  {
    id: 'sales',
    title: 'Monthly sales trends',
    day: 0,
    picked: {},
    nodes: [
      prompt(
        'sales-1',
        null,
        'Analyze monthly sales data and point out the trends',
        '2026-11-13T08:10:00Z'
      ),
      answer('sales-2', 'sales-1', finishedParts(sales), '2026-11-13T08:10:12Z'),
    ],
  },
  {
    id: 'bakery',
    title: 'Names for a bakery',
    day: 1,
    picked: {},
    nodes: [
      prompt(
        'bakery-1',
        null,
        'Brainstorm names for a neighborhood bakery',
        '2026-11-12T16:20:00Z'
      ),
      answer('bakery-2', 'bakery-1', finishedParts(names), '2026-11-12T16:20:08Z'),
    ],
  },
  {
    id: 'lighthouse',
    title: 'Lighthouse in watercolor',
    day: 1,
    picked: {},
    nodes: [
      prompt('lighthouse-1', null, 'A lighthouse at dusk, in watercolor', '2026-11-12T11:05:00Z'),
      answer(
        'lighthouse-2',
        'lighthouse-1',
        [
          { type: 'text', text: 'Here is the image. Tell me what to change.' },
          imagePart('A lighthouse at dusk, in watercolor', 0),
        ],
        '2026-11-12T11:05:09Z'
      ),
    ],
  },
  {
    id: 'email',
    title: 'Reminder about an unpaid invoice',
    day: 2,
    picked: {},
    nodes: [
      prompt(
        'email-1',
        null,
        'Write a short, polite reminder about an invoice that is two weeks late.',
        '2026-11-09T14:00:00Z'
      ),
      answer(
        'email-2',
        'email-1',
        text(`**Subject:** Invoice 1042 is past due

Hi Dana,

Invoice 1042 for $1,850 was due on October 26, and I do not see a payment yet. Could you let me know when to expect it?

If it is already on its way, thank you, and please ignore this note.

Best,
Sam`),
        '2026-11-09T14:00:06Z',
        MODELS[1].id
      ),
    ],
  },
  {
    id: 'knots',
    title: 'Knots for a camping tarp',
    day: 2,
    picked: {},
    nodes: [
      prompt('knots-1', null, 'Which knots do I need to hang a tarp?', '2026-11-08T19:30:00Z'),
      answer(
        'knots-2',
        'knots-1',
        text(`Two knots do the whole job:

1. **Bowline**: a fixed loop around the first tree. It never slips and unties easily.
2. **Taut-line hitch**: on the second tree and on each guy line. It slides to tighten, then holds.

Run the ridge line first, then stake out the corners.`),
        '2026-11-08T19:30:07Z'
      ),
    ],
  },
];
