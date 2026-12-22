import { defineConfig } from 'vite';

/** Builds the server function as one readable file. */
export default defineConfig({
  build: {
    target: 'es2022', minify: false, outDir: 'supabase/functions/arena', emptyOutDir: false,
    lib: { entry: 'supabase/functions/arena/entry.ts', formats: ['es'], fileName: () => 'index.ts' },
    rollupOptions: { output: { banner: '// @ts-nocheck\n// Made by `npm run build:arena` from entry.ts. Do not edit. Paste all of it into the Supabase function named "arena".' } },
  },
});
