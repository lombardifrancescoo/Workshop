import { defineConfig } from 'vite';

// Strudel deve essere caricato UNA volta sola (core/superdough condivisi con soundfonts):
// niente pre-bundle separati, tutto nello stesso passaggio e deduplicato.
export default defineConfig({
  resolve: { dedupe: ['@strudel/core', '@strudel/pattern', '@strudel/webaudio', 'superdough'] },
  optimizeDeps: { include: ['@strudel/web/web.mjs', '@strudel/soundfonts'] },
});
