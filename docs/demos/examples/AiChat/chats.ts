import type { ChatMessagePart } from 'mantine-chat';
import { type AnswerScript, SCRIPTS, type ToolCall } from './answers';
import type { Chat, ChatNode } from './tree';

export const ASSISTANT = { id: 'assistant', name: 'Assistant' };

/** A tool step as it starts: its title changes once it is done */
export const toolPart = ({ running, input }: ToolCall) =>
  ({ type: 'tool', name: 'web_search', title: running, state: 'running', input }) as const;

/** The parts of an answer once its stream has ended */
export function finishedParts(script: AnswerScript, version = 0): ChatMessagePart[] {
  const { tool, artifact } = script;

  return [
    { type: 'reasoning', text: script.reasoning, state: 'done', duration: script.seconds },
    ...(tool
      ? [{ ...toolPart(tool), title: tool.done, state: 'done', output: tool.output } as const]
      : []),
    { type: 'text', text: script.versions[version] },
    ...(artifact ? [{ type: 'data-artifact', data: artifact } as const] : []),
  ];
}

const prompt = (id: string, parentId: string | null, text: string, at: string): ChatNode => ({
  id,
  parentId,
  role: 'user',
  createdAt: at,
  parts: [{ type: 'text', text }],
});

const answer = (id: string, parentId: string, parts: ChatMessagePart[], at: string): ChatNode => ({
  id,
  parentId,
  role: 'assistant',
  author: ASSISTANT,
  createdAt: at,
  parts,
});

const text = (value: string): ChatMessagePart[] => [{ type: 'text', text: value }];

const [brief, notes, dedupe, weekend] = SCRIPTS;

/** The chat history; the notes chat has an answer that was retried and a prompt that was edited */
export const seedChats: Chat[] = [
  {
    id: 'notes',
    title: 'Note-taking methods compared',
    day: 0,
    picked: {},
    nodes: [
      prompt('notes-1', null, 'Compare note-taking methods', '2026-11-13T09:40:00Z'),
      answer('notes-2', 'notes-1', finishedParts(notes, 1), '2026-11-13T09:40:10Z'),
      answer('notes-3', 'notes-1', finishedParts(notes), '2026-11-13T09:41:00Z'),
      prompt('notes-4', 'notes-3', 'Which one is best for meetings?', '2026-11-13T09:43:00Z'),
      prompt('notes-5', 'notes-3', 'Which one is fastest in a meeting?', '2026-11-13T09:44:00Z'),
      answer(
        'notes-6',
        'notes-4',
        text('An **outline**. It follows the agenda, so you can find a decision later.'),
        '2026-11-13T09:43:05Z'
      ),
      answer(
        'notes-7',
        'notes-5',
        text(
          'An **outline**: you only write a heading for each agenda item and indent what is said under it. Mark decisions with a `!` so they are easy to find afterwards.'
        ),
        '2026-11-13T09:44:05Z'
      ),
    ],
  },
  {
    id: 'brief',
    title: 'Project brief for a help center',
    day: 0,
    picked: {},
    nodes: [
      prompt('brief-1', null, 'Draft a project brief', '2026-11-13T08:10:00Z'),
      answer('brief-2', 'brief-1', finishedParts(brief), '2026-11-13T08:10:12Z'),
    ],
  },
  {
    id: 'dedupe',
    title: 'Remove duplicates from a list',
    day: 1,
    picked: {},
    nodes: [
      prompt('dedupe-1', null, 'Write a function that removes duplicates', '2026-11-12T16:20:00Z'),
      answer('dedupe-2', 'dedupe-1', finishedParts(dedupe), '2026-11-12T16:20:08Z'),
    ],
  },
  {
    id: 'weekend',
    title: 'Weekend in the mountains',
    day: 1,
    picked: {},
    nodes: [
      prompt('weekend-1', null, 'Plan a weekend in the mountains', '2026-11-12T11:05:00Z'),
      answer('weekend-2', 'weekend-1', finishedParts(weekend), '2026-11-12T11:05:09Z'),
    ],
  },
  {
    id: 'email',
    title: 'Polite reminder about an unpaid invoice',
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

I hope you are well. Invoice 1042 for $1,850 was due on October 26, and I do not see a payment yet. Could you let me know when to expect it?

If it is already on its way, thank you, and please ignore this note.

Best,
Sam`),
        '2026-11-09T14:00:06Z'
      ),
    ],
  },
  {
    id: 'sourdough',
    title: 'Sourdough starter that will not rise',
    day: 2,
    picked: {},
    nodes: [
      prompt(
        'sourdough-1',
        null,
        'My sourdough starter is not rising. Why?',
        '2026-11-08T19:30:00Z'
      ),
      answer(
        'sourdough-2',
        'sourdough-1',
        text(`The usual causes, most likely first:

1. **It is cold.** Below 70°F a starter slows down a lot. Keep it somewhere near 78°F.
2. **It is hungry.** Feed it equal weights of starter, flour and water twice a day.
3. **It is young.** A new starter often goes quiet between days 4 and 7, then picks up.

Give it three days of regular feeding in a warm spot before you start over.`),
        '2026-11-08T19:30:07Z'
      ),
    ],
  },
];
