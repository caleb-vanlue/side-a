// Each technology's own site, for the chips that link to it. Tags no longer carry a color
// of their own (docs/adr/0001-the-design-pass.md): every chip is the same neutral pill.
export const TECH_URLS = {
  // Frontend Frameworks & Libraries
  "Next.js": "https://nextjs.org",
  "Vue.js": "https://vuejs.org",
  React: "https://reactjs.org",
  SwiftUI: "https://developer.apple.com/xcode/swiftui/",
  "Jetpack Compose": "https://developer.android.com/jetpack/compose",
  Expo: "https://expo.dev",
  "React Native": "https://reactnative.dev",
  MapLibre: "https://maplibre.org",

  // Styling
  "Tailwind CSS": "https://tailwindcss.com",

  // Backend Frameworks
  NestJS: "https://nestjs.com",
  "ASP.NET": "https://dotnet.microsoft.com/apps/aspnet",

  // Languages
  TypeScript: "https://www.typescriptlang.org",
  "C#": "https://docs.microsoft.com/en-us/dotnet/csharp/",
  Kotlin: "https://kotlinlang.org",
  "C++": "https://isocpp.org",
  Python: "https://www.python.org",

  // Databases
  PostgreSQL: "https://www.postgresql.org",
  PostGIS: "https://postgis.net",
  MongoDB: "https://www.mongodb.com",

  // APIs & Services
  GraphQL: "https://graphql.org",
  OpenAPI: "https://www.openapis.org",
  "Spotify Web API": "https://developer.spotify.com/documentation/web-api/",
  WebSockets: "https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API",
  SSE: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events",

  // Infrastructure & Deployment
  Railway: "https://railway.app",
  Vercel: "https://vercel.com",
  "Google Cloud": "https://cloud.google.com",
  Docker: "https://www.docker.com",
  TrueNAS: "https://www.truenas.com",
  Cloudflare: "https://www.cloudflare.com",
  Linux: "https://www.linux.org",

  // CMS & Tools
  WordPress: "https://wordpress.org",
  "Apache Kafka": "https://kafka.apache.org",
  TypeORM: "https://typeorm.io",
  "Drizzle ORM": "https://orm.drizzle.team",
  Playwright: "https://playwright.dev",
  Vitest: "https://vitest.dev",
  "Plex Media Server": "https://www.plex.tv",
  Stripe: "https://stripe.com",
  Passkeys: "https://passkeys.dev",
  Astro: "https://astro.build",
  Supabase: "https://supabase.com",
  Jellyfin: "https://jellyfin.org",
  "Nginx Proxy Manager": "https://nginxproxymanager.com",
  Immich: "https://immich.app",
  Frigate: "https://frigate.video",
  "Pi-hole": "https://pi-hole.net",
  "ESP32 / ESP-IDF": "https://www.espressif.com/en/products/sdks/esp-idf",
  "Claude Code": "https://claude.com/product/claude-code",
} as const;

export function getTechUrl(technology: string): string | undefined {
  return TECH_URLS[technology as keyof typeof TECH_URLS];
}
