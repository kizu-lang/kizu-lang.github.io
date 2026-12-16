<section class="hero-split">
  <div class="hero-copy">
    <p class="hero-tag">傷を作らない。傷を隠さない。</p>
    <h1>隠れた制御と確保を持たない、メモリ安全なシステムプログラミング言語</h1>
    <p class="lead">LLVM や C を使わず単一バイナリからネイティブ・WebAssembly・GPU へ直接コンパイル</p>
    <ul class="hero-facts">
      <li>直接ネイティブ x86-64 / ARM64 + wasm32-browser + Metal / SPIR-V / PTX</li>
      <li>MVS 借用・レキシカル Region・線形 resource・制約型</li>
      <li>フォーマッタ・リンタ・テスト・LSP を 1 本のアーカイブに内蔵</li>
    </ul>
    <div class="cta-row">
      <a class="btn-primary" href="/ja/guide/">ガイドを読む</a>
      <a class="btn-secondary" href="/ja/install/">Kizu を導入</a>
      <a class="btn-secondary" href="https://kizu-lang.github.io/bench/" target="_blank" rel="noopener">ベンチマーク &#8599;</a>
    </div>
  </div>
  <div class="hero-demo">

{{lesson-widget:hello}}

  </div>
</section>

## Kizu の設計境界

<div class="card-grid">
  <div class="info-card">
    <h3>LLVM 不要のセルフホスト実装</h3>
    <p>LLVM も C コンパイラも不要です。build・run・test・fmt・lint・lsp を 1 つの実行ファイルに内蔵します。</p>
  </div>
  <div class="info-card">
    <h3>局所所有権とレキシカル Region</h3>
    <p>既定の読み取り借用、呼び出し側の var・move 明示、Region 脱出と線形 resource の静的検査で安全性を保ちます。</p>
  </div>
  <div class="info-card">
    <h3>隠れた実行時コストを排除</h3>
    <p>GC、暗黙アロケーション、自動 Drop、async/await による関数の色分けを持ちません。</p>
  </div>
  <div class="info-card">
    <h3>全サンプルをビルド時に実検証</h3>
    <p>サイト上のコードはすべて実ファイルの .kizu から生成し、ビルド時に実コンパイラで検査・実行します。</p>
  </div>
</div>
