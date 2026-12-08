# Changelog

## Unreleased

<!-- next: 0.1.0 -->

Breaking: what messages do moves from `Message` and `MessageList` props into the new `useMessageList` hook. Call it once per list and pass the store to `<MessageList store>`, or to `<Message store>` for a message alone. Without a store a list is read-only and a message has no actions but Copy. Old → new:

- `MessageList` `messages` with `on*` and `can*` through `messageProps` or `renderMessage` → `const chat = useMessageList({ messages, onReply, … })` and `<MessageList store={chat} />`
- `Message` `onReply`, `onReact`, `quickReactions`, `emojiData`, `onEdit`, `canEdit`, `onDelete`, `canDelete`, `deleteScopes`, `withDeleteConfirm`, `onRetry`, `onRegenerate`, `onThreadOpen`, `withCopyButton` and `currentUserId` → options of `useMessageList` with the same names; set in `theme.components.Message` too (`canDelete`, `deleteScopes`) → options of `useMessageList`
- `onRegenerate` passed to the last answer only → option `onRegenerate` with `canRegenerate` for the newest answer
- `renderMenu(message)` → option `renderMenu({ message })`
- `onDeleteRequest` → `withDeleteConfirm: false` and `onDelete`
- `deleteModalProps` → `confirmProps` of `Message.DeleteAction` (theme key `MessageDeleteAction`)
- `menuProps` → `menuProps` of `Message.Actions` (theme key `MessageActions`)
- `isViewable` → option `canOpenMedia`
- `onMediaClick(part, message)` → option `onMediaClick(message, part)`
- `onQuoteClick(id)` → a press on the quote scrolls to the quoted message by default; option `onQuoteClick(message, replyToId)` replaces it
- `onLongPress` → option `withSelection`: a long press or the context menu starts picking messages
- `isMentioned` → option `isMentioned`, or `mentioned` on a message alone
- `getAuthorColor(author)` → `ChatUser.color`
- `renderText` and `toolVariant` → `renderText` and `toolVariant` of `Message.Parts` (theme key `MessageParts`)
- `renderPart(part, index)`, and `renderPart` of `Message.Parts` → `renderPart({ part, index, message })` of `Message` only
- `withStatusIcons` → `withIcons` of `Message.Status` (theme key `MessageStatus`)
- `withAddReactionButton` → `withAddButton` of `Message.Reactions` (theme key `MessageReactions`)
- `actionsDisplay` and `actionsPosition` → `display` and `position` of `Message.Actions`
- `actionsOpened`, `defaultActionsOpened`, `onActionsOpenedChange`, and `pinned` of `Message.Actions` → `opened`, `defaultOpened` and `onOpenedChange` of `Message.Actions`
- `own` defaults to `currentUserId` of the store, and to `role: 'user'` without one; in a list, `continued`, `lastInGroup`, `selected`, `locale` and `timeZone` come from the list
- `MessageList` `messageProps` → behavior in `useMessageList`; look in `theme.components.Message`, a nested `MantineThemeProvider`, or `renderMessage`
- `renderMessage(message, { previous, next, … })` and `MessageListItemContext` → `renderMessage({ message, index, own, continued, lastInGroup, last, lastOwn, selected, mentioned, afterDivider })` and `MessageListItem`; read neighbors from `chat.messages[index ± 1]`
- `scrollToMessageRef` and `announceRef` → `chat.scrollToMessage(id)`, which returns `false` for an `id` not in `messages`, and `chat.announce(text)`
- `currentUserId`, `selectedIds`, `onSelectionChange`, `onLoadOlder`, `hasOlder` and `loadingOlder` → options of `useMessageList`, with `defaultSelectedIds`
- `emptySection` → `emptyState`, which can be a function of `{ loadingOlder }`; the Styles API selector `emptySection` is `emptyState`
- `withDateDividers` and `withTimeDividers` → `dividers`: `'date'` (default), `'time'` or `'none'`
- `shouldAnnounce` → `announce`: `'all'` (default), `'mentions'`, `'none'` or a function of the message
- `interface TeamMessage extends ChatMessage { pinned }` → `ChatMessage<{ pinned }>` and `message.payload.pinned`
- New: `Message.Author` inside `Message.Body` renders inline before the text, with `data-inline-author`; `--message-emoji-size` sets the size of emoji-only messages; `onFollowChange` on `MessageList`; `store.scrollToBottom()` and `store.following`
- New: `avatarProps` on `ConversationList` and `Message.Thread`, passed to their avatars (for example `allowedInitialsColors`), as `Message.Avatar` already takes Avatar props

`Message` changes, with what replaces each removed prop:

- `actionsRef` and `MessageActionsHandle` → `opened`, `defaultOpened` and `onOpenedChange` of `Message.Actions`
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
- `onOpenThread` is `onThreadOpen`
- ©, ™, ® and other characters shown as text by default are no longer large emoji unless U+FE0F follows them
- `quickReactions` with the same emoji twice shows it once; a `timeZone` the runtime does not know falls back to its own instead of throwing

`Composer`, `MessageList` and `ConversationList` changes, with what to write instead:

- `Composer`: `leftSection`, `rightSection`, `bottomSection` and `outsideSection` take content only, no function. Read `canSend` with the new `useComposerContext` hook in a component of your own: `function SendOrRecord() { const { canSend } = useComposerContext(); return canSend ? <Composer.Send /> : <RecordButton />; }`. The `Composer.Section` and `Composer.SectionState` types are gone
- `Composer`: while an `inputSection` stands in for the text box, Send, Stop and a control that goes away while it has focus move focus to the first control of the section, or to the section itself, and to the text box once the section is gone; apps no longer move it themselves
- `Composer`: `onCancelReply` is `onReplyCancel`
- `Composer`: `insertRef` and `openPickerRef` → `const composer = useComposer()` and `<Composer controller={composer} />`, then `composer.insert(text)` and `composer.openFilePicker()`. The controller also has `value`, `setValue`, `files`, `setFiles`, `focus` and `clear`; with it, the `value` and `files` props and their `default*`/`on*Change` go to `useComposer`
- `Composer`: `onSend` gets `replyTo` always, `null` without a reply (was left out)
- `Composer`: `textareaProps.onKeyDown` runs before Enter sends and Escape cancels the reply; `event.preventDefault()` there keeps the key
- `Composer`: a text box in `inputSection` sends on Enter, takes focus when a reply starts and cancels it on Escape, unless a control in it used the key (as the open list of Mantine's `Mentions` does); apps no longer do this themselves
- `Composer`: `disabled` keeps focus where it is: the text box is read-only with `aria-disabled` and `data-disabled`, and Send and Attach have `aria-disabled` and `data-disabled` in place of the `disabled` attribute
- `useComposerContext()` has `controller` in place of `openPicker`
- `ConversationList`: `searchSection` is `topSection`, as in `MessageList`, and its Styles API selector `search` is `topSection`
- `ConversationList`: the menu button of a row is no tab stop of its own. Arrow Right moves from the row to its menu button and Arrow Left back (swapped in a right-to-left page)
- `ConversationList`: `renderConversation(conversation, { selected })` → `renderConversation({ conversation, selected })`; `renderMenu(conversation)` → `renderMenu({ conversation })`. The `ConversationListItemContext` type is gone: use `ConversationListRenderConversationPayload` and `ConversationListRenderMenuPayload`
- `ConversationList`: a group's `collapsed` and `onCollapsedChange` → `collapsible: true` on the group, which now needs an `id`, and `collapsedGroups` (the `id`s of collapsed groups), `defaultCollapsedGroups` and `onCollapsedGroupsChange` on the list
- `ChatConversation`: `unreadCount: 3` → `unread: 3`, and `unread: true` stays; `mentionCount` → `mentions`
- `ChatConversation<P>` and `ChatConversationGroup<P>` take your own data in `payload`; `<ConversationList<P>>` types it in `renderConversation` and `renderMenu`
- `ConversationList`: `emptyState` replaces `labels.empty` with any content
- `MessageList.Typing`: the `label` function is `labels={{ typing }}`, the same key as in `labels` of `MessageList`
- `MessageList`: the tab stop and the controls of messages are synced once a frame, and for a change inside messages, as each chunk of a streaming answer, in those messages only
- Examples: thread panels return focus to what opened them, in Safari too; a voice recording in Private messages ends when another chat opens; a second press on Delete in Material messages deletes nothing more
- New exports: `useComposer`, `ComposerController`, `ComposerControllerOptions`, `ComposerRegisteredSettings`, `useComposerContext`, `ComposerContextValue`, `ComposerVariant`, `MessageListTypingPosition`, `MessageListTypingLabels`

## 0.1.0

- `ConversationList`, `MessageList`, `Message` and `Composer`
- `ChatMessage`, `ChatConversation` and `ChatUser` types
- Markdown in text parts through `MarkdownAdapterProvider` and `createReactMarkdownAdapter`, with code blocks from `@mantine/code-highlight` (a new peer)
- Assistant answers: Regenerate in the action bar with `onRegenerate`, and an alert with Retry on an answer with `status: 'error'`
