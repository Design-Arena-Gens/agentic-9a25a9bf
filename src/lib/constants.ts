export const AD_SIZES = {
  "1080x1080": {
    key: "1080x1080" as const,
    label: "Square",
    description: "Perfect for feed placements and carousels",
    width: 1080,
    height: 1080,
    ratioLabel: "1:1",
  },
  "1080x1350": {
    key: "1080x1350" as const,
    label: "Vertical",
    description: "Optimised for Instagram and Facebook feeds",
    width: 1080,
    height: 1350,
    ratioLabel: "4:5",
  },
} as const;

export type AdSizeKey = keyof typeof AD_SIZES;

export const STYLE_PRESETS = {
  modern: {
    key: "modern" as const,
    label: "Modern",
    description: "Bold gradients, crisp typographic hierarchy",
    background: "#121624",
    gradientStart: "#6c5cff",
    gradientEnd: "#54a8ff",
    accent: "#f986ff",
    accentSecondary: "#73fff1",
    textPrimary: "#f4f6fb",
    textSecondary: "#c3c8d9",
    badge: "Featured Drop",
  },
  minimal: {
    key: "minimal" as const,
    label: "Minimal",
    description: "Muted palette with editorial typography",
    background: "#f7f7f9",
    gradientStart: "#ffffff",
    gradientEnd: "#d8dee9",
    accent: "#0f172a",
    accentSecondary: "#38bdf8",
    textPrimary: "#0f172a",
    textSecondary: "#475569",
    badge: "New Arrival",
  },
  ecommerce: {
    key: "ecommerce" as const,
    label: "Ecommerce",
    description: "High-energy highlight and conversion cues",
    background: "#0b1016",
    gradientStart: "#ff6b6b",
    gradientEnd: "#ffd166",
    accent: "#1ef2ff",
    accentSecondary: "#f56bff",
    textPrimary: "#ffffff",
    textSecondary: "#cbd5f5",
    badge: "Limited Offer",
  },
  luxury: {
    key: "luxury" as const,
    label: "Luxury",
    description: "Deep contrast with gold foil flourishes",
    background: "#0b0b10",
    gradientStart: "#111620",
    gradientEnd: "#1f2937",
    accent: "#fbd38d",
    accentSecondary: "#fed7aa",
    textPrimary: "#fefcf5",
    textSecondary: "#d6bc8c",
    badge: "Signature Edition",
  },
} as const;

export type AdStyleKey = keyof typeof STYLE_PRESETS;

export const STYLE_KEYS: AdStyleKey[] = ["modern", "minimal", "ecommerce", "luxury"];

export const MAX_PROMPT_LENGTH = 400;
export const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB
