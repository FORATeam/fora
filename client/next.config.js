const apiUrl = process.env.NEXT_PUBLIC_API_URL
  ? new URL(process.env.NEXT_PUBLIC_API_URL)
  : undefined;
const apiOrigin = apiUrl?.origin ?? '';

// Uploaded logos are ActiveStorage URLs under the backend root, which is the API URL without its /api/vN suffix.
const uploadsPattern = apiUrl && {
  protocol: apiUrl.protocol.replace(':', ''),
  hostname: apiUrl.hostname,
  port: apiUrl.port,
  pathname: `${apiUrl.pathname.replace(/\/api\/v\d+\/?$/, '')}/rails/active_storage/**`,
};

// Inline bootstrap script rendered by next-plausible; update the hash if the package changes it.
const plausibleInitHash = "'sha256-/6SBPqW+GW+//4nlXX6Y1nR9dWlh0gsQJ6KK71djH6A='";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' ${plausibleInitHash} https://plausible.io`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: https://cdnjs.cloudflare.com ${apiOrigin}`,
  `connect-src 'self' https://plausible.io ${apiOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
]
  .map((directive) => directive.trim())
  .join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicy },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH,
  poweredByHeader: false,
  images: {
    remotePatterns: uploadsPattern ? [uploadsPattern] : [],
  },
  output: 'standalone',
  webpack(config) {
    const imageRule = config.module.rules.find((rule) => rule?.loader === 'next-image-loader');
    const notSprite = { not: [...imageRule.resourceQuery.not, /sprite/] };
    // A custom .svg rule makes Next drop svg from its image rule, so plain svg imports get their own copy of it.
    config.module.rules.push(
      { ...imageRule, test: /\.svg$/i, resourceQuery: notSprite },
      {
        test: /\.svg$/i,
        resourceQuery: /sprite/,
        // Several icons share a file name in different folders; the hash keeps their symbol ids apart.
        use: { loader: 'svg-sprite-loader', options: { symbolId: '[name]-[hash:8]' } },
      },
    );
    imageRule.resourceQuery = notSprite;
    return config;
  },
  async headers() {
    if (process.env.NODE_ENV !== 'production') return [];
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: '/auth',
        destination: '/auth/details',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;
