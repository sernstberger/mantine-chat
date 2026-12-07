import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { Assistant } from '../../demos/Assistant/Assistant';

export default function AssistantPage() {
  return <Assistant headerSection={<DemoHeaderSection />} />;
}
