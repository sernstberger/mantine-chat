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
        'MessageBody',
        'MessageMeta',
        'MessageAnswerActions',
        'MarkdownAdapterProvider',
      ]}
      componentsStyles={['Message']}
    >
      <Docs />
    </ComponentPage>
  );
}
