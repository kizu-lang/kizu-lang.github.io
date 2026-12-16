すべての Kizu プログラムは `fn main()` から始まります。`let` で宣言した束縛は既定で不変であり、書き換えが必要な場所だけ `var` を明示します。入出力は隠れたグローバル状態に頼らず、`io::blocking()` のような `Io` ケーパビリティを明示的に渡します。

{{run:main.kizu}}

## 束縛・整形出力・明示的な I/O

- **`let` と `var`**: 値を変更しない束縛には `let` を使い、再代入やインプレース更新が必要な変数にだけ `var` を付けます。
- **`std::io` によるバッファ出力**: `io::stdout_writer()` はスタック上のバッファ経由でスライス (`write` / `write_line`) や整数 (`write_i64`) を整形し、`out.flush(stream)` で書き出します。
- **内蔵ユニットテスト**: ファイル末尾の `test "..."` ブロックは外部フレームワークなしで `kizu test` から直接実行できます。

## コンパイル時の不変性検査

上の **コンパイル拒否** タブに切り替えると、`let` 束縛へ再代入したときに `kizu check` が実際に出力する診断を確認できます。

## ローカル実行

```sh
kizu run lessons/01_hello/main.kizu
kizu test lessons/01_hello/main.kizu
```
