<section class="hero-split">
  <div class="hero-copy">
    <p class="hero-tag">Do not create wounds. Do not hide wounds.</p>
    <h1>Explicit, memory-safe systems programming without LLVM or C</h1>
    <p class="lead">Self-hosted compiler targeting native x86-64/ARM64, WebAssembly, and GPU shaders from a single binary</p>
    <ul class="hero-facts">
      <li>Direct native x86-64 / ARM64 + wasm32-browser + Metal / SPIR-V / PTX</li>
      <li>MVS borrows, lexical regions, linear resources, and constrained types</li>
      <li>Built-in formatter, linter, test runner, and LSP in one ~5 MB archive</li>
    </ul>
    <div class="cta-row">
      <a class="btn-primary" href="/guide/">Start the Guide</a>
      <a class="btn-secondary" href="/install/">Install Kizu</a>
      <a class="btn-secondary" href="https://kizu-lang.github.io/bench/" target="_blank" rel="noopener">Benchmarks &#8599;</a>
    </div>
  </div>
  <div class="hero-demo">

{{lesson-widget:hello}}

  </div>
</section>

## Why Kizu

<div class="card-grid">
  <div class="info-card">
    <h3>Direct self-hosted backend</h3>
    <p>No LLVM and no C toolchain required. Stage 2 reproduces itself byte-for-byte with build, run, test, fmt, lint, and lsp in one executable.</p>
  </div>
  <div class="info-card">
    <h3>Local ownership, no lifetime soup</h3>
    <p>Read borrows by default, explicit var mutation and move transfers at call sites, lexical regions, and linear resources checked at compile time.</p>
  </div>
  <div class="info-card">
    <h3>No hidden runtime costs</h3>
    <p>No garbage collector, no implicit allocations, no hidden drops, and no async/await function coloring.</p>
  </div>
  <div class="info-card">
    <h3>Compiler-verified documentation</h3>
    <p>Every snippet on this site lives in a real .kizu file that is formatted, linted, type-checked, and executed during the site build.</p>
  </div>
</div>
