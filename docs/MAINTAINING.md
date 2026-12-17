# Maintaining this profile

Everything on the profile is a plain file in this repository. There is no server, no build on GitHub and no runtime
service: pictures are SVG files in `assets/`, and all reading text is Markdown in `README.md`.

## Layout

```
README.md              the profile page (hand-edited)
assets/                banner, section headers and closing card (generated SVG) + icon-1..6.png (cropped artwork)
scripts/
  build-assets.mjs     generates every SVG in assets/
  art/hero.jpg         artwork behind the banner (embedded into banner.svg)
  art/closing.jpg      artwork behind the closing card (embedded into closing.svg)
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
npm run build   # rewrites the SVGs in assets/
```

Colour tokens are the `C` object at the top of `scripts/build-assets.mjs`. Only characters in the Latin subset of the
fonts can be drawn (the generator stops with an error if a glyph is missing).

## Artwork

The banner background, the closing-card background and the six icons come from artwork made outside this repo
(hero 2400x750, closing 1800x440, icons 168x168 with rounded corners). To change one, replace `scripts/art/hero.jpg` or
`closing.jpg` and run the build, or replace `assets/icon-N.png` directly. The headline text stays vector, drawn over
the picture with a dark left-hand gradient so it remains readable.

## Rules

- No secrets, tokens or private client information are stored here.
- No third-party widget or stats service is loaded at view time, so nothing can break or be rate-limited.
