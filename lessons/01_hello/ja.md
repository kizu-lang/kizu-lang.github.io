すべての Kizu プログラムは `fn main()` から始まります。`let` で束縛した値は既定で不変であり、書き換える場合だけ `var` を明示します。

{{run:main.kizu}}

## 既定で不変

上の **コンパイル拒否** タブに切り替えると、`let` 束縛へ再代入したときに `kizu check` が実際に出力する診断を確認できます。

## ローカル実行

```sh
kizu run lessons/01_hello/main.kizu
kizu test lessons/01_hello/main.kizu
```
