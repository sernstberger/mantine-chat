import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { AiChat } from '../../demos/examples/AiChat/AiChat';

export default function AiChatPage() {
  return <AiChat headerSection={<DemoHeaderSection />} />;
}
