export type TokenCategory = "color" | "spacing" | "font" | "radius";

export interface TokenIndex {
  colors: Map<string, string>;
  spacing: Map<string, string>;
  fonts: Map<string, string>;
  radii: Map<string, string>;
}

export function normalizeHex(raw: string): string | null {
  const s = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  const rgb = s.match(/^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/);
  if (rgb) {
    return (
      "#" +
      [rgb[1], rgb[2], rgb[3]]
        .map((n) => Math.max(0, Math.min(255, Number(n))).toString(16).padStart(2, "0"))
        .join("")
    );
  }
  return null;
}

export function buildTokenIndex(entries: Record<string, string>): TokenIndex {
  const index: TokenIndex = {
    colors: new Map(),
    spacing: new Map(),
    fonts: new Map(),
    radii: new Map(),
  };

  for (const [rawName, rawVal] of Object.entries(entries)) {
    const name = rawName.startsWith("--") ? rawName : `--${rawName}`;
    const val = rawVal.trim().toLowerCase();
    const hex = normalizeHex(val);
    if (hex) {
      if (!index.colors.has(hex)) index.colors.set(hex, name);
      continue;
    }
    if (/^\d+(\.\d+)?(px|rem)$/.test(val)) {
      const lower = name.toLowerCase();
      if (lower.includes("radius") || lower.includes("round") || lower.includes("corner")) {
        if (!index.radii.has(val)) index.radii.set(val, name);
      } else if (lower.includes("font") || lower.includes("text") || lower.includes("size")) {
        if (!index.fonts.has(val)) index.fonts.set(val, name);
      } else {
        if (!index.spacing.has(val)) index.spacing.set(val, name);
      }
    }
  }
  return index;
}

export function hasAnyTokens(index: TokenIndex | null): boolean {
  if (!index) return false;
  return (
    index.colors.size > 0 ||
    index.spacing.size > 0 ||
    index.fonts.size > 0 ||
    index.radii.size > 0
  );
}

export function matchToken(
  rawValue: string,
  index: TokenIndex | null,
  category: TokenCategory
): string | null {
  if (!index || !rawValue) return null;
  if (category === "color") {
    const hex = normalizeHex(rawValue);
    return hex ? index.colors.get(hex) ?? null : null;
  }
  const norm = rawValue.trim().toLowerCase();
  if (category === "radius") return index.radii.get(norm) ?? null;
  if (category === "font") return index.fonts.get(norm) ?? null;
  return index.spacing.get(norm) ?? null;
}

/**
 * Discover `:root` CSS custom properties from accessible document stylesheets.
 */
export function discoverDocumentTokens(doc: Document = document): TokenIndex {
  const raw: Record<string, string> = {};
  const rootCs = getComputedStyle(doc.documentElement);

  for (const sheet of Array.from(doc.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; // cross-origin stylesheet
    }
    for (const rule of Array.from(rules)) {
      if (rule instanceof CSSStyleRule && /:root|html/.test(rule.selectorText)) {
        for (let i = 0; i < rule.style.length; i++) {
          const prop = rule.style[i];
          if (prop.startsWith("--")) {
            const resolved = rootCs.getPropertyValue(prop).trim();
            if (resolved) raw[prop] = resolved;
          }
        }
      }
    }
  }

  return buildTokenIndex(raw);
}

function channelLuminance(c8: number): number {
  const s = c8 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/**
 * Compute WCAG 2.1 contrast ratio between two hex/rgb colors.
 */
export function computeContrastRatio(
  fgRaw: string,
  bgRaw: string
): { ratio: number; level: "AAA" | "AA" | "AA Large" | "Fail" } | null {
  const fg = normalizeHex(fgRaw);
  const bg = normalizeHex(bgRaw);
  if (!fg || !bg) return null;

  const parse = (h: string) => [
    parseInt(h.slice(1, 3), 16),
    parseInt(h.slice(3, 5), 16),
    parseInt(h.slice(5, 7), 16),
  ];
  const [fr, fgC, fb] = parse(fg);
  const [br, bgC, bb] = parse(bg);

  const l1 = 0.2126 * channelLuminance(fr) + 0.7152 * channelLuminance(fgC) + 0.0722 * channelLuminance(fb);
  const l2 = 0.2126 * channelLuminance(br) + 0.7152 * channelLuminance(bgC) + 0.0722 * channelLuminance(bb);

  const ratio = Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  const level = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail";
  return { ratio, level };
}
