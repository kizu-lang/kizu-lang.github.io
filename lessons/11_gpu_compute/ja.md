Kizu は純 Kizu で書かれたコンピュートカーネルを、単一のコンパイラバイナリから Metal MSL・Vulkan SPIR-V・NVIDIA PTX へ直接出力します。ビルド時に外部の CUDA・Vulkan・Metal SDK をリンクする必要はありません。

{{run:main.kizu}}

## 1 つのカーネルソースから 3 つの GPU バックエンドへ

`export "gpu" fn` は CPU コードと同じスライスビュー（`x: []f32`、`var y: []f32`）、可変借用規則、および明示的な境界検査（`mem::count<f32>(y)`）をそのまま使います。

- `@workgroup_size(64)` でワークグループ寸法を静的に宣言します。
- `gpu::thread_index()`・`gpu::local_index()`・`gpu::group_index()` がバックエンド固有マクロなしでディスパッチ座標を返します。
- `gpu::group_array<[64]f32>()` がワークグループ共有メモリを確保し、`gpu::barrier()` で同期します。

上のパネルに表示されている Metal MSL は、このサイトのビルド時に `kizu build --target metal --opt` が実際に生成した出力です。

## コンパイル時のポータブル ABI 検査

Apple Silicon・Vulkan・NVIDIA のすべてで同一カーネルを成立させるため、`export "gpu" fn` の引数型は整数・`f32` スカラーおよびそのビューに制約されます。上の **コンパイル拒否** タブで、`f64` 引数がシェーダ生成前の `kizu check` 段階で拒否される診断を確認できます。

## Metal・SPIR-V・PTX をローカルで生成

```sh
kizu build --target metal --opt -o kernels.metal lessons/11_gpu_compute/main.kizu
kizu build --target spirv --opt -o kernels.spv lessons/11_gpu_compute/main.kizu
kizu build --target ptx --gpu-arch sm_90 --opt -o kernels.ptx lessons/11_gpu_compute/main.kizu
```

ホスト側のディスパッチでは `std::gpu` の `gpu::open`・`create_library`・`create_pipeline`・`begin_commands` を使い、`defer` と `errdefer` で GPU リソースを線形管理します。
