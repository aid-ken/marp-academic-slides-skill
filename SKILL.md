---
name: marp-academic-slides
description: Create academic research presentation slides using Marp with the academic-tml theme. Use this skill when users request research presentations, academic slides, conference presentations, or when they mention Marp, markdown slides, or academic-tml theme.
---

# Marp Academic Slides Skill (v2)

## Frontmatter

Every presentation starts with:

```yaml
---
marp: true
theme: academic-tml
paginate: true
math: katex
---
```

---

## ⚠️ Critical: Slide Title Rules

**`<!-- _header: ... -->` は使用しない。代わりに `#` (h1) でスライドタイトルを書く。**

The academic-tml CSS positions `h1` as a full-width blue header bar at the top of each content slide.

### Content slide pattern

```markdown
---

# スライドタイトル（h1 = ヘッダーバーに自動表示）

## セクション見出し（h2 = 本文見出し）

- ポイント1
- ポイント2

<div class="bubble">
キーメッセージ
</div>

---
```

### Rules
- **`#` (h1)**: Slide title → rendered as blue header bar at top of slide
- **`##` (h2)**: Section heading within slide body
- **`###` (h3)**: Sub-heading within slide body
- **Lead slides** (title/thank-you): use `<!-- _class: lead -->` — h1 is centered large text, NOT a header bar
- **Never use** `<!-- _header: ... -->` — this is the old pattern, no longer used

---

## Slide Structure

1. **Title slide** — `<!-- _class: lead -->`
2. Outline / Overview
3. Background / Motivation
4. Method / Approach
5. Results / Discussion
6. Conclusion / Future Work
7. References / Q&A — `<!-- _class: lead -->`

---

## Quick Example

```markdown
---
marp: true
theme: academic-tml
paginate: true
math: katex
---

<!-- _class: lead -->

# Deep Learning for Image Recognition
### Transfer Learning Approach

Taro Yamada
Nagaoka University of Technology
June 2025

---

# 研究背景

## なぜこの研究が必要か

- 従来手法の課題
  - 大量データが必要 💰
  - 計算コストが高い ⏱️

<div class="bubble">
少ないデータで高精度を実現したい
</div>

---

# 提案手法

## Transfer Learning アプローチ

![w:600 center](diagram.png)

<span class="marker">事前学習済みモデル</span>を活用：
- ✅ 学習時間を大幅短縮
- ✅ 少データで高精度

---

<!-- _class: lead -->

# Thank You

## Questions?

researcher@university.edu
```

---

## Design Elements

### Marker highlight
```html
<span class="marker">強調テキスト</span>
```

### Bubble box (key takeaway)
```html
<div class="bubble">
重要なメッセージ
</div>
```

### Two-column layout
```html
<div class="two-columns">
  <div class="column">
    左カラム内容
  </div>
  <div class="column">
    右カラム内容
  </div>
</div>
```

### Math (KaTeX)
- Inline: `$E = mc^2$`
- Block: `$$\mathcal{L}(\theta) = \frac{1}{n}\sum_{i=1}^{n} \ell(f_\theta(x_i), y_i)$$`

### Images
```markdown
![w:600 center](image.png)   # centered, width 600px
![w:400](image.png)          # left-aligned
![h:300](image.png)          # height-based sizing
```

### References (blockquote = pinned to slide bottom)
```markdown
> Smith et al. (2023) "Deep Learning Advances" Nature Machine Intelligence
```

### Scale-math (for slides with large equations)
```markdown
<!-- _class: scale-math -->

# 理論的基礎

...
```

### Dense (for content-heavy slides)
```markdown
<!-- _class: dense -->

# コンテンツが多いスライド

...
```
`dense` は h2/h3/h4/p を約14%縮小し行間を詰める。
⚠️ **marp2pptx には反映されない**（PPTX は theme.py 固定値）。
PPTX も使うデッキではリライト・2段組・分割など構造的修正を優先すること。

---

## Content Templates

See `assets/template-content-slide.md` for 12 ready-to-use patterns:
Text + bullets, Two-column comparison, Image + description, Math equations,
Results table, Process flow, Code block, Conclusion, References.

---

## Best Practices

- **One message per slide** — clear takeaway for audience
- **5–7 bullets max** per slide; use sub-bullets sparingly
- **Always specify image size** (`w:NNN` or `h:NNN`)
- **Keep code under 15 lines** in slides
- **Use emojis** for visual anchors: ✅ ⚠️ 🎯 📊 💡
- **Bubble** for conclusions and key findings (1 per slide max)
- **Marker** for 1–3 critical keywords per slide

### 密度バジェット（スライド収容量の目安）

スライドの可用高さは **約600px**（720px − padding 90px − h2 30px）。

| レイアウト | 目安容量 |
|---|---|
| テキストのみ（28px / 1.5行高） | 本文10〜12行 |
| 2段組（`.two-columns`） | 各カラム最大10行 |
| SVG/画像あり | 画像高さ + 本文4〜6行 |
| 箇条書き（28px） | 1段で7〜9項目まで |

作成時にこの目安を超えそうなら、最初から2段組・分割・dense クラスを選択すること。

---

## フィット検査（最終ステップ）

**スライドが完成したら必ずフィット検査を実行する。**

### 実行手順

このスキル自体に `tools/marp-fit/` としてフィット検査ツールを同梱している
（インストール方法は本リポジトリの README.md を参照）。

```bash
# セットアップ（初回のみ）
cd ~/.claude/skills/marp-academic-slides/tools/marp-fit && npm install

# 検査
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md
```

### 結果の読み方

- **✅ OK** — 収まっている
- **🟡 TIGHT** — 24px 未満の余白（near-miss 警告）
- **🔴 OVERFLOW** — 720px を超えている → 修正が必要

`out/screenshots/slide-NN.png` に赤い境界線付きスクリーンショットが出力される。
Read ツールで読み込めば Claude が視覚的に判断できる。

### OVERFLOW スライドの修正ラダー

**非破壊（優先）→ 破壊（最後の手段）** の順に試す。詳細は `references/fit-loop.md` を参照。

1. **改行・余白整理** — 不要な `<br>` / 空行除去
2. **冗長表現の圧縮** — 意味を保ったまま短く言い換え
3. **dense クラス** — `<!-- _class: dense -->` で14%縮小（PPTX非対応）
4. **2段組化** — 縦長カラムを `.two-columns` に変換
5. **画像・SVG の縮小** — `w:` を削減
6. **ページ分割** — 2枚に分割、タイトルに「（続き）」
7. **語句削減** — 最重要度の低いサブバレットを削除（破壊的・必ずログ記録）

### 収束確認

`node fit-check.mjs deck.md` の **exit code が 0**（全スライド OK）になれば完了。
exit code 1 が残る間は修正を続ける。
