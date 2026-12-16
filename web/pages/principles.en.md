# Design Principles

<p class="lead">Do not create wounds. Do not hide wounds</p>

<div class="prose">

> Do not create wounds. Do not hide wounds.

These seven engineering principles govern Kizu's language design, standard library, and compiler architecture. Concrete specifications always live in executable truth: the self-hosted compiler, standard library, runnable examples, behavior tests, formal TLA+ models, and `kizu lint`.

## 1. No hidden control flow and no hidden allocations

Every runtime cost and transfer of control must be visible in source. Kizu omits automatic `Drop`, hidden exceptions, and `async`/`await` function coloring because each moves execution or cleanup behind the reader's back. Explicit `defer` and `errdefer` statements stay inside this rule because the cleanup call appears directly in the source block.

Memory allocation always passes through an explicit `Allocator` or lexical `region`. Kizu has no garbage collector and no implicit global allocator.

## 2. Make danger an explicit, greppable word

Avoiding unsafe behavior is the baseline. When a low-level boundary cannot be closed purely in the type system, Kizu never hides it behind silent defaults or misleading constants. Instead, it requires an explicit word such as `unsafe` or an explicit mode or function name, so any reviewer can enumerate every dangerous boundary in a codebase with a single grep.

## 3. Close checks in structure and at compile time

Before relying on runtime detection, explanatory comments, or prose conventions, Kizu asks whether a guarantee can be closed mechanically by types, ownership, state machines (`std::machine`), formal TLA+ verification (checked by TLC), conformance tests, or `kizu lint`.

Kizu enforces memory safety statically without a garbage collector or lifetime-parameter annotations:

- **Second-class borrows**: read-only borrowing (`x: T`) is the default, while mutable borrowing (`var x: T`) and ownership transfer (`move x: T`) are written at both the parameter and the call site.
- **Lexical regions**: arena lifetimes are scoped to blocks (`region r(...) { ... }`), and values allocated inside a child region are statically prevented from escaping into an outer scope.
- **Linear resources**: OS handles and cleanup-required values declared as `resource struct` must be consumed explicitly on every control-flow path.
- **Constrained types**: range and predicate invariants (`type Port = u16 where 1..=65535;`) are checked on literals at compile time and enable zero-overhead niche optimization (`?Port` stays 2 bytes).

## 4. Follow meaning: no redundant distinctions, no blurred conflation

When two constructs mean the same thing, Kizu expresses them with one existing rule instead of multiplying syntax. Conversely, when causes, recovery paths, or contracts differ, Kizu keeps them separate rather than collapsing them into one vague type or error. Optionals (`?T`) and typed error unions (`E!T`) stay distinct, and repetitive call-site boilerplate is folded into definitions without hiding control flow or cost.

## 5. Decide by reversibility asymmetry: ship closed when unsure

Moving from closed to open is additive; moving from open to closed is breaking. Visibility defaults to private, extension points remain closed until proven necessary, and implicit conversions are withheld until real usage demands them.

## 6. One implementation, one execution path

Kizu maintains a single compiler implementation and a single semantic pipeline. There is no interpreter, no hidden fallback, and no compatibility branch without a removal condition.

`kizu run`, `kizu test`, and `kizu build` lower through the same typed SSA IR and emit native x86-64/ARM64 machine code, WebAssembly (`wasm32-wasi`, `wasm32-browser`), and GPU shaders (`metal`, `spirv`, `ptx`) directly — with zero LLVM and zero C compiler dependency. When a target lacks a capability (such as OS threads on `wasm32-browser`), Kizu rejects it with an explicit compile-time error rather than faking support.

## 7. Never specialize by source shape; treat speed and self-hosting as discipline

The compiler never introduces special-case payload types or function-name hacks for particular source shapes. Any feature that degrades compile speed or cache locality is suspect by design. Build latency is treated as a first-class language feature, and Kizu maintains a strict self-hosting discipline: the stage 2 compiler bootstraps from the pinned previous release and reproduces itself byte for byte.

That same discipline extends to the standard library. Networking, TLS 1.3 (`X25519MLKEM768` post-quantum hybrid key exchange), cryptography (`std::crypto`), compression, JSON, and HTTP/1.1–HTTP/3 are written in pure Kizu, eliminating external C supply-chain dependencies.

## Design Boundaries at a Glance

| Question | Kizu's answer |
| --- | --- |
| Garbage collector? | No — lexical `region` arenas, explicit `Allocator`, and linear `resource` types |
| Lifetime annotations? | No — local MVS borrows (`x`, `var x`, `move x`), lexical freeze, and `with` projections |
| Automatic `Drop`? | No — explicit `defer` / `errdefer` and linear consumption visible in source |
| `async` / `await` coloring? | No — explicit blocking/evented I/O and structured `std::thread::scope` |
| LLVM or C compiler required? | No — self-hosted direct native, Wasm, and GPU code generation |
| External C crypto / TLS libraries? | No — pure-Kizu `std::crypto`, `std::tls` (RFC 10024 PQC), and `std::http` |

Read the upstream source document in [docs/principles.md](https://github.com/kizu-lang/kizu/blob/main/docs/principles.md), or see these principles in action in [The Kizu Guide](/guide/).

</div>
