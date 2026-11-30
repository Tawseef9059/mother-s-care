import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createMotherCareApiPlugin } from './server/apiMiddleware';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: './',
    plugins: [react(), createMotherCareApiPlugin(env)],
  };
});
