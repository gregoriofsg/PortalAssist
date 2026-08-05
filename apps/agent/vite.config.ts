import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/agent.ts'),
      name: 'PortalAssistAgent',
      formats: ['iife'],
      fileName: () => 'portal-assist.js',
    },

    outDir: '../../portal/portal-assist',
    emptyOutDir: true,

    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },

    minify: false,
    sourcemap: true,
  },
});
