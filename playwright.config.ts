import { defineConfig } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export default defineConfig({
  testDir: 'tests',
  workers: 1,
  timeout: 25000,
  use: {
    baseURL: 'http://127.0.0.1:3176',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    reducedMotion: 'reduce',
  },
  webServer: [
    {
      command: 'npm run start -- -H 127.0.0.1 -p 3176',
      port: 3176,
      env: {
        MUONGOZO_OPERATOR_PASSWORD: 'test-only-operator-password',
        MUONGOZO_DATA_DIR: join(tmpdir(), 'muongozo-' + randomUUID()),
        ANTHROPIC_API_KEY: '',
        MUONGOZO_CHAT_URL: 'http://127.0.0.1:3195/v1/chat/completions',
        MUONGOZO_CHAT_MODEL: 'test-only',
        MUONGOZO_CHAT_KEY: '',
      },
    },
    {
      command: 'npm run start -- -H 127.0.0.1 -p 3177',
      port: 3177,
      env: {
        MUONGOZO_OPERATOR_PASSWORD: '',
        ANTHROPIC_API_KEY: '',
      },
    },
  ],
});
