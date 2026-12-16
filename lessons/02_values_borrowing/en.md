Kizu uses **Mutable Value Semantics (MVS)** with **second-class references**. Function parameters borrow read-only by default (`x: T`), mutate exclusively with `var x: T`, or take ownership with `move x: T` — and callers must mirror `var` and `move` at every call site.

{{run:main.kizu}}

## Parameter passing modes

| Signature | Call site | Meaning |
| --- | --- | --- |
| `x: T` | `f(x)` | Default read-only borrow (no `let` modifier on parameters) |
| `var x: T` | `f(var x)` | Exclusive mutable borrow for the duration of the call |
| `move x: T` | `f(move x)` | Transfers ownership; the caller can no longer use `x` |

## Why there are no lifetime annotations

- **Second-class borrows**: References exist for a call or a lexical `with expr |view| { ... }` scope rather than being stored in structs or returned to outlive their owner.
- **Disjoint field borrows**: `add_from(var counters.left, counters.right)` compiles because the two fields occupy disjoint storage, while overlapping paths on the same value are rejected.
- **Zero aliasing bugs**: Passing the same binding both mutably and read-only (`add_from(var value, value)`) is caught statically by the borrow checker.

Switch to the **Compile Error** tab above to see `kizu check` reject an aliased mutable borrow.

## Run locally

```sh
kizu run lessons/02_values_borrowing/main.kizu
kizu test lessons/02_values_borrowing/main.kizu
```
