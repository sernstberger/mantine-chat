module.exports = {
  testEnvironment: 'jest-environment-jsdom',
  // esbuild-jest sends files that call jest's module mocker to Babel: use moduleNameMapper instead
  transform: {
    // es2022 keeps object spread as is: no injected helpers that count as uncovered branches
    '^.+\\.tsx?$': ['esbuild-jest', { target: 'es2022', sourcemap: true }],
  },
  testMatch: ['**/?(*.)+(spec|test).ts?(x)'],
  // .claude/ worktrees hold copies of the repo; e2e/ is Playwright, not Jest
  testPathIgnorePatterns: [
    '/node_modules/',
    '<rootDir>/.claude/',
    '<rootDir>/e2e/',
  ],
  modulePathIgnorePatterns: ['<rootDir>/.claude/'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
  coverageThreshold: {
    global: { statements: 100, branches: 100, functions: 100, lines: 100 },
  },
  collectCoverageFrom: [
    'package/src/**/*.{ts,tsx}',
    '!package/src/**/*.story.tsx',
    '!package/src/apps/**',
    '!package/src/**/*.d.ts',
    '!package/src/types.ts',
    '!package/src/**/*.types.ts',
  ],
  setupFilesAfterEnv: ['./jsdom.mocks.cjs', './jest-console.cjs'],
  moduleNameMapper: {
    '^mantine-chat$': '<rootDir>/package/src/index.ts',
    '\\.(css)$': 'identity-obj-proxy',
  },
};
