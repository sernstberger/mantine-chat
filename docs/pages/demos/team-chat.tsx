import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { TeamChat } from '../../demos/examples/TeamChat/TeamChat';

export default function TeamChatPage() {
  return <TeamChat headerSection={<DemoHeaderSection />} />;
}
