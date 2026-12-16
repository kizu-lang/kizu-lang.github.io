Kizu monomorphizes generic functions directly for each concrete type argument `<T>`. There are no trait hierarchies, interface vtables, or constraint annotations to wire up before writing generic code.

{{run:main.kizu}}

## Monomorphized generics without trait boilerplate

`clamp_value<T>` works for both `i64` and `f64` because the compiler generates a specialized machine-code copy for each concrete `<T>` and type-checks the body directly against that type. If an instantiation uses an unsupported operation, the compiler reports the exact type mismatch at the call site.

## Compile-time evaluation and reflection

- `comptime (...)` evaluates constant expressions during compilation with zero runtime work.
- `comptime if` selects a single branch per instantiation and discards untaken branches before code generation, enabling type-directed specialization with `std::meta::is_struct<T>()` or `T == type<i64>`.
- `comptime for std::meta::public_fields<T>() |f|` expands once per public struct field in declaration order without preprocessor macros.

## Compile-time verification

Calling `std::meta::unsupported<T>()` inside an invalid `comptime if` branch turns unsupported type instantiations into immediate compile errors. Switch to the **Compile Error** tab above to see `require_integer<bool>(true)` rejected during `kizu check`.

## Run locally

```sh
kizu run lessons/08_generics_comptime/main.kizu
kizu test lessons/08_generics_comptime/main.kizu
```
