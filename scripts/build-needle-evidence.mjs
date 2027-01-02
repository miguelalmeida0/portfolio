import { resolve } from 'node:path';
import { build } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export async function buildNeedleEvidence(output) {
  await build({
    configFile: false,
    base: './',
    publicDir: false,
    resolve: { alias: { $lib: resolve('src/lib') } },
    plugins: [svelte({ configFile: false })],
    build: {
      outDir: resolve(output, 'case-motion/needle-evidence'),
      emptyOutDir: true,
      lib: {
        entry: resolve('src/lib/case-studies/needle/evidence.ts'),
        formats: ['es'],
        fileName: 'evidence',
        cssFileName: 'evidence'
      }
    }
  });
}
