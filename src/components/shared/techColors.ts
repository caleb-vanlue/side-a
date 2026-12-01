export const TECH_COLORS = {
  // Frontend Frameworks & Libraries
  "Next.js": "bg-blue-100 text-blue-700",
  "Vue.js": "bg-green-100 text-green-700",
  React: "bg-cyan-100 text-cyan-700",
  SwiftUI: "bg-orange-100 text-orange-700",
  "Jetpack Compose": "bg-lime-100 text-lime-700",
  Expo: "bg-zinc-100 text-zinc-700",
  "React Native": "bg-sky-100 text-sky-700",
  MapLibre: "bg-indigo-100 text-indigo-700",

  // Styling
  "Tailwind CSS": "bg-teal-100 text-teal-700",

  // Backend Frameworks
  NestJS: "bg-red-100 text-red-700",
  "ASP.NET": "bg-purple-100 text-purple-700",

  // Languages
  TypeScript: "bg-indigo-100 text-indigo-700",
  "C#": "bg-violet-100 text-violet-700",
  Kotlin: "bg-purple-100 text-purple-700",
  "C++": "bg-blue-100 text-blue-700",
  Python: "bg-yellow-100 text-yellow-700",

  // Databases
  PostgreSQL: "bg-sky-100 text-sky-700",
  PostGIS: "bg-cyan-100 text-cyan-700",
  Supabase: "bg-emerald-100 text-emerald-700",
  MongoDB: "bg-green-100 text-green-700",

  // APIs & Services
  GraphQL: "bg-pink-100 text-pink-700",
  OpenAPI: "bg-amber-100 text-amber-700",
  "Spotify Web API": "bg-emerald-100 text-emerald-700",
  WebSockets: "bg-rose-100 text-rose-700",
  SSE: "bg-lime-100 text-lime-700",

  // Infrastructure & Deployment
  Railway: "bg-slate-100 text-slate-700",
  Vercel: "bg-zinc-100 text-zinc-700",
  "Google Cloud": "bg-yellow-100 text-yellow-700",
  Docker: "bg-blue-100 text-blue-700",
  TrueNAS: "bg-cyan-100 text-cyan-700",
  Cloudflare: "bg-orange-100 text-orange-700",
  Linux: "bg-amber-100 text-amber-700",

  // CMS & Tools
  WordPress: "bg-blue-100 text-blue-700",
  "Apache Kafka": "bg-orange-100 text-orange-700",
  TypeORM: "bg-green-100 text-green-700",
  "Drizzle ORM": "bg-lime-100 text-lime-700",
  Playwright: "bg-emerald-100 text-emerald-700",
  Vitest: "bg-yellow-100 text-yellow-700",
  "Plex Media Server": "bg-purple-100 text-purple-700",
  Jellyfin: "bg-fuchsia-100 text-fuchsia-700",
  "Nginx Proxy Manager": "bg-green-100 text-green-700",
  Immich: "bg-blue-100 text-blue-700",
  Frigate: "bg-teal-100 text-teal-700",
  "Pi-hole": "bg-red-100 text-red-700",
  "ESP32 / ESP-IDF": "bg-red-100 text-red-700",
  "Claude Code": "bg-orange-100 text-orange-700",
} as const;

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
  Supabase: "https://supabase.com",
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
  Jellyfin: "https://jellyfin.org",
  "Nginx Proxy Manager": "https://nginxproxymanager.com",
  Immich: "https://immich.app",
  Frigate: "https://frigate.video",
  "Pi-hole": "https://pi-hole.net",
  "ESP32 / ESP-IDF": "https://www.espressif.com/en/products/sdks/esp-idf",
  "Claude Code": "https://claude.com/product/claude-code",
} as const;

const FALLBACK_COLORS = [
  "bg-rose-100 text-rose-700",
  "bg-fuchsia-100 text-fuchsia-700",
  "bg-emerald-100 text-emerald-700",
  "bg-teal-100 text-teal-700",
  "bg-cyan-100 text-cyan-700",
  "bg-sky-100 text-sky-700",
  "bg-indigo-100 text-indigo-700",
  "bg-violet-100 text-violet-700",
];

export function getTechColor(technology: string): string {
  if (technology in TECH_COLORS) {
    return TECH_COLORS[technology as keyof typeof TECH_COLORS];
  }

  const hash = technology.split("").reduce((a, b) => {
    a = (a << 5) - a + b.charCodeAt(0);
    return a & a;
  }, 0);

  const colorIndex = Math.abs(hash) % FALLBACK_COLORS.length;
  return FALLBACK_COLORS[colorIndex];
}

export function getTechUrl(technology: string): string | undefined {
  return TECH_URLS[technology as keyof typeof TECH_URLS];
}
