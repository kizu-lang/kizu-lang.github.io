Kizu の並行処理は OS スレッドと明示的な同期プリミティブで構成されます。`async`/`await` による関数の色分けも、`Send`/`Sync` マーカートレイトの記述もありません。コンパイラが型構造からスレッド安全性を自動導出し、スレッド境界を越える Region の寿命を静的に検査します。

{{run:main.kizu}}

## `std::thread::scope` によるゼロコピー Region 共有

`thread::scope<SharedWork>` は `region r` 上に確保した不変コンテキストをコピーや参照カウントなしでワーカースレッドへ共有借用します。`defer group.deinit(allocator)` が内側ブロックの末尾で全ワーカーを必ず合流させるため、`region r` が解放される前に全スレッドが完了することが構造上保証されます。

## 構造的な `is_transferable` と `is_shareable`

マーカートレイトを手動実装する代わりに、コンパイラがすべての型について転送可能性（`std::meta::is_transferable<T>()`）と共有可能性（`std::meta::is_shareable<T>()`）を構造から判定します。上の **コンパイル拒否** タブでは `Region` に紐づく `Array<i64>` を独立スレッド `thread::spawn` へ移動しようとしたコードが、`region escape` 診断によって静的に拒否される様子を確認できます。

## 明示的な `std::sync` プリミティブ

- **`sync::AtomicI64`**: すべての操作で `sync::Ordering` を明示するロックフリーな共有カウンタ。
- **`sync::Mutex<T>` / `sync::RwLock<T>`**: ロック取得が線形ガードリソースを返し、`defer guard.unlock()` で必ず消費するため、アンロック漏れをコンパイル時に防ぎます。
- **`sync::channel<T>`**: 上限容量を指定する有界チャネルで、`tx` と `rx` をそれぞれ明示的に `deinit(allocator)` して解放します。

`wasm32-browser` ターゲットでは `std::thread` が意図的に非対応であり、暗黙のフォールバックを行わず `kizu build` 時に明示エラーで拒否されます。

## ローカル実行

```sh
kizu run lessons/09_concurrency/main.kizu
kizu test lessons/09_concurrency/main.kizu
```
