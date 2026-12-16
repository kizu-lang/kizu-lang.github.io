Kizu separates **absence** (`?T`) from **recoverable failure** (`E!T`). Neither uses hidden exceptions or silent sentinel values — every fallible call must be handled explicitly with `try`, `catch`, or pattern capture.

{{run:main.kizu}}

## Composing errors, optionals, and rollback

| Construct | Role | Example |
| --- | --- | --- |
| `?T` and `orelse` | Represent and unwrap optional absence | `slot orelse 0` |
| `error Set = A or B;` | Compose named error sets explicitly | `error LoadError = InputError or mem::Error;` |
| `try expr` | Propagate errors to the caller | `var items = try load_samples(allocator, raw);` |
| `expr catch fallback` | Recover locally with a fallback value | `first_or_zero(allocator, -5) catch -1` |
| `errdefer stmt;` | Roll back partial state only on error exit | `errdefer items.deinit(allocator);` |

## Deterministic rollback with `errdefer`

In `load_samples()`, `items` is allocated before validating `raw < 0` and before calling `try items.push_alloc(...)`. Because `errdefer items.deinit(allocator);` is registered right after creation, any error return frees `items` cleanly, while the success path transfers ownership with `return move items;`.

## Unhandled errors are rejected at compile time

An `InputError!i64` cannot be used where an `i64` is expected without unwrapping or propagating the error. Switch to the **Compile Error** tab above to see `kizu check` reject an unhandled error union.

## Run locally

```sh
kizu run lessons/06_errors_optionals/main.kizu
kizu test lessons/06_errors_optionals/main.kizu
```
