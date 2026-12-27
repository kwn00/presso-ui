import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
export default defineConfig({ base: './', plugins: [react(), { name: 'same-origin', enforce: 'post', transformIndexHtml: (html) => html.replaceAll(' crossorigin', '') }], build: { modulePreload: false } });
