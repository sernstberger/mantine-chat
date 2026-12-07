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
    name: 'Sending state',
    reason: 'A message waiting for the server shows dimmed until it is confirmed. Small.',
  },
  {
    name: 'Copy link to a message',
    reason: 'An action that copies a link that opens the message. Small, with Message actions.',
  },
];
