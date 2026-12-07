/** Every word of the example, in one place. Fernhill is a made-up company */
export const TEXT = {
  demoTitle: 'Support widget',

  company: 'Fernhill',
  nav: ['Product', 'Pricing', 'Customers'],
  heroTitle: 'Bookings that fill themselves',
  heroText:
    'Fernhill gives small studios one page for classes, payments and reminders, so the calendar fills while you teach.',
  heroPrimary: 'Start free',
  heroSecondary: 'See pricing',
  features: [
    {
      title: 'One booking page',
      text: 'Classes, workshops and private sessions on a page that matches your studio.',
    },
    {
      title: 'Reminders that work',
      text: 'Texts and emails go out on their own, and no-shows drop.',
    },
    {
      title: 'Paid before class',
      text: 'Cards, passes and memberships, with a payout every Friday.',
    },
  ],
  brandLabel: 'Brand color of the demo',
  brandHint:
    'Sets the primary color of the theme: the launcher, the header and your messages follow.',
  brands: [
    { value: 'violet', label: 'Violet' },
    { value: 'indigo', label: 'Indigo' },
    { value: 'grape', label: 'Grape' },
    { value: 'pink', label: 'Pink' },
  ],

  openChat: (unread: number) =>
    unread === 0
      ? 'Open chat'
      : `Open chat, ${unread} unread ${unread === 1 ? 'message' : 'messages'}`,
  closeChat: 'Close chat',
  panel: 'Fernhill support',
  back: 'Back to all conversations',

  greeting: 'Hi there 👋',
  greetingText: 'How can we help?',
  team: 'The Fernhill support team',
  replyTime: 'Typically replies in a few minutes',
  sendUsAMessage: 'Send us a message',
  recent: 'Recent conversations',
  newConversation: 'New conversation',
  you: 'You',

  botStatus: 'Automated assistant',
  agentStatus: 'Active now',
  online: 'Online',
  composer: 'Write a message…',
  emoji: 'Add emoji',
  messages: (name: string) => `Conversation with ${name}`,

  botGreeting: 'Hi! I am the Fernhill assistant. What can we help you with today?',
  topics: ['Billing', 'My booking page', 'Something else'],
  quickReplies: 'Suggested replies',
  askEmail: 'Thanks. Leave your email, so the team can reach you if you close the chat.',
  emailLabel: 'Email',
  emailPlaceholder: 'you@example.com',
  emailSubmit: 'Save email',
  emailMissing: 'Enter your email',
  emailInvalid: 'Enter an email like name@example.com',
  emailSaved: (email: string) => `We will reply to ${email} if you leave.`,
  joined: (name: string) => `${name} joined the conversation`,
  closed: (name: string) => `${name} closed the conversation`,
  agentHello: (topic: string) =>
    `Hi, Sam here. I see this is about “${topic}”. This guide covers the most common questions:`,
  agentAsk: 'What is going wrong? A screenshot helps, if you have one.',
  agentAnswer:
    'Thanks, that is what I needed. I fixed it on our side, so it will look right after you reload the page. I will close this conversation now. Write here any time to open it again.',
  agentReopened: 'I am back. Let me take a look.',
  ratingAsk: 'How was your conversation with Sam?',
  ratingLabel: 'Rate the conversation',
  ratingStars: (value: number) => `${value} ${value === 1 ? 'star' : 'stars'}`,
  ratingThanks: 'Thank you! Your rating goes straight to Sam.',

  invoiceTitle: 'Invoice for October',
  invoice: [
    'Hi! My October invoice shows two studio plans, but we only have one studio.',
    'Here is what I see on the billing page.',
    'Thanks for the screenshot, Riley. The second plan was a trial that never got removed. I took it off and refunded the difference.',
    'Here is the corrected invoice.',
  ],
  invoicePreview: 'Sam: Here is the corrected invoice.',
};
