import { z } from "zod";

/** Admin-controlled site appearance. Pure module: safe on server and client. */

const hex = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use a 6-digit hex colour like #2f4bdb");

export const RADIUS_PRESETS = {
  sharp: { sm: "2px", md: "4px", lg: "6px", xl: "10px" },
  default: { sm: "6px", md: "8px", lg: "10px", xl: "16px" },
  round: { sm: "10px", md: "14px", lg: "18px", xl: "24px" },
} as const;

export const themeSchema = z.object({
  primary: hex,
  primaryDark: hex,
  radius: z.enum(["sharp", "default", "round"]),
  sidebar: z.enum(["ink", "brand", "light"]),
  mode: z.enum(["light", "dark", "system"]),
  textSize: z.enum(["small", "default", "large"]),
  headingFont: z.enum(["serif", "sans"]),
  density: z.enum(["comfortable", "compact"]),
  animations: z.enum(["full", "reduced"]),
});

export type ThemeSettings = z.infer<typeof themeSchema>;

export const DEFAULT_THEME: ThemeSettings = {
  primary: "#2f4bdb",
  primaryDark: "#8fa3ff",
  radius: "default",
  sidebar: "ink",
  mode: "light",
  textSize: "default",
  headingFont: "serif",
  density: "comfortable",
  animations: "full",
};

export const THEME_PRESETS: Array<{ name: string; primary: string; primaryDark: string }> = [
  { name: "Cobalt", primary: "#2f4bdb", primaryDark: "#8fa3ff" },
  { name: "Emerald", primary: "#0f7a4e", primaryDark: "#5fd49b" },
  { name: "Crimson", primary: "#c02642", primaryDark: "#ff8da1" },
  { name: "Amber", primary: "#a05a00", primaryDark: "#f2b83a" },
  { name: "Violet", primary: "#6d3fd1", primaryDark: "#b9a0ff" },
  { name: "Slate", primary: "#3d4a5c", primaryDark: "#aab6c8" },
];

const LIGHT_SURFACE = "#ffffff";
const DARK_SURFACE = "#0d0e10";

function channels(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(h: string) {
  const [r, g, b] = channels(h).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Text colour that stays readable on top of the given brand fill. */
export function readableOn(fill: string) {
  return contrastRatio(fill, "#ffffff") >= contrastRatio(fill, "#0d0e10") ? "#ffffff" : "#0d0e10";
}

/** Brand colour is also used as TEXT/links, so it must hold 4.5:1 on its page surface. */
export function themeProblems(t: Pick<ThemeSettings, "primary" | "primaryDark">): string[] {
  const out: string[] = [];
  if (contrastRatio(t.primary, LIGHT_SURFACE) < 4.5)
    out.push("Light-mode colour is too light for text and links (needs 4.5:1 contrast on white).");
  if (contrastRatio(t.primaryDark, DARK_SURFACE) < 4.5)
    out.push("Dark-mode colour is too dark for text and links (needs 4.5:1 on the dark background).");
  return out;
}

const mix = (c: string, pct: number, into: string) => `color-mix(in srgb, ${c} ${pct}%, ${into})`;

/** CSS that overrides the design tokens in globals.css. Only validated values reach it. */
export function buildThemeCss(t: ThemeSettings): string {
  const r = RADIUS_PRESETS[t.radius];
  const scale = (base: string, white: string) => ({
    50: mix(base, 8, white), 100: mix(base, 16, white), 200: mix(base, 32, white), 300: mix(base, 52, white),
    400: mix(base, 76, white), 500: mix(base, 90, white), 600: base, 700: mix(base, 86, "#000"),
    800: mix(base, 70, "#000"), 900: mix(base, 55, "#000"),
  });
  const s = scale(t.primary, "#fff");
  const scaleVars = Object.entries(s).map(([k, v]) => `--color-primary-${k}:${v};`).join("");

  let sidebarLight = "";
  let sidebarDark = "";
  if (t.sidebar === "brand") {
    sidebarLight = `--sidebar:${mix(t.primary, 20, "#0a0b0e")};--sidebar-accent:${mix(t.primary, 34, "#0a0b0e")};--sidebar-border:${mix(t.primary, 30, "#0a0b0e")};`;
    sidebarDark = `--sidebar:${mix(t.primaryDark, 14, "#08090a")};--sidebar-accent:${mix(t.primaryDark, 26, "#08090a")};--sidebar-border:${mix(t.primaryDark, 24, "#08090a")};`;
  } else if (t.sidebar === "light") {
    sidebarLight = `--sidebar:#ffffff;--sidebar-foreground:var(--ink);--sidebar-primary:var(--primary);--sidebar-primary-foreground:var(--primary-foreground);--sidebar-accent:var(--accent-soft);--sidebar-accent-foreground:var(--ink);--sidebar-border:var(--border);--sidebar-ring:var(--primary);`;
    sidebarDark = `--sidebar:var(--surface);--sidebar-foreground:var(--ink);--sidebar-primary:var(--primary);--sidebar-primary-foreground:var(--primary-foreground);--sidebar-accent:var(--accent-soft);--sidebar-accent-foreground:var(--ink);--sidebar-border:var(--border);`;
  }

  const extras =
    (t.textSize === "small" ? "html{font-size:15px}" : t.textSize === "large" ? "html{font-size:17.5px}" : "") +
    (t.headingFont === "sans" ? ".font-serif{font-family:var(--font-inter),ui-sans-serif,system-ui,sans-serif}" : "") +
    (t.density === "compact" ? '[data-slot="table-cell"]{padding-block:.4rem}[data-slot="table-head"]{height:2.25rem}' : "") +
    (t.animations === "reduced"
      ? "*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important;scroll-behavior:auto!important}"
      : "");

  return (
    extras +
    `:root{--primary:${t.primary};--primary-hover:${mix(t.primary, 86, "#000")};--primary-foreground:${readableOn(t.primary)};` +
    `--accent-soft:${mix(t.primary, 9, "#fff")};--info:${t.primary};--info-soft:${mix(t.primary, 9, "#fff")};--code-cobalt:${t.primary};` +
    `--r-sm:${r.sm};--r-md:${r.md};--r-lg:${r.lg};--r-xl:${r.xl};${scaleVars}${sidebarLight}}` +
    `.dark{--primary:${t.primaryDark};--primary-hover:${mix(t.primaryDark, 86, "#fff")};--primary-foreground:${readableOn(t.primaryDark)};` +
    `--accent-soft:${mix(t.primaryDark, 16, DARK_SURFACE)};--info:${t.primaryDark};--info-soft:${mix(t.primaryDark, 16, DARK_SURFACE)};--code-cobalt:${t.primaryDark};${sidebarDark}}`
  );
}

/** Applied before paint so the chosen default mode never flashes the wrong theme. */
export function themeBootScript(mode: ThemeSettings["mode"]) {
  return `try{var m=localStorage.getItem("theme")||${JSON.stringify(mode)};var d=m==="dark"||(m==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.dataset.defaultTheme=${JSON.stringify(mode)}}catch(e){}`;
}
