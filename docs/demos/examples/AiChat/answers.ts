const FENCE = '```';

export interface Artifact {
  id: string;
  title: string;
  kind: 'document' | 'code';

  /** Language of a code artifact, for the highlighter */
  language?: string;
  content: string;
}

export interface ToolCall {
  /** While it runs, and once it is done */
  running: string;
  done: string;
  input: unknown;
  output: unknown;
}

/** What the fake stream writes for one answer */
export interface AnswerScript {
  /** A prompt that matches gets this answer */
  match: RegExp;
  reasoning: string;

  /** Seconds the label says the reasoning took */
  seconds: number;
  tool?: ToolCall;

  /** The answer, and what Retry writes instead */
  versions: string[];
  artifact?: Artifact;
}

const BRIEF = `# Project brief: customer help center

## Goal

Replace the PDF handbook with a searchable help center, so customers find answers without writing to support.

## Why now

- Support answers the same 20 questions every week
- The handbook is out of date two weeks after each release
- New customers ask for a place to look things up

## Scope

1. Move the 60 most-read handbook pages into articles
2. Add search with typo tolerance
3. Add a "Was this helpful?" vote to every article

Out of scope: a community forum and translated articles.

## Milestones

| Milestone | Owner | Date |
| --- | --- | --- |
| Outline approved | Product | March 3 |
| First 20 articles | Support | March 24 |
| Search live | Engineering | April 14 |
| Launch | Everyone | May 5 |

## Risks

- **Stale articles.** Each article needs an owner and a review date.
- **Search quality.** Test with real questions from the support inbox before launch.
`;

const DEDUPE = `/** Returns the items of a list without duplicates, in their first order */
export function unique<T>(items: T[], key: (item: T) => unknown = (item) => item): T[] {
  const seen = new Set<unknown>();

  return items.filter((item) => {
    const id = key(item);

    if (seen.has(id)) {
      return false;
    }

    seen.add(id);
    return true;
  });
}

unique([3, 1, 3, 2, 1]); // [3, 1, 2]
unique(users, (user) => user.email);
`;

export const SCRIPTS: AnswerScript[] = [
  {
    match: /brief/i,
    reasoning:
      'A brief needs a goal, the reason for it, what is in and out of scope, dates and risks. No project was named, so pick a common one and say so. Keep it to one page and put it in a document that can be edited.',
    seconds: 8,
    versions: [
      `I wrote a one-page brief for a **customer help center**, since no project was named. It has the goal, the scope, four milestones and the risks.

Tell me the real project and the dates, and I will rewrite it.`,
      `Here is a shorter take on the brief. Swap in your own project, owners and dates.`,
    ],
    artifact: { id: 'brief', title: 'Project brief', kind: 'document', content: BRIEF },
  },
  {
    match: /note/i,
    reasoning:
      'Three methods are worth comparing: Cornell, outlining and mapping. Look up how each one is described, then compare them on the same points: how they work, what they suit and what they cost in time.',
    seconds: 6,
    tool: {
      running: 'Searching the web',
      done: 'Searched the web',
      input: { query: 'Cornell vs outline vs mind map note-taking comparison' },
      output: [
        'The Cornell note-taking system: cues, notes and a summary',
        'Outlining: headings and indented points',
        'Mind maps: a central idea with branches',
      ],
    },
    versions: [
      `## Three ways to take notes

Each method suits a different kind of material.

### How they work

- **Cornell** splits the page into notes, cues in the margin and a summary at the bottom
- **Outline** indents points under headings, in the order they are said
- **Mind map** starts with one idea in the middle and branches out

### Side by side

| Method | Best for | Review | Setup |
| --- | --- | --- | --- |
| Cornell | Lectures and reading | Strong: the cues are questions to test yourself with | A ruled page |
| Outline | Talks with a clear order | Fair | None |
| Mind map | Ideas and planning | Weak for details | None |

### Which one to pick

1. For an exam, use **Cornell**: covering the notes and answering the cues is practice.
2. For a meeting, use an **outline**: it is the fastest to write.
3. For a plan with no order yet, use a **mind map**.

Whichever you choose, write the summary within a day. That is where most of the learning happens.`,
      `**Short version:** use Cornell notes to study, an outline to keep up with a meeting, and a mind map to plan.

| Method | Use it for |
| --- | --- |
| Cornell | Studying |
| Outline | Meetings |
| Mind map | Planning |`,
    ],
  },
  {
    match: /duplicate|function|code/i,
    reasoning:
      'A Set gives one pass over the list and keeps the first order. Objects need a key, so take an optional function for it. Show the short form in the answer and put the full file in a code panel.',
    seconds: 4,
    versions: [
      `For plain values, a \`Set\` does it in one line:

${FENCE}tsx
const unique = [...new Set(items)];
${FENCE}

That compares objects by identity, so two users with the same email both stay. The file below takes a \`key\` function for that case and keeps the first of each.

- Runs in one pass, \`O(n)\`
- Keeps the original order
- Leaves the input list as it was`,
      `Use \`filter\` with a \`Set\` of the keys you have seen:

${FENCE}tsx
const seen = new Set();
const unique = items.filter((item) => !seen.has(item.id) && seen.add(item.id));
${FENCE}

The file below is the same idea with types and a \`key\` function.`,
    ],
    artifact: { id: 'dedupe', title: 'unique.ts', kind: 'code', language: 'tsx', content: DEDUPE },
  },
  {
    match: /weekend|trip|plan/i,
    reasoning:
      'Two days, so one long hike and one easy day. Check what is open this season, then give a plan by day with times and a short packing list.',
    seconds: 5,
    tool: {
      running: 'Searching the web',
      done: 'Searched the web',
      input: { query: 'mountain town weekend itinerary hikes open this season' },
      output: [
        'Lake loop trail: 5 miles, open, moderate',
        'Ridge overlook: 2 miles, open, easy',
        'Hot springs: open daily, 9 AM to 9 PM',
      ],
    },
    versions: [
      `## A weekend in the mountains

### Saturday

1. **8:00 AM** Breakfast in town, then drive to the trailhead
2. **9:30 AM** Lake loop, 5 miles; lunch at the lake
3. **3:00 PM** Hot springs
4. **6:30 PM** Dinner in town

### Sunday

1. **9:00 AM** Ridge overlook, 2 miles, for the view
2. **11:30 AM** Coffee and the farmers market
3. **1:00 PM** Drive home before the traffic

### Pack

- Layers: mornings are cold
- 2 liters of water each
- Sunscreen and a hat
- A swimsuit for the springs

Check the trail report the night before. Conditions change fast.`,
      `**Saturday:** the 5-mile lake loop in the morning, hot springs in the afternoon.

**Sunday:** the short ridge overlook, the farmers market, and home by early afternoon.

Bring layers, water and a swimsuit.`,
    ],
  },
];

/** Any other prompt */
export const FALLBACK: AnswerScript = {
  match: /./,
  reasoning:
    'The question is open, so give a short direct answer first, then the steps, and offer to go deeper.',
  seconds: 3,
  versions: [
    `Here is how I would approach it.

1. **Say what done looks like.** One sentence is enough.
2. **List what you already know** and what is still open.
3. **Take the smallest next step** and look at the result before the next one.

This demo writes a few fixed answers. Try one of the suggestions in a new chat to see reasoning, a tool step, a table, code and a document panel.`,
    `In short: write down the goal, list what is open, and take one small step at a time.

This demo writes a few fixed answers; a new chat has suggestions that show more.`,
  ],
};

/** A prompt with this word gets an answer that breaks off with an error */
export const FAILS = /\bfail/i;

export function findScript(prompt: string): AnswerScript {
  return SCRIPTS.find((script) => script.match.test(prompt)) ?? FALLBACK;
}
