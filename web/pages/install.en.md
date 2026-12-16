# Install Kizu

<p class="lead">Standalone ~5 MB toolchain archive with zero LLVM or C compiler dependencies</p>

<div class="prose">

A single Kizu release archive ships the self-hosted compiler, standard library, formatter (`kizu fmt`), linter (`kizu lint`), test runner (`kizu test`), and language server (`kizu lsp`).

## macOS and Linux (Shell Installer)

Run the POSIX shell installer to download `v0.43.1`, verify its SHA-256 checksum, and install `bin/kizu` and `lib/kizu` into `~/.local`:

```sh
curl -fsSL https://kizu-lang.github.io/install.sh | sh
```

You can inspect the script directly at [/install.sh](/install.sh) before running it. Override the install prefix with `KIZU_INSTALL_DIR` (defaults to `$HOME/.local`), or pin a release with `KIZU_VERSION` (provide `KIZU_SHA256` when pinning a version other than `v0.43.1`).

If `~/.local/bin` is not yet on your `PATH`, add it in your shell profile:

```sh
export PATH="$HOME/.local/bin:$PATH"
```

## Homebrew (macOS / Linux)

```sh
brew install kizu-lang/tap/kizu
```

## Windows (x64)

1. Download `kizu-v0.43.1-windows-amd64.zip` from [GitHub Releases v0.43.1](https://github.com/kizu-lang/kizu/releases/tag/v0.43.1).
2. Verify the SHA-256 digest in PowerShell and unpack the archive:

```powershell
Get-FileHash .\kizu-v0.43.1-windows-amd64.zip -Algorithm SHA256
Expand-Archive .\kizu-v0.43.1-windows-amd64.zip -DestinationPath "$env:LOCALAPPDATA\Programs"
```

3. Add `$env:LOCALAPPDATA\Programs\kizu-v0.43.1-windows-amd64\bin` to your user `PATH` (keep `lib\kizu` next to `bin`).
4. For native Windows executables, add [llvm-mingw](https://github.com/mstorsjo/llvm-mingw)'s `bin` directory to `PATH` so Kizu can invoke the platform linker.

## Release Archives & SHA-256 Checksums (`v0.43.1`)

| Platform | Archive | Size | SHA-256 |
| --- | --- | --- | --- |
| macOS arm64 | [kizu-v0.43.1-darwin-arm64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-darwin-arm64.tar.gz) | 5.0 MB | `6ba4e37edb0532da06e58a09ff7a0a1c47bd30196cd94cc4e2cec406e5e89b72` |
| Linux amd64 | [kizu-v0.43.1-linux-amd64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-linux-amd64.tar.gz) | 5.4 MB | `40b173db7ef53697997c31fe7cd266e3577cfa3e2db62bdeda95c5c3e0218ca3` |
| Linux arm64 | [kizu-v0.43.1-linux-arm64.tar.gz](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-linux-arm64.tar.gz) | 4.9 MB | `6a59f74e2633e8a1269363c8ea52c67cfcbe6ef6f62e1006232066ae18273d74` |
| Windows amd64 | [kizu-v0.43.1-windows-amd64.zip](https://github.com/kizu-lang/kizu/releases/download/v0.43.1/kizu-v0.43.1-windows-amd64.zip) | 5.5 MB | `9c6e057ba52d09bdb7d186d55c147d9567100083c2bbf783f8c16ac522acbabd` |

Native linking uses the platform linker (`ld` from Xcode Command Line Tools on macOS, the system linker on Linux, or `llvm-mingw` on Windows). WebAssembly (`--target wasm32-browser` / `wasm32-wasi`) and GPU (`--target metal` / `spirv` / `ptx`) builds require no external linker at all.

## Quickstart

Verify the installation, scaffold a project with `kizu init`, and run it natively and as WebAssembly:

```sh
kizu version
kizu init hello
cd hello
kizu run .
kizu test .
kizu fmt --check .
kizu lint .
```

Build an optimized browser WebAssembly module from the same project:

```sh
kizu build --target wasm32-browser --opt --emit esm -o dist .
```

Continue to [The Kizu Guide](/guide/) to explore regions, linear resources, constrained types, pure-Kizu PQC cryptography, and GPU kernels.

</div>
