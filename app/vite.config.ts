import { defineConfig } from 'vitest/config'
import preact from '@preact/preset-vite'

export default defineConfig({
  // Preact runs the same React code at ~10 kB instead of ~68 kB gzipped: much less to download and start on old phones
  plugins: [preact(), {
    // the list of this build's hashed files: the service worker deletes older versions' files from the phone (sw.js, tidy)
    name: 'asset-list', apply: 'build',
    generateBundle(_, bundle) { this.emitFile({ type: 'asset', fileName: 'asset-list.json', source: JSON.stringify(Object.keys(bundle).filter((f) => f.startsWith('assets/'))) }) },
  }],
  test: { testTimeout: 30000, hookTimeout: 90000 }, // the whole-list matcher tests index 37,000 items first
  server: { fs: { allow: ['..'] } }, // catalogue lives in ../supabase/seed
  build: {
    target: ['es2019', 'safari13'], cssTarget: 'safari13',
    rollupOptions: {
      // libraries change rarely: separate files stay cached on the phone across app updates
      output: { manualChunks: (id) => id.includes('node_modules/@supabase/postgrest-js') ? 'postgrest' : id.includes('node_modules/@supabase') ? 'supabase' : id.includes('node_modules/preact') ? 'react' : id.includes('node_modules/qrcode') ? 'qrcode' : id.includes('seed/catalog.json') ? 'catalog' : id.includes('ui2/packs') ? 'packs' : undefined },
    },
  },
})
