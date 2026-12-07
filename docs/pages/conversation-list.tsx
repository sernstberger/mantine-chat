import React from 'react';
import { ComponentPage } from '../components/ComponentPage/ComponentPage';
import Docs from '../content/conversation-list.mdx';

export default function Page() {
  return (
    <ComponentPage
      title="ConversationList"
      description="The list of conversations to pick from"
      componentsProps={['ConversationList']}
      componentsStyles={['ConversationList']}
    >
      <Docs />
    </ComponentPage>
  );
}
