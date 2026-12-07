import React from 'react';
import { ComponentPage } from '../components/ComponentPage/ComponentPage';
import Docs from '../content/message.mdx';

export default function Page() {
  return (
    <ComponentPage
      title="Message"
      description="One message, as a bubble or a row, with text, file, reasoning and tool parts"
      componentsProps={[
        'Message',
        'MessageAvatar',
        'MessageAuthor',
        'MessageQuote',
        'MessageBody',
        'MessageReactions',
        'MessageThread',
        'MessageActions',
        'MessageAction',
        'MessageMeta',
        'MessageTime',
        'MessageStatus',
        'MarkdownAdapterProvider',
      ]}
      componentsStyles={['Message']}
    >
      <Docs />
    </ComponentPage>
  );
}
