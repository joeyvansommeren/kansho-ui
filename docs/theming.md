# Theming

Kanshō is driven by a two-tier system of `--kit-*` CSS variables in `app/globals.css`. You restyle the whole kit by changing variables, never by editing component files.

## How it works

1. Raw values live as `--kit-*` custom properties on `:root`, with dark equivalents under `.dark`.
2. A Tailwind v4 `@theme inline` block aliases those into utilities, so you write `bg-surface`, `text-primary`, `border-border-default`, `text-accent`, and so on.
3. Components only ever use the semantic utilities. That is why a single variable change reflows the entire kit.

## Light and dark

Dark mode is class-based, not OS-based. A `@custom-variant` aligns Tailwind's `dark:` with a `.dark` class on `:root` (or a `[data-theme="dark"]` attribute):

```css
@custom-variant dark (&:where(:root.dark, :root.dark *, [data-theme="dark"], [data-theme="dark"] *));
```

Toggle dark mode by adding or removing `.dark` on the `html` element. The `shell/theme-toggle` component does this for you, and sets `color-scheme` to match.

## The tokens

The system covers:

- **Colour ramps.** `--kit-color-grey-*`, `-blue-*`, `-green-*`, `-red-*`, `-orange-*`, each a numbered 50 to 900 scale. Low numbers are subtle, high numbers are strong, in both modes.
- **Surfaces.** `--kit-color-canvas`, `-sidebar`, `-surface`, `-surface-hover`, `-surface-muted`.
- **Text and icons.** `--kit-color-text-primary`, `-secondary`, `-tertiary`, `-disabled`, `-inverse`, with matching `--kit-color-icon-*`.
- **Borders.** `--kit-color-border-default`, `-soft`.
- **Accent and semantic.** `--kit-color-accent`, `-accent-strong`, plus warning, danger, and success tints and foregrounds.
- **Type.** `--kit-font-ui`, `--kit-font-mono`.

## Customising

To rebrand, override the variables. The cleanest way is to set your own values after the import:

```css
:root {
  --kit-color-accent: #6d3bff;   /* your brand accent */
  --kit-color-canvas: #faf9f6;
}
.dark {
  --kit-color-accent: #8b6dff;
}
```

You do not touch any component. Everything that uses `text-accent` or `bg-canvas` updates at once.

## One source of truth

This token list is the contract between the open-source code and the paid Figma template. The code is the source of truth. When a release changes a token, the Figma file follows. If you are mixing the two, check the token names here first.
