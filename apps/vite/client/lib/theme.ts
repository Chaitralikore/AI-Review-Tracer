import type { CSSProperties } from "react"

/**
 * Dark palette mapped from the design system primitives (neutral / secondary /
 * primary / status scales). Applied as CSS variables on the app root so every
 * semantic utility (bg-background, text-foreground, …) flips together.
 */
export const DARK_THEME_VARS = {
  "--background": "hsl(217.5 16.7% 9.4%)",
  "--foreground": "hsl(217.5 16.7% 90.6%)",
  "--card": "hsl(217.5 22.2% 14.1%)",
  "--card-foreground": "hsl(217.5 16.7% 90.6%)",
  "--popover": "hsl(217.5 22.2% 14.1%)",
  "--popover-foreground": "hsl(217.5 16.7% 90.6%)",
  "--primary": "hsl(222.7 73.7% 80.6%)",
  "--primary-foreground": "hsl(224.1 68.5% 24.9%)",
  "--secondary": "hsl(217.5 22.2% 14.1%)",
  "--secondary-foreground": "hsl(217.5 16.7% 90.6%)",
  "--muted": "hsl(217.5 22.2% 14.1%)",
  "--muted-foreground": "hsl(216 17.6% 83.3%)",
  "--accent": "hsl(173 73.2% 16.1%)",
  "--accent-foreground": "hsl(174.3 51.2% 92%)",
  "--destructive": "hsl(0 80.4% 80%)",
  "--destructive-foreground": "hsl(0 65.4% 26.1%)",
  "--border": "hsl(217.5 17.1% 27.5%)",
  "--input": "hsl(217.5 17.1% 27.5%)",
  "--ring": "hsl(223.4 72.4% 55.9%)",
  "--success": "hsl(143.1 47.9% 71.4%)",
  "--success-foreground": "hsl(145.9 58.6% 17.1%)",
  "--warning": "hsl(41.8 88% 70.6%)",
  "--warning-foreground": "hsl(39.1 89.9% 19.4%)",
  colorScheme: "dark",
} as CSSProperties
