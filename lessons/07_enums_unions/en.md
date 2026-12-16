Kizu separates payload-free tags (`enum`) from tagged data (`union`). Both are checked for completeness whenever you branch with `match`.

{{run:main.kizu}}

## Payload-free tags with `enum`

An `enum` defines a closed set of named scalar tags with no per-variant data. Values compare directly with `==` and `!=`, and methods such as `Priority.code()` map tags explicitly to wire or protocol integers instead of relying on implicit integer casts.

## Tagged payloads with `union`

When each variant carries different data, declare a `union`. A `union` can mix payload-bearing variants (`Queued(u16)`, `Dispatched(Priority)`) and tag-only variants (`Done`) in one type, and `match` unpacks each payload safely by name.

## Exhaustive `match` by default

Every `match` on an `enum` or `union` must cover every variant (or end with a wildcard `_` arm). Switch to the **Compile Error** tab above to see `kizu check` reject a `match` that forgets `Priority::High`. Adding a new variant later immediately flags every call site that needs to handle it.

## Run locally

```sh
kizu run lessons/07_enums_unions/main.kizu
kizu test lessons/07_enums_unions/main.kizu
```
