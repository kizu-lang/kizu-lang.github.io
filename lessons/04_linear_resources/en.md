Kizu has no implicit destructors (`Drop`) running behind your back. Instead, handles that must be closed — files, sockets, locks, or leases — are declared as `resource struct` values that the compiler enforces must be consumed **exactly once** on every control-flow path.

{{run:main.kizu}}

## Explicit consumption and `defer`

- **Consuming methods (`move self`)**: `pub fn (move self: Lease) release()` takes ownership of `self`, discharging the linear obligation and making any later use (double-close) a compile error.
- **Deterministic `defer`**: Writing `defer lease.release();` schedules cleanup at the end of the enclosing lexical scope — including early returns — while keeping the cleanup call visible in source order.
- **Failure rollback with `errdefer`**: In `acquire()`, `errdefer lease.release();` runs only when the function returns an error (`LeaseError::Rejected`). On success, ownership moves out to the caller (`return move lease;`) and `errdefer` is disarmed.

## No silent leaks

Leaving a `resource struct` unconsumed at scope exit is rejected at compile time. Switch to the **Compile Error** tab above to see `kizu check` report an unconsumed `Lease`.

## Run locally

```sh
kizu run lessons/04_linear_resources/main.kizu
kizu test lessons/04_linear_resources/main.kizu
```
