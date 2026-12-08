import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { LiveChat } from '../../demos/examples/LiveChat/LiveChat';

export default function LiveChatPage() {
  return <LiveChat headerSection={<DemoHeaderSection />} />;
}
