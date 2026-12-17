<section class="hero-split">
  <div class="hero-copy">
    <p class="hero-tag">Do not create wounds. Do not hide wounds</p>
    <h1>Explicit, memory-safe systems programming without LLVM or C</h1>
    <p class="lead">Self-hosted direct native x86-64/ARM64, WebAssembly, and GPU shaders from a single ~5 MB toolchain archive</p>
    <ul class="hero-facts">
      <li>Zero LLVM &middot; Zero C runtime &middot; Single binary (build, run, test, fmt, lint, lsp)</li>
      <li>Second-class borrows + Lexical regions + Linear resources + Constrained types</li>
      <li>Pure-Kizu PQC TLS 1.3 (X25519MLKEM768) &middot; HTTP/3 &middot; std::gpu (Metal / SPIR-V / PTX)</li>
    </ul>

    <div class="cta-row">
      <a class="btn-primary" href="/guide/">Start Interactive Guide</a>
      <a class="btn-secondary" href="/playground/">Playground</a>
      <a class="btn-secondary" href="/install/">Install v0.43.1</a>
    </div>

```sh
curl -fsSL https://kizu-lang.github.io/install.sh | sh
```
  </div>
  <div class="hero-demo">

{{hero-tabs:hero_regions,hero_constrained,hero_pqc}}

  </div>
</section>

## Learn Kizu in 12 Hands-On Chapters

Edit and run every chapter directly in your browser, including fixing real compiler errors.

{{guide-roadmap:all}}

## Why Kizu

<div class="card-grid">
  <div class="info-card">
    <h3>Direct self-hosted backend</h3>
    <p>Zero LLVM and zero C compiler dependency. One ~5 MB release archive ships build, run, test, fmt, lint, and lsp, and stage 2 reproduces itself byte for byte.</p>
  </div>
  <div class="info-card">
    <h3>Second-class borrows &amp; lexical regions</h3>
    <p>Read borrows by default, explicit call-site var and move markers, scoped region arenas, linear resources, and constrained types checked at compile time with zero lifetime annotations.</p>
  </div>
  <div class="info-card">
    <h3>No hidden control flow or allocations</h3>
    <p>No garbage collector, no implicit global allocator, no automatic Drop, and no async/await function coloring. Every allocation and cleanup appears in source.</p>
  </div>
  <div class="info-card">
    <h3>Pure-Kizu PQC stdlib &amp; GPU targets</h3>
    <p>Standard library implements SHA-3, ML-KEM, ML-DSA, SLH-DSA, RFC 10024 X25519MLKEM768 TLS 1.3, HTTP/1.1, HTTP/2, HTTP/3, and std::gpu targeting Metal, SPIR-V, and PTX.</p>
  </div>
</div>

## Deterministic Benchmarks

Kizu tracks runtime efficiency, code size, and build latency continuously with deterministic Callgrind instruction counts alongside Go, Zig, and C on [kizu-lang.github.io/bench](https://kizu-lang.github.io/bench/).

| Measurement | Verified result | Reference |
| --- | --- | --- |
| Live benchmark suite | Deterministic Callgrind Ir, `.text` size, and cold build tracking vs Go, Zig, and C | [Open Benchmarks &#8599;](https://kizu-lang.github.io/bench/) |
| Pure-Kizu `X25519MLKEM768` Wasm | `35.0 KiB` `.wasm` (`15.8 KiB` gzip), live keygen + encaps + decaps in browser | Hero tab above |
| `kgrep` whole-tool release build | `1.06 s` cold release build (`13,602` LOC, `1.07 MiB` stripped binary, `0` C) | [kizu-lang/kgrep](https://github.com/kizu-lang/kgrep) |
| `kcurl` standalone HTTP/3 + PQC | `1.21 MiB` stripped macOS arm64 binary (`0` OpenSSL, `0` libcurl, `0` zlib) | [kizu-lang/kcurl](https://github.com/kizu-lang/kcurl) |

## Public Ecosystem

<div class="card-grid">
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/kgrep" target="_blank" rel="noopener">kgrep &#8599;</a></h3>
    <p>Ripgrep-compatible searcher in safe Kizu (13,602 LOC, 0 unsafe, 0 C, 0 libpcre2). Passes 887/887 parity tests and beats ripgrep 16.0.0 on 15/17 workloads.</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/kcurl" target="_blank" rel="noopener">kcurl &#8599;</a></h3>
    <p>Pure-Kizu HTTP/1.1, HTTP/2, and HTTP/3 (QUIC) client defaulting to X25519MLKEM768 post-quantum TLS 1.3 with zero external C or crypto libraries.</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/bench" target="_blank" rel="noopener">kizu-lang/bench &#8599;</a></h3>
    <p>Deterministic Callgrind instruction-count, binary-size, and cold-build benchmark suite tracking Kizu continuously against Go, Zig, and C.</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/tree-sitter-kizu" target="_blank" rel="noopener">tree-sitter-kizu &amp; kizu lsp &#8599;</a></h3>
    <p>Official Tree-sitter syntax grammar paired with the built-in kizu lsp server for editor diagnostics, completion, and formatting.</p>
  </div>
</div>

## Homebrew &amp; Standalone Releases

Install `v0.43.1` with Homebrew, or download SHA-256 verified standalone archives for macOS (arm64), Linux (amd64/arm64), and Windows x64 from [GitHub Releases](https://github.com/kizu-lang/kizu/releases/tag/v0.43.1).

```sh
brew install kizu-lang/tap/kizu
```

See the [Install guide](/install/) for Windows x64 instructions, release SHA-256 checksums, and `kizu init` quickstart.

<div class="cta-row">
  <a class="btn-primary" href="/guide/">Start Interactive Guide</a>
  <a class="btn-secondary" href="/playground/">Open Playground</a>
  <a class="btn-secondary" href="/principles/">Read the 7 Design Principles</a>
</div>
