# Changelog

## Unreleased

Breaking changes, with what to write instead:

- `Composer`: `leftSection`, `rightSection`, `bottomSection` and `outsideSection` take content only, no function. Read `canSend` with the new `useComposerContext` hook in a component of your own: `function SendOrRecord() { const { canSend } = useComposerContext(); return canSend ? <Composer.Send /> : <RecordButton />; }`. The `Composer.Section` and `Composer.SectionState` types are gone
- `Composer`: while an `inputSection` stands in for the text box, Send, Stop and a control that goes away while it has focus move focus to the first control of the section, or to the section itself, and to the text box once the section is gone; apps no longer move it themselves
- `Composer`: `onCancelReply` is `onReplyCancel`
- `ConversationList`: `searchSection` is `topSection`, as in `MessageList`, and its Styles API selector `search` is `topSection`
- `ConversationList`: the menu button of a row is no tab stop of its own. Arrow Right moves from the row to its menu button and Arrow Left back (swapped in a right-to-left page)
- `MessageList.Typing`: the `label` function is `labels={{ typing }}`, the same key as in `labels` of `MessageList`
- `MessageList`: the tab stop and the controls of messages are synced once a frame, and for a change inside messages, as each chunk of a streaming answer, in those messages only
- Examples: thread panels return focus to what opened them, in Safari too; a voice recording in Private messages ends when another chat opens; a second press on Delete in Material messages deletes nothing more
- New exports: `useComposerContext`, `ComposerContextValue`, `ComposerVariant`, `MessageListTypingPosition`, `MessageListTypingLabels`

## 0.1.0

- `ConversationList`, `MessageList`, `Message` and `Composer`
- `ChatMessage`, `ChatConversation` and `ChatUser` types
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight` (a new peer)
- Assistant answers: Regenerate in the action bar with `onRegenerate`, and an alert with Retry on an answer with `status: 'error'`
