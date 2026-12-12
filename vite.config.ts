/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode single` builds dist-single/index.html: the whole app inlined, opened from disk, Demo Mode only.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [])],
    base: single ? './' : '/',
    build: {
      outDir: single ? 'dist-single' : 'dist',
      emptyOutDir: true,
      sourcemap: false,
    },
    define: {
      __SINGLE_FILE__: JSON.stringify(single),
    },
    test: {
      environment: 'jsdom',
      globals: false,
      setupFiles: ['./src/test/setup.ts'],
      include: ['src/**/*.test.{ts,tsx}', 'tests/unit/**/*.test.{ts,tsx}'],
    },
  };
});
