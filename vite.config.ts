import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path';
// https://vite.dev/config/
export default defineConfig({
  define: {
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'true',
    MY_VAR: JSON.stringify('some value')
  },
  plugins: [vue()],
  resolve: {
    alias: [
      {
        find: '@',
        replacement: path.join(import.meta.dirname, './src'),
      },
      {
        find: '@css',
        replacement: path.join(import.meta.dirname, './css'),
      },
      {
        find: '@packages',
        replacement: path.join(import.meta.dirname, './packages'),
      },
      {
        find: '@lib',
        replacement: path.join(import.meta.dirname, './lib'),
      },
      {
        find: '@/lib',
        replacement: path.join(import.meta.dirname, './lib'),
      },
    ]
  },
})
