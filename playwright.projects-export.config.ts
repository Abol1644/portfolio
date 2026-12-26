import { defineConfig, devices } from '@playwright/test'

const externalURL = process.env.PORTFOLIO_ACCEPTANCE_BASE_URL
const port = process.env.PORTFOLIO_ACCEPTANCE_PORT ?? '3300'
const baseURL = externalURL ?? `http://127.0.0.1:${port}/portfolio/`

export default defineConfig({
  testDir: './tests/production',
  timeout: 120000,
  workers: 1,
  reporter: 'list',
  outputDir: 'test-results/projects-export',
  use: {
    ...devices['Desktop Chrome'],
    baseURL,
    launchOptions: { executablePath: process.env.PORTFOLIO_TEST_BROWSER_PATH },
    trace: 'retain-on-failure',
  },
  // No development server reuse and no synthetic carousel fixture server.
  webServer: externalURL
    ? undefined
    : {
        command: 'npm run build && node scripts/serve-projects-export.mjs',
        url: baseURL,
        reuseExistingServer: false,
        timeout: 120000,
      },
})
