import createMDX from '@next/mdx';
import { fileURLToPath } from 'node:url';
import fs from 'fs-extra';
import signale from 'signale';

const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-slug'],
  },
});

let repository;

try {
  const packageJson = fs.readJsonSync('../package/package.json');
  const repositoryUrl =
    typeof packageJson.repository === 'string'
      ? packageJson.repository
      : packageJson.repository.url;
  repository = repositoryUrl.split('/').at(-1).replace('.git', '');
} catch {
  signale.error('Failed to read repository field of package/package.json\n');
  process.exit(1);
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  basePath: process.env.NODE_ENV === 'production' ? `/${repository}` : undefined,
  pageExtensions: ['ts', 'tsx', 'mdx'],
  // Stated so Next.js does not guess the workspace root from lockfiles (a git worktree has two)
  turbopack: { root: fileURLToPath(new URL('..', import.meta.url)) },
  // react-pdf's fix for the Pages Router, for webpack only: its server build refuses the url of the
  // pdf.js worker otherwise, and Turbopack, which needs no fix, refuses the option
  experimental: process.env.TURBOPACK ? undefined : { esmExternals: 'loose' },
};

export default withMDX(nextConfig);
