import React from 'react';
import { DemoHeaderSection } from '../../components/DemoPage/DemoPage';
import { Comments } from '../../demos/examples/Comments/Comments';

export default function CommentsPage() {
  return <Comments headerSection={<DemoHeaderSection />} />;
}
