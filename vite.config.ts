/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The page heading (Fraunces) and body text (Inter) fonts are found by the browser only once text renders, which
// puts them at the end of the loading chain. Preloading the two Latin files lets them download alongside the script.
function preloadFonts(): Plugin {
  return {
    name: 'anviksha-preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).filter((f) =>
          /(inter|fraunces)-latin-wght-normal-[\w-]+\.woff2$/.test(f),
        );
        return files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f}`, crossorigin: '' },
          injectTo: 'head' as const,
        }));
      },
    },
  };
}

// `--mode single` builds dist-single/index.html: the whole app inlined, opened from disk, Demo Mode only.
export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    plugins: [react(), tailwindcss(), ...(single ? [viteSingleFile()] : [preloadFonts()])],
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
