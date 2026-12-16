Kizu は **値の不在** (`?T`) と **回復可能な失敗** (`E!T`) を明確に分けます。隠れた例外も暗黙の番兵値も持たず、失敗し得る呼び出しはすべて `try`・`catch`・パターン捕捉のいずれかで明示的に処理します。

{{run:main.kizu}}

## エラー集合・Optional・ロールバックの構文

| 構文 | 役割 | 例 |
| --- | --- | --- |
| `?T` と `orelse` | 値の不在を表現し既定値へ取り出す | `slot orelse 0` |
| `error Set = A or B;` | 名前付きエラー集合を明示的に合成する | `error LoadError = InputError or mem::Error;` |
| `try expr` | エラーを呼び出し元へ伝播する | `var items = try load_samples(allocator, raw);` |
| `expr catch fallback` | 呼び出し箇所で局所的に回復する | `first_or_zero(allocator, -5) catch -1` |
| `errdefer stmt;` | エラーで抜ける経路だけ部分状態を破棄する | `errdefer items.deinit(allocator);` |

## `errdefer` による決定的なロールバック

`load_samples()` では、`raw < 0` の検証や `try items.push_alloc(...)` より先に `items` を確保します。直後に `errdefer items.deinit(allocator);` を登録しておくことで、途中でどのエラーを返しても確実に解放され、成功時のみ `return move items;` で所有権が呼び出し元へ移ります。

## 未処理エラーのコンパイル時拒否

`InputError!i64` は `try` や `catch` で処理しない限り `i64` として使用できません。上の **コンパイル拒否** タブで、未処理のエラー共用体が `kizu check` に拒否される実診断を確認できます。

## ローカル実行

```sh
kizu run lessons/06_errors_optionals/main.kizu
kizu test lessons/06_errors_optionals/main.kizu
```
