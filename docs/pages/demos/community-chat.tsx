import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { CommunityChat } from '../../demos/examples/CommunityChat/CommunityChat';

export default function CommunityChatPage() {
  return <CommunityChat headerSection={<DemoHeaderSection />} />;
}
