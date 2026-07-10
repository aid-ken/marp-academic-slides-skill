# Marp フィットループ — 修正ラダーと収束手順

## 概要

`fit-check.mjs` がOVERFLOWを検出したスライドに対して、
**最小破壊**の修正を上から順に適用し、再計測を繰り返す手順。
全スライドが OK になったら完了（exit code 0）。

---

## 修正ラダー（非破壊 → 破壊）

### Lv.1 — 改行・余白整理

- 不要な `<br>` を削除
- 連続する空行（2行以上）を1行に
- リスト内の極短バレット（3文字以下）を上位バレットに統合
- 期待削減量：10〜30px

### Lv.2 — 冗長表現の圧縮（意味保存リライト）

- 「〜することができます」→「〜できます」
- 「〜という観点から」→「〜の面で」
- 日本語の長めの接続表現を短縮
- バレットの「〜について説明します」→ 体言止め
- 期待削減量：20〜60px

### Lv.3 — dense クラス（Marp PDF/HTML専用）

```markdown
<!-- _class: dense -->
```

h2/h3/h4/p フォントを約14%縮小、行間を 1.5→1.35 に詰める。
`section.dense` が `academic-tml.css` に定義されている。

**⚠️ PPTX非対応**：marp2pptx は theme.py 固定値でフォントを描くため反映されない。
PPTX も使うデッキでは Lv.4/5/2 を優先すること。

- 期待削減量：80〜120px

### Lv.4 — 2段組化

縦に長い単一カラムを `.two-columns` に変換して高さを半減させる。

```html
<div class="two-columns">
<div class="column">

前半の内容

</div>
<div class="column">

後半の内容

</div>
</div>
```

- 期待削減量：コンテンツ量に比例（最大50%削減）
- PPTX/PDFどちらにも有効な構造的修正

### Lv.5 — 画像・SVG の縮小

```markdown
![w:900 center](diagram.svg)  →  ![w:700 center](diagram.svg)
```

画像の `w:` または `h:` を小さくする。
SVG のインライン埋め込みなら `viewBox` を調整するか `width/height` 属性を変更。

- 期待削減量：画像アスペクト比に依存（10〜200px）

### Lv.6 — ページ分割（構造的・破壊寄り）

1枚を2枚に分割し、タイトルを複製して「（続き）」を付ける。

```markdown
# 長いスライドのタイトル

内容前半...

---

# 長いスライドのタイトル（続き）

内容後半...
```

- ページ番号が増える → 全体構成の見直しが必要になることがある
- 変更サマリに「分割」として記録する

### Lv.7 — 語句削減（内容的・破壊的）

**真の最終手段。必ずログに残す。**

- 最重要度の低いサブバレットを削除
- 削除した内容を変更サマリに明記する（例：「③の2番目のバレット「〜は省略」を削除」）
- 削除が「情報損失か圧縮か」の判断基準：
  - 他のバレットから推定可能 → 削除OK
  - 独自の情報を持つ → 削除NG（先にLv.1〜6を試すこと）

---

## 収束手順

```
while exit code != 0:
  1. fit-check.mjs を実行
  2. OVERFLOW スライドの screenshots を Read で確認
  3. overflow_px と overflow_child から原因を特定
  4. 最低レベルのラダーを適用
  5. 再実行
done
```

### overflow_child の読み方

| overflow_child | 原因と対処 |
|---|---|
| `div.two-columns` | 2段組の一方が長すぎる → 各カラムのバレット数を均等化 |
| `p` | 長い段落 or 大きな画像 → テキスト圧縮 or `w:` 縮小 |
| `svg` | インラインSVGが大きい → viewBox 調整 |
| `table` | 表が多行 → 行を削除 or 2段組に移動 |
| `div` | bubbleまたはカスタムdiv → 高さを確認して圧縮 |

---

## 変更サマリのフォーマット

修正完了後、以下の形式で変更を報告する：

```
スライド X「タイトル」: [ラダーLvN] 内容
  例: Lv.2 — 3行のバレットを2行に短縮（「について説明する」→体言止め）
  例: Lv.5 — w:1000 → w:800 に縮小（+78px → 55px free）
  例: Lv.7 — 「商品の特徴 → セールスレター」バレットを削除（重複情報のため）
```

---

## fit-check.mjs の注意点

- `section .two-columns { display: flex }` の CSS は `div.marpit>svg>foreignObject>section` に
  スコープされているため、**standalone 測定ページでは `makeSlideHtml()` 内の override が必要**。
  `fit-check.mjs` の `makeSlideHtml()` 関数内で明示的に `section .column { flex: 1 }` を追加している。
- Twemoji emoji（✅ ⚡）は `<img class="emoji">` に変換される。1em sizing の override も必要。
- `networkidle2` タイムアウトは Google Fonts 読み込みに必要（オフライン時は計測がずれる可能性）。
