import { defineConfig } from 'vite';
import { licenseMarkup } from './scripts/licenses.mjs';
export default defineConfig({
  plugins: [{
    name: 'kilnwhirl-notices',
    transformIndexHtml(html) {
      const notices = licenseMarkup('public');
      return html.replace('<!--LICENSES-->', () => notices);
    },
  }],
  base: './',
  build: { chunkSizeWarningLimit: 1600 },
  server: { port: 3000, strictPort: true }
});
