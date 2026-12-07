import dynamic from 'next/dynamic';
import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';

// The sample conversations count back from now, so the page renders in the browser only
const MaterialMessages = dynamic(
  () =>
    import('../../demos/examples/MaterialMessages/MaterialMessages').then(
      (file) => file.MaterialMessages
    ),
  { ssr: false }
);

export default function MaterialMessagesPage() {
  return <MaterialMessages headerSection={<DemoHeaderSection />} />;
}
