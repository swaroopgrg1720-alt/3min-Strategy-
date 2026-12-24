/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // The old EA and indicator pages are retired. Temporary redirects, so nothing is cached for good.
  async redirects() {
    const to = (source, destination) => ({ source, destination, permanent: false });
    return [
      to("/pricing", "/challenges"), to("/checkout", "/challenges"), to("/compare", "/challenges"),
      to("/help", "/faq"), to("/documentation", "/faq"),
      to("/ea/:path*", "/"), to("/ea", "/"), to("/indicator/:path*", "/"), to("/indicator", "/"),
      to("/performance", "/"), to("/preview/:path*", "/"), to("/features", "/how-it-works"), to("/markets", "/trading-rules"),
      ...["bot", "documentation", "downloads", "indicator", "license", "renew", "requests"].flatMap((d) => [to(`/dashboard/${d}`, "/dashboard"), to(`/dashboard/${d}/:path*`, "/dashboard")]),
      to("/checkout/success", "/dashboard"), to("/checkout/cancelled", "/challenges"),
      to("/blog/:path*", "/"), to("/blog", "/"), to("/changelog", "/"),
    ];
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
