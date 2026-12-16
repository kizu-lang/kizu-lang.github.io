Every Kizu program starts at `fn main()`. Bindings declared with `let` are immutable by default, while `var` explicitly opts into mutation.

{{run:main.kizu}}

## Immutable by default

Switch to the **Compile Error** tab above to see the exact diagnostic produced by `kizu check` when reassigning a `let` binding.

## Run locally

```sh
kizu run lessons/01_hello/main.kizu
kizu test lessons/01_hello/main.kizu
```
