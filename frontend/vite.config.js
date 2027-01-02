import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    allowedHosts: [
      'sb-3x7mxwtz1ocr.vercel.run',
      'premium-ui-redesign-lendtrust-cf83899befbda61b.v0.build',
      // v0 sandbox preview hostnames change whenever the workspace is recreated
      '.vercel.run',
      '.v0.build',
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
