# Maintaining this profile

Everything on the profile is a plain file in this repository. There is no server, no build on GitHub and no runtime
service: pictures are SVG files in `assets/`, and all reading text is Markdown in `README.md`.

## Layout

```
README.md              the profile page (hand-edited)
assets/                generated SVG pictures: banner, section headers, icons, closing card
scripts/
  build-assets.mjs     generates every SVG in assets/
  package.json         dev tools only: opentype.js and two OFL fonts (Hanken Grotesk, JetBrains Mono)
docs/MAINTAINING.md    this file
```

## Why headline text is drawn as shapes

GitHub shows images through a proxy that cannot load web fonts, so the generator converts the headlines to outlines.
The same file then looks identical on every device. Reading text is kept out of the pictures on purpose, so it stays
selectable, readable on a phone and available to screen readers.

## Regenerate the pictures

```bash
cd scripts
npm install     # first time only
npm run build   # rewrites assets/*.svg
```

Colour tokens are the `C` object at the top of `scripts/build-assets.mjs`. Only characters in the Latin subset of the
fonts can be drawn (the generator stops with an error if a glyph is missing).

## Rules

- No secrets, tokens or private client information are stored here.
- No third-party widget or stats service is loaded at view time, so nothing can break or be rate-limited.
