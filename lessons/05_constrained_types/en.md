Constrained scalar types (`type Name = Base where ...;`) encode domain invariants directly in the type system so invalid values are caught at the boundary rather than deep inside business logic.

{{run:main.kizu}}

## Range invariants, predicates, and niches

- **Compile-time checked literals**: `let fallback: Port = 443;` is verified at compile time; an out-of-range literal such as `0` is rejected before code runs.
- **Boundary validation via `try_from`**: `Port::try_from(raw)` returns `?Port`, pairing naturally with `orelse` to select a safe fallback.
- **Zero-niche `?T` layout**: Because `Port` excludes `0` (`1..=65535`), the compiler stores `null` in the unused zero niche — so `mem::size_of<?Port>()` is still `2` bytes, identical to `u16`.
- **Pure predicates**: `type Alignment = usize where 1..=4096 and is_power_of_two;` combines range bounds with a pure boolean predicate function.
- **Explicit `.get()`**: Arithmetic does not silently bypass a constrained type's invariant. Extract the raw scalar with `.get()`, compute, and revalidate with `try_from`.

## Rejecting unvalidated raw values

Passing a plain `u16` where a `Port` is expected fails type checking until validated through `Port::try_from`. Switch to the **Compile Error** tab above to inspect the exact diagnostic.

## Run locally

```sh
kizu run lessons/05_constrained_types/main.kizu
kizu test lessons/05_constrained_types/main.kizu
```
