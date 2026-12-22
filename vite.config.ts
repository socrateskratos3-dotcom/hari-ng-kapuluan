import { defineConfig } from 'vite';

export default defineConfig({
  base: './', // also works from a sub-folder, such as GitHub Pages
  build: { target: 'es2022' },
});
