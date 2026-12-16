# AGENTS.md

## Hard Rules

- **Zero code comments**: do not write comments in `.kizu`, `.js`, `.mjs`, `.css`, or `.html` files (only Kizu `unsafe` `///` and `// SAFETY:` are allowed).
- **Zero raw Kizu fences in lessons**: every Kizu snippet in `lessons/<NN>_<slug>/{en,ja}.md` MUST live in a real `.kizu` file and be embedded via `{{code:...}}`, `{{run:...}}`, or `{{fail:...}}`.
- **EN/JA parity**: every lesson must have matching `en.md` and `ja.md` directives; every EN route must have a matching `/ja/` route.
- **No `/bench/` route**: never create `dist/bench/` (collides with `kizu-lang/bench` GitHub Pages). Link to `https://kizu-lang.github.io/bench/`.
- **Public repository hygiene**: never include local machine paths or unrelated private project names anywhere in source, docs, or build output.
- **Light mode only**: keep `color-scheme: light` and avoid trailing Japanese period `。` in headings, buttons, labels, `.lead`, and `.desc`.

## Authoring Contract

Each lesson directory `lessons/<NN>_<slug>/` contains:

- `meta.toml`:
  - Required: `id`, `order`, `slug`, `title_en`, `title_ja`, `mode` (`wasm | native | compile-fail | gpu-msl | gpu-ptx`)
  - Recommended: `summary_en`, `summary_ja`
  - Optional: `kind` (`guide` default, or `hero`), `entry` (`main.kizu` default, or `.` for a package), `fail_file` (`fail.kizu` default), `run_tests` (`true|false`), `expected_stdout`, `expected_stdout_contains`, `expected_stderr_contains`, `gpu_arch`, `wasm_opt` (`speed|size|none`)
- `main.kizu` (formatted with `kizu fmt`, lint-clean, zero comments)
- Optional `fail.kizu` (formatted with `kizu fmt`, zero comments, rejected by `kizu check`)
- `en.md` and `ja.md` (only required when `kind = "guide"`):
  - `{{code:main.kizu}}` / `{{code:fail.kizu}}`
  - `{{run:main.kizu}}` (renders live Wasm runner + optional Compile Error tab when `fail.kizu` exists)
  - `{{fail:fail.kizu}}`

Top-level pages under `web/pages/` (`home`, `principles`, `install` in `.en.md` and `.ja.md`) may also use:

- `{{lesson-widget:<slug>}}`
- `{{hero-tabs:<slug1>,<slug2>,...}}`

## Parallel Wave File Boundaries

- Wave 0 (Foundation): `kugi.toml`, `kugi.lock`, `justfile`, `tools/**`, `web/templates/**`, `web/assets/**`, `lessons/01_hello/**`
- Wave 1A (Landing, Principles, Install, Hero demos): `web/pages/**`, `web/installers/**`, `lessons/00_hero_*/**`
- Wave 1B (Chapters 01-06): `lessons/01_*/**` through `lessons/06_*/**`
- Wave 1C (Chapters 07-12): `lessons/07_*/**` through `lessons/12_*/**`

## Verification

```sh
kugi exec -- just check
```
