/** Every word of the example, in one place. Northlight Makers and the people in it are made up */
export const text = {
  demoTitle: 'Live event chat',

  eventTitle: 'Spring Build Night: a solar-powered garden sensor',
  channel: 'Northlight Makers',
  eventDescription:
    'Dana wires a soil moisture sensor to a small solar panel, live. Ask questions in the chat: the team answers as the build goes.',
  live: 'Live',
  viewers: (count: number) => `${count.toLocaleString('en-US')} watching`,
  startedAgo: 'Started 2 hours ago',
  videoLabel: 'Live video',
  videoPlaceholder: 'The stream plays here',
  follow: 'Follow',

  chat: 'Live chat',
  messages: 'Chat messages',
  pinned: 'Pinned message',
  host: 'Host',
  moderator: 'Mod',
  pause: 'Pause chat',
  resume: 'Resume chat',
  paused: 'Chat paused. New messages wait until you resume.',
  jumpToLatest: 'Jump to latest',
  newMessages: (count: number) => `${count} new ${count === 1 ? 'message' : 'messages'}`,
  loadingOlder: 'Loading earlier messages',
  placeholder: 'Say something…',
  slowModeOn: (seconds: number) => `Slow mode is on: one message every ${seconds} seconds`,
  slowModeWait: (seconds: number) =>
    `Slow mode: you can send again in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`,
  slowModeReady: 'You can send a message again',
};
