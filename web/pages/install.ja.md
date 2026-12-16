# Kizu の導入

<p class="lead">LLVM・C コンパイラ依存なしの約 5 MB 単体ツールチェインアーカイブ</p>

<div class="prose">

Kizu のリリースアーカイブ 1 本に、セルフホストコンパイラ・標準ライブラリ・フォーマッタ (`kizu fmt`)・リンタ (`kizu lint`)・テストランナー (`kizu test`)・LSP (`kizu lsp`) がすべて含まれます。

## macOS / Linux (シェルインストーラ)

POSIX 準拠のインストーラで `v0.43.1` を取得し、SHA-256 を検証した上で `~/.local` 配下に `bin/kizu` と `lib/kizu` を配置します。

```sh
curl -fsSL https://kizu-lang.github.io/install.sh | sh
```

実行前に [/install.sh](/install.sh) の内容を直接確認できます。インストール先は `KIZU_INSTALL_DIR` (既定 `$HOME/.local`) で変更でき、`KIZU_VERSION` でバージョンを固定できます (`v0.43.1` 以外を指定する場合は `KIZU_SHA256` で検証用ハッシュを渡してください)。

`~/.local/bin` にまだパスが通っていない場合はシェルの設定へ追加します。

```sh
export PATH="$HOME/.local/bin:$PATH"
```

## Homebrew (macOS / Linux)

```sh
brew install kizu-lang/tap/kizu
```

## Windows (x64)

1. [GitHub Releases v0.43.1](https://github.com/kizu-lang/kizu/releases/tag/v0.43.1) から `kizu-v0.43.1-windows-amd64.zip` をダウンロードします。
2. PowerShell で SHA-256 ダイジェストを照合してから展開します。

```powershell
Get-FileHash .\kizu-v0.43.1-windows-amd64.zip -Algorithm SHA256
Expand-Archive .\kizu-v0.43.1-windows-amd64.zip -DestinationPath "$env:LOCALAPPDATA\Programs"
```

3. `$env:LOCALAPPDATA\Programs\kizu-v0.43.1-windows-amd64\bin` をユーザーの `PATH` に追加します (`lib\kizu` は `bin` と並列に保ってください)。
4. ネイティブ Windows 実行ファイルのリンクには [llvm-mingw](https://github.com/mstorsjo/llvm-mingw) の `bin` ディレクトリを `PATH` に追加します。

## リリースアーカイブと SHA-256 (`v0.43.1`)

| プラットフォーム | アーカイブ | サイズ | SHA-256 |
| --- | --- | --- | --- |
| macOS arm64 | [kizu-v0.43.1-darwin-arm64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-darwin-arm64.tar.gz) | 5.0 MB | `6ba4e37edb0532da06e58a09ff7a0a1c47bd30196cd94cc4e2cec406e5e89b72` |
| Linux amd64 | [kizu-v0.43.1-linux-amd64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-linux-amd64.tar.gz) | 5.4 MB | `40b173db7ef53697997c31fe7cd266e3577cfa3e2db62bdeda95c5c3e0218ca3` |
| Linux arm64 | [kizu-v0.43.1-linux-arm64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-linux-arm64.tar.gz) | 4.9 MB | `6a59f74e2633e8a1269363c8ea52c67cfcbe6ef6f62e1006232066ae18273d74` |
| Windows amd64 | [kizu-v0.43.1-windows-amd64.zip](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-windows-amd64.zip) | 5.5 MB | `9c6e057ba52d09bdb7d186d55c147d9567100083c2bbf783f8c16ac522acbabd` |

ネイティブ実行ファイルのリンクには OS 標準リンカ (macOS は Xcode Command Line Tools、Linux はシステムリンカ、Windows は `llvm-mingw`) を呼び出します。WebAssembly (`--target wasm32-browser` / `wasm32-wasi`) および GPU (`--target metal` / `spirv` / `ptx`) のビルドには外部リンカすら不要です。

## クイックスタート

導入を確認し、`kizu init` で新規プロジェクトを作って実行・テストします。

```sh
kizu version
kizu init hello
cd hello
kizu run .
kizu test .
kizu fmt --check .
kizu lint .
```

同じプロジェクトから最適化済みブラウザ向け WebAssembly モジュールを出力することもできます。

```sh
kizu build --target wasm32-browser --opt --emit esm -o dist .
```

導入できたら [Kizu ガイド](/ja/guide/) へ進み、Region・線形 `resource`・制約型・純 Kizu 耐量子暗号・GPU カーネルを体験してください。

</div>
