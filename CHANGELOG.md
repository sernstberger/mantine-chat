# Changelog

## Unreleased

<!-- next: 0.1.0 -->

First release.

- `ConversationList`, `MessageList`, `Message` and `Composer`, for people-to-people chat and AI assistant chat
- `useMessageList` holds a list's messages and what they do: reply, react, edit, delete, retry, regenerate, threads, media, selection and loading older messages, each shown only when its handler is set and hidden by its `can*` check. `<MessageList store>` and `<Message store>` read it; `<MessageList messages>` alone is read-only
- `useComposer` and `controller`: insert at the caret, open the file picker, focus and clear the Composer
- `ChatMessage`, `ChatConversation`, `ChatConversationGroup` and `ChatUser` types, with a typed `payload` for your own data
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight`
- Attachments through `@mantine/dropzone`: pick, paste and drop, with Dropzone's own limits
- `MessageList` `virtualize` for long conversations, with `@tanstack/react-virtual` as a peer
- `avatarProps` on `ConversationList` and `Message.Thread`, and `INITIALS_COLORS` for avatars next to the chat
