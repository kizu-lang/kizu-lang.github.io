Every Kizu program starts at `fn main()`. Bindings declared with `let` are immutable by default, while `var` explicitly opts into mutation. I/O passes an explicit `Io` capability (`io::blocking()`) instead of relying on hidden global state.

{{run:main.kizu}}

## Bindings, formatting, and explicit I/O

- **`let` vs `var`**: Use `let` for bindings that never change; declare `var` only where reassignment or in-place updates are required.
- **Buffered output with `std::io`**: `io::stdout_writer()` writes slices (`write`, `write_line`) and formatted integers (`write_i64`) through a stack buffer, then flushes with `out.flush(stream)`.
- **Built-in unit tests**: Top-level `test "..."` blocks live right next to your code and run via `kizu test` without an external test harness.

## Compile-time immutability check

Switch to the **Compile Error** tab above to see the exact `kizu check` diagnostic when code tries to reassign a `let` binding.

## Run locally

```sh
kizu run lessons/01_hello/main.kizu
kizu test lessons/01_hello/main.kizu
```
