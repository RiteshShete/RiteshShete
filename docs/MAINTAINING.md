# Maintaining this profile

Everything you see on the profile is a plain file in this repository. There is no server, no build on GitHub and no
runtime service: images are SVG files committed to `assets/`, and all reading text is normal Markdown in `README.md`.

## Layout

```
README.md                 the profile page (hand-edited, except the block between the activity markers)
assets/                   generated SVG pictures: banner, section headers, icons, project cards, language bar, closing card
scripts/
  build-assets.mjs        generates every SVG in assets/ and rewrites the activity block in README.md
  fetch-activity.mjs      reads real numbers from GitHub (needs the `gh` CLI, signed in) into data/activity.json
  data/activity.json      the last numbers fetched
  src-images/             the two RoomSync screen exports used on the RoomSync card (resized JPEGs)
  package.json            dev tools only: opentype.js and two OFL fonts (Hanken Grotesk, JetBrains Mono)
docs/MAINTAINING.md       this file
```

## Why text is not "text" inside the SVGs

GitHub shows images through a proxy that cannot load web fonts, so the generator converts the headlines to outlines
(vector paths). The same SVG then looks identical on every device. Long reading text is kept out of the images on
purpose: it stays selectable, readable on a phone and available to screen readers.

## Regenerate the pictures

```bash
cd scripts
npm install          # first time only
npm run build        # rewrites assets/*.svg and the activity block in README.md
```

## Refresh the activity numbers

```bash
cd scripts
node fetch-activity.mjs   # writes data/activity.json from the GitHub API
npm run build
```

Commit `assets/`, `README.md` and `scripts/data/activity.json`.

## Change colours or fonts

All colour tokens are in the `C` object at the top of `scripts/build-assets.mjs`. Fonts are loaded from the
`@fontsource` packages in `scripts/package.json`. Only characters in the Latin subset of those fonts can be drawn
(the generator stops with an error if a glyph is missing; avoid arrows and the rupee sign in picture text).

## Change a project card

The text on a card (title, one line) is in `projects()` in `scripts/build-assets.mjs`. The "opportunity, role, built
with" notes under each card are plain Markdown in `README.md`. The RoomSync screens come from the public
`roomsync` repository (`UI/` folder); replace the JPEGs in `scripts/src-images/` to change them.

## Rules this profile follows

- Every number comes from the GitHub API or from a repository. Nothing is estimated.
- No secrets, tokens or private client information are stored here.
- No third-party widget or stats service is loaded at view time, so nothing can break or be rate-limited.
