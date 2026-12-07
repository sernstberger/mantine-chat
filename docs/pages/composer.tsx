import React from 'react';
import { ComponentPage } from '../components/ComponentPage/ComponentPage';
import Docs from '../content/composer.mdx';

export default function Page() {
  return (
    <ComponentPage
      title="Composer"
      description="A text box that grows, with Send and Stop"
      componentsProps={['Composer', 'ComposerSend', 'ComposerAttach']}
      componentsStyles={['Composer']}
    >
      <Docs />
    </ComponentPage>
  );
}
