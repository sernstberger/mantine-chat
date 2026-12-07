import React from 'react';
import { ComponentPage } from '../components/ComponentPage/ComponentPage';
import Docs from '../content/getting-started.mdx';

export default function Page() {
  return (
    <ComponentPage
      componentsProps={['ConversationList', 'MessageList', 'Message', 'Composer']}
      componentsStyles={['ConversationList', 'MessageList', 'Message', 'Composer']}
    >
      <Docs />
    </ComponentPage>
  );
}
