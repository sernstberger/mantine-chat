import type { ToolId } from './text';

export interface Source {
  /** Name of the site, made up */
  site: string;
  title: string;
  url: string;
  snippet: string;
}

/** What the fake stream writes for one answer */
export interface AnswerScript {
  /** A prompt that matches gets this answer */
  match: RegExp;

  /** What the model that reasons thinks first, and the seconds its label says that took */
  reasoning: string;
  seconds: number;

  /** With sources the answer searches the web first; `[1](#source-1)` in the text cites the first */
  query?: string;
  sources?: Source[];

  /** The answer, and what "Try again" writes instead */
  versions: string[];
}

const PLANT_SOURCES: Source[] = [
  {
    site: 'Greenhouse Notes',
    title: 'Ten houseplants that forgive beginners',
    url: 'https://greenhousenotes.example/beginner-houseplants',
    snippet: 'Pothos and snake plants survive weeks of neglect and most light levels.',
  },
  {
    site: 'The Indoor Gardener',
    title: 'How often to water common houseplants',
    url: 'https://indoorgardener.example/watering-guide',
    snippet: 'Let the top inch of soil dry out; overwatering kills more plants than drought.',
  },
  {
    site: 'Leaf & Light',
    title: 'Low-light plants, tested for a year',
    url: 'https://leafandlight.example/low-light-test',
    snippet: 'The ZZ plant kept growing three meters from a north window.',
  },
];

const SEARCH_SOURCES: Source[] = [
  {
    site: 'Field Guide Weekly',
    title: 'What the latest reviews agree on',
    url: 'https://fieldguideweekly.example/roundup',
    snippet: 'Most reviewers reach the same two conclusions, for different reasons.',
  },
  {
    site: 'Plain Answers',
    title: 'A short explainer with the numbers',
    url: 'https://plainanswers.example/explainer',
    snippet: 'The figures behind the headline, with how they were measured.',
  },
];

export const SCRIPTS: AnswerScript[] = [
  {
    match: /plant|garden/i,
    reasoning:
      'The person is new to plants, so the picks should survive missed waterings and poor light. I should check current care guides and cite them.',
    seconds: 7,
    query: 'best houseplants for beginners low light',
    sources: PLANT_SOURCES,
    versions: [
      `Three plants are hard to kill and easy to find:

- **Pothos**: trails from a shelf and tolerates most rooms [1](#source-1)
- **Snake plant**: fine with being forgotten for weeks [1](#source-1)
- **ZZ plant**: grows even far from a window [3](#source-3)

## Watering

Water when the top inch of soil is dry, not on a schedule. Too much water is the usual cause of a dead houseplant [2](#source-2).

Start with one plant, and add a second once the first has made it through a month.`,
      `If you want just one plant, get a **pothos**. It tells you when it is thirsty by drooping, and it recovers within a day of watering [1](#source-1).

Two rules cover most of the care:

1. Water only when the top inch of soil is dry [2](#source-2)
2. Any spot where you can read without a lamp is bright enough [3](#source-3)`,
    ],
  },
  {
    match: /summar/i,
    reasoning:
      'There is no article in the prompt, so I should show the shape of a good summary and ask for the text.',
    seconds: 4,
    versions: [
      `Paste the article and I will summarize it. A summary in five bullets usually covers:

1. **The claim**: what the author wants you to believe
2. **The evidence**: the strongest fact or number behind it
3. **The context**: why it matters now
4. **The limits**: what the article leaves out
5. **The takeaway**: what to do with it

Tell me who the summary is for and I will match the tone.`,
      `Happy to. Paste the text, and tell me:

- **How long** the summary should be
- **Who** will read it

Until then, here is the test I use: a good summary lets someone skip the article and still make the same decision.`,
    ],
  },
  {
    match: /analy|data|sales|trend/i,
    reasoning:
      'Monthly sales: look for growth, seasonality and outliers. A small table makes the trend easy to see.',
    seconds: 9,
    versions: [
      `Here is how I would read a year of monthly sales, with made-up numbers:

| Quarter | Sales | Change |
| --- | --- | --- |
| Q1 | $182,000 | |
| Q2 | $214,000 | +18% |
| Q3 | $201,000 | -6% |
| Q4 | $263,000 | +31% |

## What stands out

- **Growth**: the year ends 45% above where it began
- **Seasonality**: Q3 dips, then Q4 more than makes up for it
- **Risk**: one strong quarter carries the year

Upload a spreadsheet and I will run the same reading on your numbers.`,
      `Three questions find most trends in monthly sales:

1. **Is it growing?** Compare each month with the same month a year earlier, not with the month before.
2. **Is it seasonal?** Look for the same dip or peak in the same months.
3. **What is unusual?** A month far from its neighbors needs a reason: a launch, a discount, an outage.

Share the numbers and I will answer all three.`,
    ],
  },
  {
    match: /brainstorm|idea|name/i,
    reasoning:
      'Names for a bakery: warm, short, easy to say. Offer a few directions, not a long list.',
    seconds: 5,
    versions: [
      `Here are names in three directions:

**Warm and plain**
- Corner Loaf
- The Daily Crumb

**About the street**
- Maple Street Bakehouse
- Number Nine Bread

**Playful**
- Rise and Shine
- Proof of Concept

Tell me the street or the specialty and I will narrow it down.`,
      `A few more, shorter this time:

- **Crumb**
- **Hearth**
- **Good Loaf**
- **Batch**

Short names fit a small sign and are easy to say on the phone.`,
    ],
  },
];

const FALLBACK: AnswerScript = {
  match: /./,
  reasoning: 'A general question. Answer briefly, then offer a next step.',
  seconds: 3,
  versions: [
    `This is an example app, so the answer is written by a script, not a model. It still shows how an answer looks:

- **Markdown** with lists, tables and code
- **Actions** under the answer: copy, rate, read aloud and try again
- **Versions** when you try again or edit your prompt

Try one of the chips of a new chat, or ask about houseplants to see sources.`,
    `Another version of the same scripted answer, so the arrows under it have something to step between. Ask about **houseplants** to see an answer that searches the web and cites its sources.`,
  ],
};

/** What an answer that searched the web writes about any other prompt */
const SEARCHED: AnswerScript = {
  ...FALLBACK,
  query: 'latest reviews and numbers',
  sources: SEARCH_SOURCES,
  versions: [
    `I searched the web. Two things come up in most results:

- Reviewers agree on the main points, for different reasons [1](#source-1)
- The numbers behind the headline are smaller than they sound [2](#source-2)

The sources are made up, as is this answer: the example only shows how citations look.`,
    `A second pass over the same results: the explainer has the clearest numbers [2](#source-2), and the roundup is best for opinions [1](#source-1).`,
  ],
};

const IMAGE: AnswerScript = {
  match: /./,
  reasoning: 'An image prompt: pick a palette that fits the words and compose a simple scene.',
  seconds: 6,
  versions: [
    'Here is the image. Tell me what to change: the colors, the mood or the framing.',
    'Here is another take, with a warmer palette.',
  ],
};

export const FAILS = /\bfail/i;

/** The script for a prompt; a tool the person chose decides before the words do */
export function findScript(prompt: string, tools: ToolId[] = []): AnswerScript {
  if (tools.includes('image')) {
    return IMAGE;
  }

  const script = SCRIPTS.find(({ match }) => match.test(prompt)) ?? FALLBACK;
  const searches = tools.includes('search') || tools.includes('research');
  return searches && !script.sources ? SEARCHED : script;
}

const PALETTES = [
  ['#1d3557', '#457b9d', '#f1c27d'],
  ['#3d2c4f', '#b5546a', '#f6c177'],
];

/** A picture made here, in place of one a model would draw: a sun over two hills */
export function drawImage(version: number): string {
  const [sky, hill, sun] = PALETTES[version % PALETTES.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="${sky}"/><circle cx="340" cy="120" r="46" fill="${sun}"/><path d="M0 250 Q120 150 260 240 T480 210 V320 H0Z" fill="${hill}"/><path d="M0 290 Q160 220 300 280 T480 260 V320 H0Z" fill="${sky}" opacity=".55"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
