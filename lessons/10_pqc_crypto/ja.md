Kizu の暗号・TLS・HTTP スタックはすべて純 Kizu で標準ライブラリ `std` に同梱されています。OpenSSL、libcurl、zlib、C FFI ラッパを一切持たず、サプライチェーンの監査境界を最小化します。

{{run:main.kizu}}

## ブラウザ Wasm 上でライブ実行する純 Kizu `std::crypto`

上の **ブラウザで実行 (Wasm)** を押すと、純 Kizu で実装された `SHA3-256`、`ML-KEM-768`（FIPS 203）、および `X25519MLKEM768`（RFC 10024）ハイブリッド鍵交換が、ブラウザの WebCrypto 乱数（`crypto.getRandomValues`）を使ってそのまま動作します。

- **明示的なバッファと定数時間比較**: 呼び出し側が固定長スタックバッファ（`[1216]u8`、`[1120]u8`、`[64]u8`）を所有し、共有鍵を `crypto::equal_constant_time` で比較します。
- **確実なゼロ消去**: `defer crypto::wipe(var dk)` により、エラー経路を含めて秘密鍵と共有鍵がスコープ終了時に確実に消去されます。
- **外部 C 依存ゼロ**: 同一ソースがネイティブ x86-64 / ARM64 と軽量 `.wasm` モジュールの双方へそのままコンパイルされます。

## 標準同梱の `std::tls` と `std::http`（H1 / H2 / H3）

この純 Kizu 暗号基盤の上にネットワーク標準ライブラリが構築されています。

- **`std::tls`**: 既定で耐量子ハイブリッド鍵交換 `X25519MLKEM768`（`X25519` フォールバック付き）を行う TLS 1.3 と X.509 検証を、OpenSSL なしで提供します。
- **`std::http`**: HTTP/1.1・HTTP/2・HTTP/3（QUIC）・WebSocket に対応し、短命リクエスト向けの `http::get_in(io, var r, ...)` と長寿命接続向けの明示 `Allocator` API を備えています。

## ローカル実行

```sh
kizu run lessons/10_pqc_crypto/main.kizu
kizu test lessons/10_pqc_crypto/main.kizu
```
