Kizu compiles pure Kizu compute kernels directly to Metal MSL, Vulkan SPIR-V, and NVIDIA PTX from the same compiler binary—with zero external CUDA, Vulkan, or Metal SDK toolchains required at build time.

{{run:main.kizu}}

## One kernel source, three GPU backends

An `export "gpu" fn` entry point uses the same slice views (`x: []f32`, `var y: []f32`), mutability rules, and explicit bounds checks (`mem::count<f32>(y)`) as CPU code:

- `@workgroup_size(64)` declares the workgroup dimensions statically.
- `gpu::thread_index()`, `gpu::local_index()`, and `gpu::group_index()` expose dispatch coordinates without backend-specific macros.
- `gpu::group_array<[64]f32>()` allocates workgroup-shared memory synchronized by `gpu::barrier()`.

The Metal MSL shown in the panel above is generated directly by `kizu build --target metal --opt` during this site's build.

## Portable ABI checking at compile time

Portable GPU kernels restrict entry-point parameters to integer and `f32` scalars and views so the exact same kernel compiles cleanly across Apple Silicon, Vulkan, and NVIDIA hardware. Switch to the **Compile Error** tab above to see `kizu check` reject an `f64` kernel parameter before shader codegen even starts.

## Emit Metal, SPIR-V, or PTX locally

```sh
kizu build --target metal --opt -o kernels.metal lessons/11_gpu_compute/main.kizu
kizu build --target spirv --opt -o kernels.spv lessons/11_gpu_compute/main.kizu
kizu build --target ptx --gpu-arch sm_90 --opt -o kernels.ptx lessons/11_gpu_compute/main.kizu
```

On host code, `std::gpu` loads the emitted shader bytes through `gpu::open`, `create_library`, `create_pipeline`, and `begin_commands`—with linear resource cleanup via `defer` and `errdefer`.
