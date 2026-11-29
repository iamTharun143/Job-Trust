import type { NextConfig } from "next"

const config: NextConfig = {
  agentRules: false,
  devIndicators: false,
  turbopack: { root: process.cwd() },
  poweredByHeader: false,
  logging: { incomingRequests: { ignore: [/^\/auth\/callback(?:[/?]|$)/u] } },
  distDir: process.env.JOBTRUST_BUILD_DIR || ".next",
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    }, {
      source: "/auth/callback",
      headers: [
        { key: "Cache-Control", value: "no-store" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ],
    }]
  },
}

export default config
