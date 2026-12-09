# mantine-chat

Chat components for [Mantine](https://mantine.dev), for people talking to people and for AI
assistants: a `ConversationList`, a `MessageList`, a `Message` and a `Composer`, with the Mantine
Styles API, light and dark themes, and keyboard and screen reader support.

Your app keeps the messages and conversations. `useMessageList` and `useComposer` hold only what
the components need, such as handlers, the selection and the text being written: there is no data
store, transport or markdown engine in the package.

## Install

```bash
yarn add mantine-chat @mantine/core @mantine/hooks @mantine/dropzone @mantine/emoji @mantine/code-highlight @tanstack/react-virtual react react-dom
```

Peers: `@mantine/core`, `@mantine/hooks`, `@mantine/dropzone`, `@mantine/emoji` and `@mantine/code-highlight` ^9.9.0, `@tanstack/react-virtual` ^3.14.26, `react` and `react-dom` ^19.2.0.

## Components

- `ConversationList`: the conversations to pick from, with avatar, preview, time, unread count, muted state and a slot for your search box
- `MessageList`: a scrolling list that stays at the newest message (also while an answer streams), shows "Jump to latest" when the reader scrolls up, loads older messages at the top and adds date dividers
- `Message`: one message as a `bubble` or a `row`, with text, file (images show as pictures), reasoning and tool parts; text renders as markdown with the engine you pass to `MarkdownAdapterProvider` (code blocks through `@mantine/code-highlight`), assistant answers get Copy, Regenerate and an error with Retry, and `renderPart` renders a part your way
- `Composer`: a text box that grows; Enter sends, Shift+Enter starts a new line (on a phone Enter starts a new line and the button sends), Send becomes Stop while `streaming`, and files can be attached by picking, pasting or dropping them

They share the `ChatMessage`, `ChatConversation` and `ChatUser` types.

## Usage

Render the components inside `MantineProvider`. Import the styles once, after Mantine's:
`mantine-chat/styles.css`, or `mantine-chat/styles.layer.css` if your app uses CSS layers.

```tsx
import '@mantine/core/styles.css';
import '@mantine/dropzone/styles.css';
import '@mantine/emoji/styles.css';
import '@mantine/code-highlight/styles.css';
import 'mantine-chat/styles.css';
import { useState } from 'react';
import { MantineProvider } from '@mantine/core';
import { ChatMessage, Composer, Message, MessageList } from 'mantine-chat';

const renderMessage = (message: ChatMessage) => <Message message={message} />;

function Chat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  return (
    <MantineProvider>
      <MessageList h={400} messages={messages} renderMessage={renderMessage} />
      <Composer
        onSend={({ text }) =>
          setMessages((current) => [
            ...current,
            {
              id: crypto.randomUUID(),
              role: 'user',
              createdAt: new Date(),
              parts: [{ type: 'text', text }],
            },
          ])
        }
      />
    </MantineProvider>
  );
}
```

## Development

- `nvm use` then `yarn`: install dependencies
- `npm run build && npm run docgen && npm run dev`: documentation site on port 9391, with the Messenger and Assistant demos
- `npm run storybook`: Storybook on port 8381
- `npm test`: syncpack, format, typecheck, lint, and Jest with 100% coverage required
- `npm run e2e`: Playwright against the built Storybook

## License

MIT
