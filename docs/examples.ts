export interface ExampleApp {
  slug: string;
  title: string;
  description: string;
}

/** Full-screen example apps, each at /demos/<slug>, built only from mantine-chat and Mantine */
export const EXAMPLES: ExampleApp[] = [
  {
    slug: "messenger",
    title: "Messenger",
    description: "People chat with every feature turned on.",
  },
  {
    slug: "assistant",
    title: "Assistant",
    description: "An AI assistant with markdown, tools and actions.",
  },
  {
    slug: "phone-messages",
    title: "Phone messages",
    description:
      "Bubbles with tails, tapbacks and Delivered/Read, in the style of a phone messaging app.",
  },
  {
    slug: "team-chat",
    title: "Team chat",
    description:
      "Channels, a row layout and threads in a side panel, in the style of a workplace chat.",
  },
  {
    slug: "ai-chat",
    title: "AI chat",
    description:
      "A centered conversation with answers outside bubbles, in the style of a writing assistant.",
  },
  {
    slug: "support-widget",
    title: "Support widget",
    description:
      "A launcher and a small panel with an agent, quick replies and a rating.",
  },
  {
    slug: "material-messages",
    title: "Material messages",
    description:
      "Material-style bubbles, long-press selection and smart replies.",
  },
  {
    slug: "private-messages",
    title: "Private messages",
    description: "Ticks, voice messages and delete for me or for everyone.",
  },
  {
    slug: "community-chat",
    title: "Community chat",
    description:
      "Servers and channels, a dense row layout, mentions and reactions.",
  },
  {
    slug: "chat-assistant",
    title: "Chat assistant",
    description:
      "An AI chat with a sidebar of chats, a model picker, versions and voice.",
  },
  {
    slug: "comments",
    title: "Comments",
    description:
      "The discussion under a task: @mentions, files, replies and changes to the task between the comments.",
  },
  {
    slug: "live-chat",
    title: "Live event chat",
    description:
      "A busy room beside a livestream: thousands of messages, slow mode and a pin.",
  },
];
