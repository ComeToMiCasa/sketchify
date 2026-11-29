# Changelog

All notable changes to postcss-sketchify are written here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.1] - 2026-11-30

### Added

- Every declaration and rule the plugin writes carries the source of the CSS it came from, so source maps and later plugins point at the line you wrote.
- Firefox support, tested in CI next to Chromium and WebKit. Known issue: when a hover swaps a drawing, the border can go blank for one frame.
- A landing page with a live demo: https://cometomicasa.github.io/sketchify/

### Changed

- All errors, warnings, the size report and the command line help are in English.
- The package homepage is the landing page. The `sketchify` command line package needs postcss-sketchify 0.1.1.

## [0.1.0] - 2026-11-17

First release.

### Added

- Hand-drawn `border-image` drawings for four-sided solid px borders, square or rounded up to 32px, with roughness presets (`subtle`, `normal`, `messy`) or a number.
- One-sided lines and `hr`, reaching both ends of the element.
- Hand-drawn underlines for `text-decoration: underline` on inline elements, one per line of text.
- Fills with `--sketch-fill`: `rough`, `marker`, `hatch` (a repeating pattern, or exact strokes on elements of known size) and `solid`.
- Neighbouring elements get different drawings (3 seeds × 4 mirrorings).
- Hover, focus, modifier and `@media` rules keep the same shape in their own colour, including combinations; colours from `var()` are resolved at build time, with `prefers-color-scheme: dark` themes.
- `@sketchify base;` for hand-drawn form controls, buttons, links and `hr`, in a cascade layer your styles always beat.
- Errors and warnings that point at the declaration and say how to fix it, a size budget and a `sketchify-report` message.
- The `sketchify` command line tool (also published on its own as `sketchify`), with `sketchify.config.js`.

[Unreleased]: https://github.com/ComeToMiCasa/sketchify/compare/v0.1.1...HEAD
[0.1.1]: https://github.com/ComeToMiCasa/sketchify/compare/4202e5b...v0.1.1
[0.1.0]: https://github.com/ComeToMiCasa/sketchify/tree/4202e5b
