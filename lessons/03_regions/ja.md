`region` ブロックは決定的なアリーナ (`region r(backing) { ... }`) を導入します。`r` の中で確保したメモリはブロック終了時に一括で回収されるため、GC もオブジェクト単位の暗黙デストラクタ連鎖も発生しません。

{{run:main.kizu}}

## ネストした `scratch` とバッキング戦略

- **子領域 `region scratch(r)`**: ループ内で子 Region を開くと、一時的な文字列組み立てバッファを親 Region に残さず毎反復で回収できます。残したい結果だけを `r` へ明示的にコピーします。
- **切り替え可能なバッキング**: 自動拡張する `mem::page_backing()`、ヒープを使わないスタック固定バッファ `mem::fixed_backing(var buf)`、バイト上限を課す `mem::bounded_region(...)` を用途に応じて選べます。
- **寿命境界の可視化**: `tmp.as_bytes()` を `string::from_bytes(var r, bytes)` で親領域へ移す記述により、一時データと保持データの境界がコード上にそのまま現れます。

## 整数深度による領域脱出の静的防止

コンパイラはネストした各 `region` に整数深度を割り当てます（外側 `r` が深度 1、内側 `scratch` が深度 2）。深い領域で確保した値を外側のコンテナへ格納 (`out.push(var r, move tmp)`) しようとすると、コンパイル時に領域脱出エラーとして拒否されます。上の **コンパイル拒否** タブで実診断を確認できます。

## ローカル実行

```sh
kizu run lessons/03_regions/main.kizu
kizu test lessons/03_regions/main.kizu
```
