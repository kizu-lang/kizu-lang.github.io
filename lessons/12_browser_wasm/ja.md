Kizu は Emscripten・`wasm-bindgen`・JS バンドラを使わずに `wasm32-browser` へ直接コンパイルします。`--emit esm` を指定すると、自己完結した `app.wasm` と最小限の ES モジュールローダ `app.mjs` だけが出力されます。

{{run:main.kizu}}

## 数 KB の自己完結した `.wasm` + `.mjs`

上の **ブラウザで実行 (Wasm)** を押すと、この章のコードからビルドされた `app.wasm` がブラウザ上でそのまま起動・実行されます。同一の `main.kizu` がネイティブの `kizu run`・`kizu test` と軽量なブラウザ Wasm の双方でそのまま動きます。ブラウザ固有のエントリポイントや DOM コールバックが必要な場合は、ターゲットアダプタモジュールで `export "browser" fn` と `extern "browser" fn` を明示的な借用境界のもとで宣言します。

- `kizu check --target wasm32-browser` で、32-bit の `usize` / `isize` 幅と型整合性をビルド前に検証できます。
- `kizu build --target wasm32-browser --opt=size --emit esm -o out` で、ランタイムグルーのない軽量 `app.wasm` と `app.mjs` を生成します。
- `std::thread` や `std::fs::File` のようなホスト専用 API に到達するコードは、ブラウザ実行時に落とすのではなくビルド時に明示エラーで拒否されます。

## ローカルビルド

```sh
kizu check --target wasm32-browser lessons/12_browser_wasm/main.kizu
kizu build --target wasm32-browser --opt=size --emit esm -o dist-wasm lessons/12_browser_wasm/main.kizu
```

## 次のステップ

- **プロジェクトを始める**: `kizu init my_app` でひな形を作り、単一バイナリ内蔵の `kizu fmt`・`kizu lint`・`kizu test`・`kizu lsp` を試せます。
- **実戦の Kizu コードを読む**: 安全な Kizu だけで書かれた高速検索器 [kgrep](https://github.com/kizu-lang/kgrep) や、耐量子 TLS 1.3 対応の純 Kizu HTTP/1.1・H2・H3 クライアント [kcurl](https://github.com/kizu-lang/kcurl) を参照できます。
- **決定論的ベンチマークを確認する**: [Kizu Benchmarks](https://kizu-lang.github.io/bench/) で Callgrind 命令数・コールドビルド速度・バイナリサイズを公開しています。
