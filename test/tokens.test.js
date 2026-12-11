import { describe, it } from "node:test";
import assert from "node:assert/strict";

const {
  buildTokenIndex,
  matchToken,
  computeContrastRatio,
  normalizeHex,
} = await import("../dist/index.js");

describe("token matching & WCAG contrast", () => {
  it("normalizes 3-digit hex and rgb values", () => {
    assert.equal(normalizeHex("#fff"), "#ffffff");
    assert.equal(normalizeHex("rgb(59, 130, 246)"), "#3b82f6");
  });

  it("matches colors, font sizes, spacing, and radii to CSS custom properties", () => {
    const idx = buildTokenIndex({
      "--color-primary": "#3b82f6",
      "--text-base": "16px",
      "--space-4": "16px",
      "--radius-md": "8px",
    });
    assert.equal(matchToken("rgb(59, 130, 246)", idx, "color"), "--color-primary");
    assert.equal(matchToken("16px", idx, "font"), "--text-base");
    assert.equal(matchToken("16px", idx, "spacing"), "--space-4");
    assert.equal(matchToken("8px", idx, "radius"), "--radius-md");
    assert.equal(matchToken("#ff00ff", idx, "color"), null);
  });

  it("computes WCAG contrast ratios accurately", () => {
    const bw = computeContrastRatio("#000000", "#ffffff");
    assert.equal(bw.ratio, 21);
    assert.equal(bw.level, "AAA");

    const low = computeContrastRatio("#999999", "#bbbbbb");
    assert.equal(low.level, "Fail");
  });
});
