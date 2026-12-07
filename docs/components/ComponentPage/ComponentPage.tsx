import React from 'react';
import { PACKAGE_DATA } from '../../data';
import docgen from '../../docgen.json';
import { STYLES_API_DATA } from '../../styles-api';
import { DocsTabs } from '../DocsTabs';
import { PageHeader } from '../PageHeader';
import { Shell } from '../Shell';

interface ComponentPageProps {
  title?: string;
  description?: string;

  /** Components whose props are listed, as docgen names them */
  componentsProps: string[];

  /** Components whose Styles API is listed */
  componentsStyles: string[];
  children: React.ReactNode;
}

export function ComponentPage({
  title,
  description,
  componentsProps,
  componentsStyles,
  children,
}: ComponentPageProps) {
  return (
    <Shell>
      <PageHeader data={PACKAGE_DATA} title={title} description={description} />
      <DocsTabs
        docgen={docgen}
        componentsProps={componentsProps}
        componentsStyles={componentsStyles}
        stylesApiData={STYLES_API_DATA}
      >
        {children}
      </DocsTabs>
    </Shell>
  );
}
