import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { SupportWidget } from '../../demos/examples/SupportWidget/SupportWidget';

export default function SupportWidgetPage() {
  return <SupportWidget headerSection={<DemoHeaderSection />} />;
}
