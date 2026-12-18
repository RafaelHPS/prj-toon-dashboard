import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

import type { Plugin } from 'vite'

/**
 * GitHub Pages has no SPA rewrites: serving the same index.html as 404.html makes deep links
 * such as /players/Name-BR1 load the app, which then routes client-side.
 */
function spaFallbackPlugin(): Plugin {
  return {
    name: 'spa-fallback-404',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(import.meta.dirname, 'dist')
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

const DATA_DRAGON_ORIGIN = 'https://ddragon.leagueoflegends.com'

/**
 * GitHub Pages cannot send HTTP headers, so the CSP ships as a <meta> tag — build only, because
 * the dev server relies on inline scripts for React Fast Refresh.
 * Limitation: frame-ancestors, HSTS and X-Frame-Options cannot be enforced through <meta>.
 */
function contentSecurityPolicyPlugin(supabaseUrl: string): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${DATA_DRAGON_ORIGIN}`,
    "font-src 'self'",
    `connect-src 'self' ${supabaseUrl} ${DATA_DRAGON_ORIGIN}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
    'upgrade-insecure-requests',
  ].join('; ')
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      {
        tag: 'meta',
        attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
        injectTo: 'head-prepend',
      },
    ],
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, 'VITE_')
  return {
    // On GitHub Pages the site lives under /<repo-name>/; the deploy workflow sets VITE_BASE_PATH.
    base: process.env.VITE_BASE_PATH ?? '/',
    plugins: [
      react(),
      spaFallbackPlugin(),
      contentSecurityPolicyPlugin(env.VITE_SUPABASE_URL ?? ''),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    build: {
      sourcemap: false,
      // Fonts stay as files: inlined data: URIs would be blocked by the CSP's font-src 'self'.
      assetsInlineLimit: (filePath: string): boolean | undefined =>
        /\.(woff2?|ttf|otf)$/.test(filePath) ? false : undefined,
    },
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup-tests.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      css: { modules: { classNameStrategy: 'non-scoped' } },
    },
  }
})
