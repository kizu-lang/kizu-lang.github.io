Kizu ships its cryptography, TLS, and HTTP stack written in pure Kizu inside `std`. There is no OpenSSL, no libcurl, no zlib, and no C FFI glue to audit or dynamically link.

{{run:main.kizu}}

## Pure-Kizu `std::crypto` running live in WebAssembly

Click **Run in Browser (Wasm)** above to execute the exact same pure-Kizu `SHA3-256`, `ML-KEM-768` (FIPS 203), and `X25519MLKEM768` (RFC 10024) hybrid key exchange directly inside your browser using WebCrypto randomness (`crypto.getRandomValues`).

- **Explicit buffers and constant-time checks**: callers own fixed-size stack buffers (`[1216]u8`, `[1120]u8`, `[64]u8`) and compare secrets with `crypto::equal_constant_time`.
- **Deterministic zeroization**: `defer crypto::wipe(var dk)` erases private keys and shared secrets before returning, even along error paths.
- **Zero external C dependencies**: the same source compiles unchanged to native x86-64/ARM64 binaries and tiny standalone `.wasm` modules.

## Built-in `std::tls` and `std::http` (H1 / H2 / H3)

The same pure-Kizu primitives power the networking standard library:

- **`std::tls`**: TLS 1.3 with `X25519MLKEM768` post-quantum hybrid key exchange enabled by default (with automatic `X25519` fallback), X.509 certificate verification, and zero OpenSSL linkage.
- **`std::http`**: native HTTP/1.1, HTTP/2, HTTP/3 (QUIC), and WebSocket support with region-scoped request helpers (`http::get_in(io, var r, ...)`) and explicit-allocator long-lived connections.

## Run locally

```sh
kizu run lessons/10_pqc_crypto/main.kizu
kizu test lessons/10_pqc_crypto/main.kizu
```
