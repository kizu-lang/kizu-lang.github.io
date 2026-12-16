Kizu compiles directly to `wasm32-browser` without Emscripten, `wasm-bindgen`, or a JavaScript bundler. Passing `--emit esm` outputs a self-contained `app.wasm` binary alongside a minimal `app.mjs` ES module loader.

{{run:main.kizu}}

## Tiny self-contained `.wasm` + `.mjs`

Click **Run in Browser (Wasm)** above to instantiate and execute this chapter's compiled `app.wasm` directly in your browser. The exact same `main.kizu` runs natively with `kizu run`, passes `kizu test`, and compiles to a tiny standalone browser Wasm module. For browser-specific entry points and DOM callbacks, target adapter modules declare `export "browser" fn` and `extern "browser" fn` with explicit borrow boundaries.

- Run `kizu check --target wasm32-browser` to verify 32-bit `usize`/`isize` widths and types before building.
- Run `kizu build --target wasm32-browser --opt=size --emit esm -o out` to emit a kilobyte-scale `app.wasm` and `app.mjs` with zero runtime framework glue.
- Reachable calls to host-only APIs such as `std::thread` or `std::fs::File` are rejected explicitly at build time instead of failing unexpectedly in the browser.

## Build locally

```sh
kizu check --target wasm32-browser lessons/12_browser_wasm/main.kizu
kizu build --target wasm32-browser --opt=size --emit esm -o dist-wasm lessons/12_browser_wasm/main.kizu
```

## Next steps

- **Start a project**: run `kizu init my_app`, then use `kizu fmt`, `kizu lint`, `kizu test`, and `kizu lsp` from the single toolchain binary.
- **Read production Kizu code**: inspect [kgrep](https://github.com/kizu-lang/kgrep) (fast search written in safe Kizu) and [kcurl](https://github.com/kizu-lang/kcurl) (pure-Kizu HTTP/1.1, HTTP/2, HTTP/3 client with post-quantum TLS 1.3).
- **Inspect deterministic benchmarks**: browse [Kizu Benchmarks](https://kizu-lang.github.io/bench/) for Callgrind instruction counts, cold build times, and binary sizes.
