import dynamic from 'next/dynamic';
import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';

// The sample chats count back from now, so the page renders in the browser only
const PrivateMessages = dynamic(
  () =>
    import('../../demos/examples/PrivateMessages/PrivateMessages').then(
      (file) => file.PrivateMessages
    ),
  { ssr: false }
);

export default function PrivateMessagesPage() {
  return <PrivateMessages headerSection={<DemoHeaderSection />} />;
}
