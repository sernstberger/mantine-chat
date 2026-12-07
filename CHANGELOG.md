# Changelog

## 0.1.0

- `ConversationList`, `MessageList`, `Message` and `Composer`
- `ChatMessage`, `ChatConversation` and `ChatUser` types
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight` (a new peer)
- `Message.AnswerActions` under assistant answers: Copy, Regenerate with `onRegenerate`, and an alert with Retry on an answer with `status: 'error'`
