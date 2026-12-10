import path, { resolve } from 'path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/lib/main.ts'),
      name: 'YouTubeLazyLoad',
      // umd: navegador/CDN (precisa ser .js, o jsDelivr serve .cjs como application/node)
      // cjs: require() no Node; com "type": "module", um .js seria tratado como ESM
      formats: ['es', 'umd', 'cjs'],
      fileName: (format) => format === 'cjs' ? 'youtube-lazy-load.cjs' : `youtube-lazy-load.${format}.js`,
    },
    // sourcemap: true,
    minify: true,
  },
  plugins: [
    dts({
      insertTypesEntry: true,
      exclude: ['src/page/**'],
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  }
});