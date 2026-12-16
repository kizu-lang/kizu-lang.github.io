Kizu models concurrency with OS threads and explicit synchronization—no `async`/`await` function coloring and no `Send`/`Sync` trait boilerplate. The compiler derives thread safety structurally and checks region lifetimes across every thread boundary.

{{run:main.kizu}}

## Zero-copy `Region` sharing with `std::thread::scope`

`thread::scope<SharedWork>` lends an immutable context allocated in `region r` to worker threads without copying or reference counting. Because `defer group.deinit(allocator)` joins every worker before the inner block exits, the compiler knows all workers finish before `region r` reclaims its memory.

## Structural `is_transferable` and `is_shareable`

Instead of manual marker traits, the compiler computes two structural properties on every type, queryable via `std::meta::is_transferable<T>()` and `std::meta::is_shareable<T>()`. Switch to the **Compile Error** tab above to see `kizu check` reject moving a `Region`-backed `Array<i64>` into a detached `thread::spawn` because the region could be freed while the thread is still running.

## Explicit `std::sync` primitives

- **`sync::AtomicI64`**: lock-free shared counters with explicit `sync::Ordering` on every atomic operation.
- **`sync::Mutex<T>` / `sync::RwLock<T>`**: locking returns a linear guard resource that must be consumed with `guard.unlock()` (typically via `defer`), preventing forgotten unlocks.
- **`sync::channel<T>`**: bounded queue split into explicit `tx` and `rx` handles with fixed capacity and explicit `deinit(allocator)`.

On `wasm32-browser`, `std::thread` is intentionally unavailable and rejected explicitly during `kizu build` rather than simulated silently.

## Run locally

```sh
kizu run lessons/09_concurrency/main.kizu
kizu test lessons/09_concurrency/main.kizu
```
