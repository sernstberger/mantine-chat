# Changelog

## Unreleased

Breaking changes, with what to write instead:

- `Composer`: `leftSection`, `rightSection`, `bottomSection` and `outsideSection` take content only, no function. Read `canSend` with the new `useComposerContext` hook in a component of your own: `function SendOrRecord() { const { canSend } = useComposerContext(); return canSend ? <Composer.Send /> : <RecordButton />; }`. The `Composer.Section` and `Composer.SectionState` types are gone
- `Composer`: while an `inputSection` stands in for the text box, Send, Stop and a control that goes away while it has focus move focus to the first control of the section, or to the section itself, and to the text box once the section is gone; apps no longer move it themselves
- New exports: `useComposerContext`, `ComposerContextValue`, `ComposerVariant`

## 0.1.0

- `ConversationList`, `MessageList`, `Message` and `Composer`
- `ChatMessage`, `ChatConversation` and `ChatUser` types
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight` (a new peer)
- Assistant answers: Regenerate in the action bar with `onRegenerate`, and an alert with Retry on an answer with `status: 'error'`
