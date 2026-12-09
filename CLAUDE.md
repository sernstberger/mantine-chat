# mantine-chat

A Mantine 9 extension (latest stable 9.x): chat UI for people-to-people chat and AI assistant chat. Local only: never
push, publish or add CI without Steve's go.

The aim is that Mantine could merge it, in part or in full: wherever Mantine core or an official
extension already does something, do it the same way (see the `mantine-lib-harness` skill, step 0).

## Scope

Foundation first (Steve, 2026-12-07): after the approved features land, no new features until the
demos and examples are built out and the library passes break-it with Bombadil, crap-audit, full
coverage and mantine-review.

Next (Steve, 2026-12-07): after the accessibility pass, a flexibility round from the example-app research
(open action bar and menu, delete confirm with scopes, Message.Time/Status parts, custom data parts,
long-press on touch, ConversationList sections and row render, swappable send, MessageList top/empty
sections, thread start and unread), then example apps: iOS-like, Android-like, WhatsApp-like,
Slack-like, Discord-like, support widget, Claude-like, ChatGPT-like (no brand names or art). No
provider beyond MarkdownAdapterProvider: app-wide settings through theme default props. Backends are a
docs page (AI SDK useChat, Supabase Realtime), never a dependency.
Docs follow mantinedev/extension-template: one page (docs.mdx with DocsTabs for Props and Styles API of
all components), one demo per file (`Message.demo.variants.tsx`), configurator demos, full-screen example
apps as their own pages under Examples. The Features page is for planning and goes before any release.


The four components and their types, plus the ten features Steve approved on 2026-12-07 (links,
unread line, drafts, failed send, typing indicator, reactions, replies, message actions, markdown with
code blocks, AI answer actions), large emoji-only messages, mark as unread, camera and photos on phones, a back button on phones, and threads (a thread summary in Message; the thread panel as a docs example), an image viewer with Lightbox, audio and video messages (native players; a community audio player in the docs example), and a full accessibility pass (one tab stop per list, arrow keys between messages, announcements, focus, contrast, axe and keyboard e2e). Anything else needs Steve's go first.

- `ConversationList`, `MessageList`, `Message` (`Message.Avatar`, `.Author`, `.Body`, `.Meta`), `Composer`
- Types: `ChatMessage` (parts: text, file, reasoning, tool), `ChatConversation`, `ChatUser`
- The app keeps its own state: no store, adapter, transport or provider
- Use Mantine's own packages for these: `@mantine/emoji` (picker), `@mantine/code-highlight` (code
  blocks), `Typography` (markdown output), `Dropzone`
- Still left out: a ThreadPanel component, an inbox shell, windowing, mention and slash pickers
- Docs: one page (`docs/docs.mdx`), one demo per file, and two demos (`docs/demos/Messenger`,
  `docs/demos/Assistant`) that Storybook shows as `Apps/*` and the e2e specs drive
- Keep it small: a component's source stays under about 400 lines

`~/src/mantine-messages` is the earlier, larger attempt. Copy proven pieces from it; never its scope.

## Conventions (Mantine's own repo)

- Use the `mantine-lib-harness` and `mantine-review` skills. If Mantine core or an official
  extension has a pattern, follow it.
- Components: `factory()` / `genericFactory`, `useProps`, Styles API with `attributes`,
  `varsResolver` and `--<component-kebab>-*` variables, `data-*` modifiers, a `labels` prop for
  every visible or spoken string. Compound parts follow Lightbox (`X.Part` statics,
  `createSafeContext`).
- American English. Never depend on color alone. Light and dark both work.
- No inline comments that describe logic. JSDoc on public API only. One-line comments only where
  code cannot say why.
- CSS: state rules (`[data-x]`) that must beat hover rules use `[data-x]` without `:where()`.
- Any `console.error`/`console.warn` in a Jest test fails it. Fix causes, never filter the console.
- TypeScript `strict`, `oxlint --deny-warnings`, silent builds.
- Never write the text `ock` followed by `(` in any file (esbuild-jest hands such files to Babel).
- Format with `npm run format:write`. Bare `npx oxfmt` ignores the repo config.
- Commits: `[mantine-chat] Component: message`.
- Docs site: text before each demo, no markdown pipe tables.

## Gates

`npm run build && npm run docgen && npm test` (100% coverage), `npm run check:exports`,
`npm run docs:build`, `npm run e2e` and the harness check
(`node ~/src/steve-claude-mods/steve-mantine/skills/mantine-lib-harness/scripts/harness-check.mjs`).
No CI (Steve, 2026-12-08): `"mantineLibHarness": { "ci": false }` in package.json makes the harness skip its CI checks; with no `.github/workflows`, `npm run release:minor` runs `npm test` locally and commits the version on main without pushing. Publishing still needs Steve's go.

Ports: docs 9391, Storybook 8381, e2e 8383.
