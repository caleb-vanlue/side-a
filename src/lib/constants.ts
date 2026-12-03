export interface NavigationLink {
  href: string;
  label: string;
  external?: boolean;
}

export const NAVIGATION_LINKS: NavigationLink[] = [
  { href: "/", label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/collection", label: "My Records" },
];

// Arm and groove geometry lives in recordGeometry.ts
export const VINYL_CONSTANTS = {
  DEFAULT_ROTATION_SPEED: 1,
  LABEL_SIZE_PERCENTAGE: 35,
  SPINDLE_HOLE_SIZE_PERCENTAGE: 3,
} as const;

export const ANIMATION_DURATIONS = {
  FAST: 200,
  MEDIUM: 300,
  SLOW: 500,
  TONE_ARM_ANIMATION: 300,
} as const;

export const CONTACT = {
  EMAIL: "vanluecaleb@icloud.com",
  GITHUB: "https://github.com/caleb-vanlue",
  REPO: "https://github.com/caleb-vanlue/side-a",
  LETTERBOXD: "https://letterboxd.com/irrelativity/",
} as const;

export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;
