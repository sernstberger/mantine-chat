import React from 'react';
import { ComponentPage } from '../components/ComponentPage/ComponentPage';
import Docs from '../content/message-list.mdx';

export default function Page() {
  return (
    <ComponentPage
      title="MessageList"
      description="A scrolling list that stays at the newest message"
      componentsProps={['MessageList']}
      componentsStyles={['MessageList']}
    >
      <Docs />
    </ComponentPage>
  );
}
