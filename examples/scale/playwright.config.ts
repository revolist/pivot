import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: 'http://127.0.0.1:4182',
    viewport: { width: 1363, height: 936 },
  },
  webServer: {
    command:
      'pnpm exec vite --configLoader runner --host 127.0.0.1 --port 4182 --strictPort',
    cwd: import.meta.dirname,
    url: 'http://127.0.0.1:4182',
    reuseExistingServer: !process.env.CI,
  },
});
