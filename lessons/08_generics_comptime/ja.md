Kizu はジェネリック関数を具体的な型引数 `<T>` ごとに直接単相化します。トレイト階層やインターフェースの仮想関数テーブル、境界宣言の定型句を用意せずにゼロコストの汎用コードを書けます。

{{run:main.kizu}}

## トレイト定型句なしの単相化ジェネリクス

`clamp_value<T>` は `i64` と `f64` の両方で動作します。コンパイラは具体型 `<T>` ごとに専用コードを実体化し、その型に対して本体を直接型検査するため、未対応の演算を使ったインスタンス化は呼び出し箇所で静的に検出されます。

## コンパイル時評価とリフレクション

- `comptime (...)` は定数式をコンパイル時に評価し、実行時コストを完全に除きます。
- `comptime if` は具体型ごとに 1 つの分岐だけを残して残りを破棄するため、`std::meta::is_struct<T>()` や `T == type<i64>` による型別の特殊化が簡潔に書けます。
- `comptime for std::meta::public_fields<T>() |f|` はプリプロセッサマクロを使わず、構造体の公開フィールドを宣言順に展開して通常の Kizu コードとして型検査します。

## コンパイル時の型検証

不正な `comptime if` 分岐に `std::meta::unsupported<T>()` を置くと、未対応の型での呼び出しをコンパイルエラーとして即座に拒否できます。上の **コンパイル拒否** タブで `require_integer<bool>(true)` が `kizu check` に弾かれる様子を確認できます。

## ローカル実行

```sh
kizu run lessons/08_generics_comptime/main.kizu
kizu test lessons/08_generics_comptime/main.kizu
```
