# Spektr

Token-aware design spec overlay for React. Hold `Alt` and hover any element to inspect box spacing, typography, colors, **matched design tokens**, and **live WCAG contrast** — like Figma Inspect directly inside your app.

## Features

- **Box model & spacing overlay:** visual padding/margin guides + dimensions on `Alt+hover`, pin with `Alt+click`, unpin with `Esc`.
- **Automatic CSS token discovery:** reads `:root` custom properties from your stylesheets (or pass an explicit `tokens` map) and shows matched token names (`--color-primary`, `--radius-md`, `--text-base`) right next to computed values.
- **Drift highlighting (`highlightDrift`):** flags computed colors, font sizes, gaps, and radii that don't match any design token.
- **Live WCAG contrast:** displays exact contrast ratio and AA/AAA/Fail badge whenever text and background colors are present.

## Install

> npm still has 0.1.0, which inspects spacing, typography and colors. The token matching, drift highlighting and contrast described above are in 0.2.0 in this repository and not yet published.

```bash
npm i @andrewaitken/spektr
```

## Usage

```tsx
import { Spektr } from "@andrewaitken/spektr";

export function App() {
  return (
    <Spektr enabled={import.meta.env.DEV} highlightDrift>
      <YourApp />
    </Spektr>
  );
}
```

Or pass an explicit token map:

```tsx
<Spektr
  highlightDrift
  tokens={{
    "--color-primary": "#3b82f6",
    "--radius-md": "8px",
    "--text-base": "16px",
  }}
>
  <YourApp />
</Spektr>
```

## License

MIT · Part of the [design-system & AI tooling suite](https://antoshkin.tech/en/projects).
