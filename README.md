# kizu-lang.github.io

Official documentation and interactive guide for the Kizu programming language.

## Toolchain

Tools are pinned in `kugi.toml` and `kugi.lock` (`kizu v0.43.1`, `just`).

```sh
kugi sync
kugi exec -- just check
kugi exec -- just build
kugi exec -- just serve
```

## Architecture

- `tools/sitegen/`: pure-Kizu static site generator, syntax highlighter, and anti-rot sample verifier.
- `lessons/<NN>_<slug>/`: single source of truth for every Kizu code example (`meta.toml`, `main.kizu`, optional `fail.kizu`, `en.md`, `ja.md`).
- `web/templates/`, `web/pages/`, `web/assets/`: shared HTML layout, top-level EN/JA pages, light-mode design tokens, and ES module Wasm runner.
- `dist/`: generated static output (gitignored). Never creates `/bench/` so `https://kizu-lang.github.io/bench/` remains unobstructed.
