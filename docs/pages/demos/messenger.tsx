import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { Messenger } from '../../demos/Messenger/Messenger';

export default function MessengerPage() {
  return <Messenger headerSection={<DemoHeaderSection />} />;
}
