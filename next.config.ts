import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const isProd = process.env.NODE_ENV === 'production'

// Report-only CSP (P4 / D-P1): observe what the JSON-LD inline + Next runtime +
// YouTube/Instagram embeds actually need before switching to an enforcing policy.
// Report-only never blocks, so it's safe across the inline-heavy /admin UI too.
const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.youtube.com https://s.ytimg.com https://www.instagram.com https://platform.instagram.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' https://fonts.gstatic.com",
  "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com",
  "connect-src 'self' https:",
  "base-uri 'self'",
  "form-action 'self'",
  // Lock down a few high-value directives now (these never break a normal site):
  "object-src 'none'",
  "frame-ancestors 'self'",
  // Capture would-be violations at /csp-report so we can tighten toward an
  // enforcing policy (drop 'unsafe-inline'/'unsafe-eval') once the report is clean.
  'report-uri /csp-report',
].join('; ')

// Baseline security headers (P4). HSTS only in prod (HTTPS).
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Content-Security-Policy-Report-Only', value: cspReportOnly },
  ...(isProd
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
]

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
  // /concepts is a set of static design pages in public/concepts (a pitch, not
  // part of the site). Map the folder URLs to their index.html. beforeFiles, so
  // the [slug] catch-all never sees them.
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/concepts', destination: '/concepts/index.html' },
        { source: '/concepts/:design([1-7]-[a-z]+)', destination: '/concepts/:design/index.html' },
      ],
      afterFiles: [],
      fallback: [],
    }
  },
  webpack: (webpackConfig, { webpack, isServer }) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    // Payload's safeFetch + the Vercel Blob client upload handler pull in `undici`,
    // which imports Node builtins via the `node:` URI scheme (node:assert,
    // node:buffer, worker_threads, …). Webpack can't resolve the `node:` scheme,
    // so the build fails. Strip the prefix so the builtins resolve…
    webpackConfig.plugins.push(
      new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: { request: string }) => {
        resource.request = resource.request.replace(/^node:/, '')
      }),
    )

    // …and on the CLIENT bundle, cut the whole server-only chain out. The Vercel
    // Blob *client* upload handler pulls in payload's safeFetch → undici (a Node
    // HTTP client) which needs Node builtins. Client uploads are disabled, so this
    // never runs in the browser — alias undici to an empty module and stub the
    // Node-only builtins so the bundle just *resolves* at build time.
    if (!isServer) {
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        undici: false,
        // The Vercel Blob client upload handler imports the cloud-storage
        // `/utilities`, which pull payload's server internals (file-type, dns,
        // undici) into the browser bundle. Cut those, plus the server-only package
        // root (`$` = exact match). Do NOT alias the bare package name: webpack
        // aliases match subpaths too, so that also emptied
        // `@payloadcms/plugin-cloud-storage/client`, whose createClientUploadHandler
        // runs when the admin's import map loads. That crashed /admin with
        // "createClientUploadHandler is not a function". `/client` only imports
        // React + @payloadcms/ui, so it's browser-safe. `getFileKey` (from
        // /utilities) only runs on a client upload, which is disabled.
        '@payloadcms/plugin-cloud-storage$': false,
        '@payloadcms/plugin-cloud-storage/utilities': false,
      }
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        assert: false,
        async_hooks: false,
        buffer: false,
        console: false,
        crypto: false,
        diagnostics_channel: false,
        events: false,
        fs: false,
        http: false,
        https: false,
        net: false,
        os: false,
        path: false,
        perf_hooks: false,
        stream: false,
        tls: false,
        util: false,
        worker_threads: false,
        zlib: false,
      }
    }

    return webpackConfig
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
