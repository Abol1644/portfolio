import { defineConfig, devices } from '@playwright/test'

const baseURL =
  process.env.PORTFOLIO_TEST_BASE_URL ?? 'http://localhost:3000/portfolio/'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL,
    ...devices['Desktop Chrome'],
    launchOptions: { executablePath: process.env.PORTFOLIO_TEST_BROWSER_PATH },
  },
  webServer: [
    {
      command: 'npm run dev',
      url: baseURL,
      reuseExistingServer: true,
      timeout: 120000,
    },
    {
      command: 'node tests/fixtures/serve.mjs',
      url: 'http://localhost:3100',
      reuseExistingServer: true,
    },
  ],
})
