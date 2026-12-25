const url = process.env.GAME_URL || 'http://127.0.0.1:3018/';
export default {
  timeout: 45000,
  use: { baseURL: url, screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1100, height: 650 } } },
    { name: 'mobile', use: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } }
  ],
  webServer: process.env.GAME_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --port 3018', url, reuseExistingServer: false
  }
};
