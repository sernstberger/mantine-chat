import dynamic from 'next/dynamic';
import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';

// The sample conversations count back from now, so the page renders in the browser only
const PhoneMessages = dynamic(
  () =>
    import('../../demos/examples/PhoneMessages/PhoneMessages').then((file) => file.PhoneMessages),
  { ssr: false }
);

export default function PhoneMessagesPage() {
  return <PhoneMessages headerSection={<DemoHeaderSection />} />;
}
