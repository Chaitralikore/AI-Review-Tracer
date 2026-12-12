import type { CSSProperties } from "react"

/**
 * Dark palette mapped from the design system primitives (neutral / secondary /
 * primary / tertiary / status scales). Applied as CSS variables on the app root
 * so every semantic utility (bg-background, text-foreground, …) flips together.
 */
export const DARK_THEME_VARS = {
  "--background": "hsl(0 0% 8.2%)",
  "--foreground": "hsl(48 23.8% 95.9%)",
  "--card": "hsl(48 4.5% 12%)",
  "--card-foreground": "hsl(48 23.8% 95.9%)",
  "--popover": "hsl(48 4.5% 12%)",
  "--popover-foreground": "hsl(48 23.8% 95.9%)",
  "--primary": "hsl(44.5 100% 50%)",
  "--primary-foreground": "hsl(0 0% 8.2%)",
  "--secondary": "hsl(48 4.5% 12%)",
  "--secondary-foreground": "hsl(48 23.8% 95.9%)",
  "--muted": "hsl(48 4.5% 21.8%)",
  "--muted-foreground": "hsl(45 9.3% 83.1%)",
  "--accent": "hsl(186.7 64.3% 16.5%)",
  "--accent-foreground": "hsl(186.9 61.9% 91.8%)",
  "--destructive": "hsl(7.5 74.6% 76.9%)",
  "--destructive-foreground": "hsl(6.6 77.4% 20.8%)",
  "--border": "hsl(60 2.8% 28.2%)",
  "--input": "hsl(45 9.3% 83.1%)",
  "--ring": "hsl(44.5 100% 50%)",
  "--success": "hsl(130.5 37.3% 70%)",
  "--success-foreground": "hsl(136.7 58.9% 14.3%)",
  "--warning": "hsl(32.7 83.5% 69%)",
  "--warning-foreground": "hsl(31.9 91% 17.5%)",
  "--grid-line": "hsl(48 4.5% 16%)",
  colorScheme: "dark",
} as CSSProperties
