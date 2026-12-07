# Changelog

## Unreleased

<!-- next: 0.1.0 -->

`Message` changes, with what replaces each removed prop:

- `actionsRef` and `MessageActionsHandle` → `actionsOpened`, `defaultActionsOpened` and `onActionsOpenedChange`
- `withTime={false}` → `timeDisplay="never"`; `timeDisplay` is `'always'` by default, and `'click'` also shows the time on keyboard focus
- `timePosition="top"` → `<Message.Time />` as a child of `Message`, after `<Message.Author />`, with `<Message.Meta><Message.Status /></Message.Meta>` for the status
- `timePosition="inline"` → `<Message.Meta />` in `<Message.Body>`, after `<Message.Parts />`
- `editedPosition="text"` → the new `<Message.Edited />` in `<Message.Body>`, after `<Message.Parts />`; `Message.Status` no longer holds the edited note, `Message.Meta` does
- `quotePosition="top"` → `<Message.Quote />` before `<Message.Avatar />`
- `reactionsPosition="corner"` → `<Message.Reactions />` in `<Message.Body>`; `reactionsPosition="edge"` → styles on the `reactions` selector (see Compound parts in the docs)
- `bubbleDisplay="always"` → `keepBubble`
- `data-time-position`, `data-edited-position`, `data-reactions-position`, `data-quote-position` and `data-bubble-display` are gone; `data-keep-bubble` is new, and `data-actions-position` and `data-avatar-position` are always set
- `actionsDisplay` has `'auto'`, the default, in place of leaving it out
- The built-in actions (`Message.ReplyAction`, `ReactAction`, `CopyAction`, `EditAction`, `DeleteAction`, `RegenerateAction`, `MoreAction`) take the props of `Message.Action` and the Styles API; your `onClick` runs before the action. Items of the menu have the new `actionItem` selector, and Delete has `data-danger`
- `Message.Status`, `Message.Quote`, `Message.Thread` and `Message.Reactions` pass their `classNames` and `styles` to their inner elements; the streaming loader has the `loader` selector; `--message-avatar-size`, `--message-bubble-max` and `--message-bubble-room` are in `vars`
- `Message.Link` and `Message.ReactionPicker` are factories that pass other props to their element
- The action bar is a toolbar named by the new `labels.actions`: the arrow keys, Home and End move between its buttons
- `DEFAULT_MESSAGE_LABELS` is exported
- `quickReactions` with the same emoji twice shows it once; a `timeZone` the runtime does not know falls back to its own instead of throwing

## 0.1.0

- `ConversationList`, `MessageList`, `Message` and `Composer`
- `ChatMessage`, `ChatConversation` and `ChatUser` types
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight` (a new peer)
- Assistant answers: Regenerate in the action bar with `onRegenerate`, and an alert with Retry on an answer with `status: 'error'`
