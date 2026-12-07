import type { ChatMessage } from 'mantine-chat';
import { assistantMessages } from '../data';

const FENCE = '```';

const SEED_ANSWER = `Set the \`fullWidth\` prop:

${FENCE}tsx
<Button fullWidth>Save</Button>
${FENCE}

The button then takes **100%** of its parent width.`;

/** The opening messages, with the answer written as markdown, and a second answer that failed */
export const seedMessages: ChatMessage[] = [
  ...assistantMessages.map((message) =>
    message.role === 'assistant'
      ? {
          ...message,
          parts: message.parts.map((part) =>
            part.type === 'text' ? { ...part, text: SEED_ANSWER } : part
          ),
        }
      : message
  ),
  {
    id: 'a3',
    role: 'user',
    createdAt: '2026-11-13T09:41:00Z',
    parts: [{ type: 'text', text: 'And how do style props work?' }],
  },
  {
    id: 'a4',
    role: 'assistant',
    author: { id: 'assistant', name: 'Assistant' },
    createdAt: '2026-11-13T09:41:05Z',
    status: 'error',
    parts: [{ type: 'text', text: 'Here is what the docs say. Every Mantine component' }],
  },
];

export const REASONING =
  'The user wants a short answer. Look the topic up in the docs first, then answer with an example.';

const ANSWER = `Here is what the docs say. Every Mantine component accepts **style props** such as \`w\`, \`h\`, \`m\` and \`p\`, and each one reads theme tokens:

${FENCE}tsx
import { Box } from '@mantine/core';

function Demo() {
  return <Box w="100%" p="md" c="blue" />;
}
${FENCE}

| Prop | CSS property | Theme key |
| --- | --- | --- |
| \`w\` | \`width\` | \`spacing\` |
| \`p\` | \`padding\` | \`spacing\` |
| \`c\` | \`color\` | \`colors\` |

For anything they do not cover, use the \`classNames\` prop with a CSS module. See the [style props guide](https://mantine.dev/styles/style-props/).`;

const SHORTER_ANSWER = `Style props are shortcuts for common CSS, set right on a component:

- \`w\` and \`h\` set the width and height
- \`m\` and \`p\` set margin and padding from \`theme.spacing\`
- \`c\` and \`bg\` set colors from \`theme.colors\`

${FENCE}tsx
<Box w={200} p="md" bg="blue.1" />
${FENCE}

They also take **responsive values**, such as \`w={{ base: 200, sm: 400 }}\`.`;

/** Regenerate writes the other answer */
export const ANSWERS = [ANSWER, SHORTER_ANSWER];
