import type { ChatMessage } from 'mantine-chat';
import { assistantMessages } from '../data';

const FENCE = '```';

const SEED_ANSWER = `Set the \`fullWidth\` prop:

${FENCE}tsx
<Button fullWidth>Save</Button>
${FENCE}

The button then takes **100%** of its parent width.`;

/** The opening messages, with the answer written as markdown */
export const seedMessages: ChatMessage[] = assistantMessages.map((message) =>
  message.role === 'assistant'
    ? {
        ...message,
        parts: message.parts.map((part) =>
          part.type === 'text' ? { ...part, text: SEED_ANSWER } : part
        ),
      }
    : message
);

export const REASONING =
  'The user wants a short answer. Look the topic up in the docs first, then answer with an example.';

export const ANSWER = `Here is what the docs say. Every Mantine component accepts **style props** such as \`w\`, \`h\`, \`m\` and \`p\`, and each one reads theme tokens:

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
