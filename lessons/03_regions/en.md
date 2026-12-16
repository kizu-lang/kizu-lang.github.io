A `region` block binds a deterministic arena (`region r(backing) { ... }`). Every allocation made in `r` lives for the lexical block and is reclaimed in one bulk operation on exit — with no garbage collector and no per-object destructor cascade.

{{run:main.kizu}}

## Nested `scratch` and backing strategies

- **Child `region scratch(r)`**: Opening a child region inside a loop keeps temporary formatting buffers out of the parent region. Each iteration reclaims `scratch` immediately after copying only the values you want to keep into `r`.
- **Pluggable backing**: Pass `mem::page_backing()` for growable OS/Wasm pages, `mem::fixed_backing(var buf)` for zero-heap stack buffers, or `mem::bounded_region(...)` to enforce a hard byte budget.
- **Explicit data lifetime**: Copying `tmp.as_bytes()` into `r` via `string::from_bytes(var r, bytes)` makes the boundary between temporary work and retained results visible in the code.

## Integer-depth escape prevention

The compiler assigns each nested `region` an integer lexical depth (`r` at depth 1, `scratch` at depth 2). Attempting to store a value owned by a deeper region into an outer container (`out.push(var r, move tmp)`) is rejected statically. Switch to the **Compile Error** tab above to inspect the exact diagnostic.

## Run locally

```sh
kizu run lessons/03_regions/main.kizu
kizu test lessons/03_regions/main.kizu
```
