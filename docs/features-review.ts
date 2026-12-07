export interface ReviewItem {
  name: string;
  reason: string;
}

export const SUGGESTED_REMOVALS: ReviewItem[] = [
  {
    name: 'Backend adapter, Shared settings',
    reason: 'The app keeps its own state, and there is no provider.',
  },
  {
    name: 'App layout, Chat widget',
    reason:
      'Examples in the docs built on AppShell and Affix, not components, as Mantine does with its own chat layout.',
  },
  {
    name: 'Thread panel, Thread summary, Also send to the conversation',
    reason: 'Threads are out of scope.',
  },
  {
    name: 'Internal notes, Modes',
    reason: 'Help desk features from the earlier work queue demos.',
  },
  {
    name: 'Forward, pin and save; Answer versions; Model picker; Search in a conversation',
    reason: 'The app builds these with the action menu and the composer and list slots.',
  },
  {
    name: 'Voice input, Audio and video, Swipe to reply',
    reason: 'Large, need media handling or native gestures, and few apps need them.',
  },
  {
    name: 'Text formatting',
    reason:
      "Mantine's RichTextEditor already does this; a composer built on it is a different component.",
  },
  {
    name: 'Slash commands',
    reason: "The app can add them with Mantine's Combobox.",
  },
  {
    name: 'Language packs, Run rule',
    reason: 'The labels props cover languages, and the run rule is an internal detail.',
  },
  {
    name: 'Keyboard shortcuts',
    reason: 'Too vague to build; the useful keys are listed with their features.',
  },
];

export const SUGGESTED_ADDITIONS: ReviewItem[] = [
  {
    name: 'Keep the scroll position',
    reason: 'Opening a conversation again lands where you left it. Small.',
  },
  {
    name: 'Large emoji-only messages',
    reason: 'A message of only a few emoji shows them big, as iMessage does. Small.',
  },
  {
    name: 'Back button on phones',
    reason:
      'In a thread on a phone, a back arrow returns to the list, as in iOS. Small, demo code.',
  },
  {
    name: 'Sending state',
    reason: 'A message waiting for the server shows dimmed until it is confirmed. Small.',
  },
  {
    name: 'Mark as unread',
    reason: 'A row action that marks a conversation unread again. Small, with Row actions.',
  },
  {
    name: 'Camera and photos on phones',
    reason: 'The attach button offers the camera and the photo library. Small.',
  },
  {
    name: 'Copy link to a message',
    reason: 'An action that copies a link that opens the message. Small, with Message actions.',
  },
];
