<section class="hero-split">
  <div class="hero-copy">
    <p class="hero-tag">傷を作らない。傷を隠さない</p>
    <h1>隠れた制御も暗黙確保もない、メモリ安全なシステム言語</h1>
    <p class="lead">LLVM や C を使わず、約 5 MB の単一アーカイブからネイティブ x86-64/ARM64・WebAssembly・GPU シェーダへ直接コンパイル</p>
    <ul class="hero-facts">
      <li>LLVM 不要 &middot; C ランタイム不要 &middot; 単一バイナリ (build / run / test / fmt / lint / lsp)</li>
      <li>第二級参照の借用 + レキシカル Region + 線形 resource + 制約型</li>
      <li>純 Kizu 耐量子 TLS 1.3 (X25519MLKEM768) &middot; HTTP/3 &middot; std::gpu (Metal / SPIR-V / PTX)</li>
    </ul>

    <div class="cta-row">
      <a class="btn-primary" href="/ja/guide/">インタラクティブ・ガイドを始める</a>
      <a class="btn-secondary" href="/ja/playground/">プレイグラウンド</a>
      <a class="btn-secondary" href="/ja/install/">導入 (v0.43.1)</a>
    </div>

```sh
curl -fsSL https://kizu-lang.github.io/install.sh | sh
```
  </div>
  <div class="hero-demo">

{{hero-tabs:hero_regions,hero_constrained,hero_pqc}}

  </div>
</section>

## 12 章で学ぶインタラクティブ・ガイド

各章のサンプルコードとコンパイルエラー修正課題をブラウザ上で編集・実行しながら学べます。

{{guide-roadmap:all}}

## Kizu の設計境界

<div class="card-grid">
  <div class="info-card">
    <h3>LLVM・C 不要のセルフホスト実装</h3>
    <p>LLVM も C コンパイラも使いません。約 5 MB のアーカイブ 1 本に build・run・test・fmt・lint・lsp を内蔵し、stage2 が自分自身をバイト単位で再現します。</p>
  </div>
  <div class="info-card">
    <h3>第二級参照とレキシカル Region</h3>
    <p>既定の読み取り借用、呼び出し側の var・move 明示、スコープ付き Region、線形 resource、制約型により、ライフタイム注釈なしでメモリ安全を静的に検証します。</p>
  </div>
  <div class="info-card">
    <h3>隠れた制御と暗黙確保を排除</h3>
    <p>GC、暗黙のグローバルアロケータ、自動 Drop、async/await による関数の色分けを持ちません。すべての確保と解放がソース上に明示されます。</p>
  </div>
  <div class="info-card">
    <h3>純 Kizu 耐量子標準ライブラリと GPU</h3>
    <p>SHA-3・ML-KEM・ML-DSA・SLH-DSA・RFC 10024 X25519MLKEM768 TLS 1.3・HTTP/1.1/2/3 に加え、Metal・SPIR-V・PTX を出力する std::gpu を純 Kizu で提供します。</p>
  </div>
</div>

## 決定論ベンチマーク

実行効率・コードサイズ・ビルド時間は [kizu-lang.github.io/bench](https://kizu-lang.github.io/bench/) にて Callgrind 命令数 (Ir) ベースで Go・Zig・C と継続比較しています。

| 計測項目 | 実測結果 | 参照先 |
| --- | --- | --- |
| ライブベンチマーク | Go・Zig・C との決定論 Callgrind Ir・`.text` サイズ・ビルド速度の比較 | [ベンチマークを開く &#8599;](https://kizu-lang.github.io/bench/) |
| 純 Kizu `X25519MLKEM768` Wasm | `35.0 KiB` `.wasm` (`15.8 KiB` gzip)、ブラウザ上で鍵生成・カプセル化・復号をライブ実行 | 上のデモタブ |
| `kgrep` フルリリースビルド | コールドビルド `1.06 s` (`13,602` LOC・`1.07 MiB` stripped・C 依存ゼロ) | [kizu-lang/kgrep](https://github.com/kizu-lang/kgrep) |
| `kcurl` HTTP/3 + 耐量子 TLS | macOS arm64 `1.21 MiB` stripped (OpenSSL・libcurl・zlib 依存ゼロ) | [kizu-lang/kcurl](https://github.com/kizu-lang/kcurl) |

## 公開エコシステム

<div class="card-grid">
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/kgrep" target="_blank" rel="noopener">kgrep &#8599;</a></h3>
    <p>安全な Kizu のみで書かれた ripgrep 互換検索器 (13,602 LOC・0 unsafe・0 C・0 libpcre2)。887/887 出力パリティ通過、15/17 ワークロードで ripgrep 16.0.0 を上回ります。</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/kcurl" target="_blank" rel="noopener">kcurl &#8599;</a></h3>
    <p>純 Kizu 製の HTTP/1.1・HTTP/2・HTTP/3 (QUIC) クライアント。外部 C ライブラリなしで既定の耐量子 TLS 1.3 (X25519MLKEM768) 通信を行います。</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/bench" target="_blank" rel="noopener">kizu-lang/bench &#8599;</a></h3>
    <p>Callgrind 命令数・バイナリサイズ・コールドビルド時間を Go・Zig・C と継続比較する決定論ベンチマークスイートです。</p>
  </div>
  <div class="info-card">
    <h3><a href="https://github.com/kizu-lang/tree-sitter-kizu" target="_blank" rel="noopener">tree-sitter-kizu &amp; kizu lsp &#8599;</a></h3>
    <p>公式 Tree-sitter 構文定義と単一バイナリ内蔵の kizu lsp により、エディタでの診断・補完・フォーマットを提供します。</p>
  </div>
</div>

## Homebrew・単体リリース

Homebrew での導入に加え、macOS (arm64)・Linux (amd64/arm64)・Windows x64 向けの SHA-256 検証付き単体アーカイブを [GitHub Releases](https://github.com/kizu-lang/kizu/releases/tag/v0.43.1) から直接取得できます。

```sh
brew install kizu-lang/tap/kizu
```

Windows x64 の手順、リリース SHA-256 チェックサム、`kizu init` クイックスタートは [導入ガイド](/ja/install/) を参照してください。

<div class="cta-row">
  <a class="btn-primary" href="/ja/guide/">インタラクティブ・ガイドを始める</a>
  <a class="btn-secondary" href="/ja/playground/">プレイグラウンドを開く</a>
  <a class="btn-secondary" href="/ja/principles/">7 つの設計原理を読む</a>
</div>
