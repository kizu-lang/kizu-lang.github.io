Kizu には背後で自動的に走る暗黙デストラクタ (`Drop`) がありません。代わりに、ファイル・ソケット・ロック・リースなど確実に解放すべきハンドルは `resource struct` として宣言し、あらゆる制御経路で **ちょうど 1 回だけ消費されること** をコンパイラが静的に強制します。

{{run:main.kizu}}

## 明示的な消費と `defer`

- **消費メソッド (`move self`)**: `pub fn (move self: Lease) release()` が `self` の所有権を受け取って線形義務を完了します。消費後の再利用（二重解放）はコンパイルエラーになります。
- **決定的な `defer`**: `defer lease.release();` と書くと、早期 `return` を含むスコープ末尾で必ず解放処理が実行されます。いつ何が解放されるかがコード上から一目で見えます。
- **`errdefer` による失敗時ロールバック**: `acquire()` 内の `errdefer lease.release();` はエラー (`LeaseError::Rejected`) を返す経路だけで実行されます。成功時は `return move lease;` で呼び出し元へ所有権が移り、`errdefer` は解除されます。

## 暗黙リークの禁止

`resource struct` を消費せずにスコープを抜けるコードはコンパイル時に拒否されます。上の **コンパイル拒否** タブで、未消費の `Lease` に対する `kizu check` の実診断を確認できます。

## ローカル実行

```sh
kizu run lessons/04_linear_resources/main.kizu
kizu test lessons/04_linear_resources/main.kizu
```
