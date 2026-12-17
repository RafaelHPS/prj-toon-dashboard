import { defineConfig, devices } from '@playwright/test'

const WEB_PORT = 4173
const MOCK_API_PORT = 54321

function channelOverride(): { channel?: string; launchOptions?: { executablePath: string } } {
  if (process.env.PW_EXECUTABLE_PATH) {
    return { launchOptions: { executablePath: process.env.PW_EXECUTABLE_PATH } }
  }
  return process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}
}

/**
 * E2E + accessibility tests run against the production build (`vite build --mode mock`)
 * served by `vite preview`, with the mock PostgREST providing fictional data.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e-spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // Cold starts (fonts, Data Dragon, chart chunk) can exceed the 5 s default on CI runners.
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
  },
  // Locally you can reuse an installed browser: PW_CHANNEL=msedge npm run test:e2e
  // or point to a binary: PW_EXECUTABLE_PATH=/path/to/chromium npm run test:e2e
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...channelOverride() } },
    { name: 'mobile', use: { ...devices['Pixel 7'], ...channelOverride() } },
  ],
  webServer: [
    {
      command: 'npm run mock-api',
      url: `http://localhost:${MOCK_API_PORT}/rest/v1/players`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npx vite build --mode mock && npx vite preview --mode mock --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
    },
  ],
})
