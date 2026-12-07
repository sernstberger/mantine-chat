import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { ChatAssistant } from '../../demos/examples/ChatAssistant/ChatAssistant';

export default function ChatAssistantPage() {
  return <ChatAssistant headerSection={<DemoHeaderSection />} />;
}
