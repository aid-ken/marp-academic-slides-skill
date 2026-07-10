# marp-academic-slides-skill

Marp + `academic-tml` テーマで学術発表スライドを作成するための
[Claude Code](https://claude.com/claude-code) スキル一式。テーマ CSS と
オーバーフロー検出ツール（`marp-fit`）を同梱しており、このリポジトリ単体で
セットアップから完結する。

## 構成

```
.
├── SKILL.md              # スキル本体（Claude Code が読む指示書）
├── assets/                # スライドテンプレート（タイトル/基本/コンテンツ12パターン）
├── references/            # ベストプラクティス・配色・フィット修正ラダー
├── theme/
│   └── academic-tml.css   # Marp テーマ CSS
└── tools/
    └── marp-fit/          # オーバーフロー検出ツール（Puppeteer + marp-core）
```

`theme/academic-tml.css` は公開テーマリポジトリ
[moiku/marp-theme-academic](https://github.com/moiku/marp-theme-academic) から
派生した版で、`dense` クラス（フィットが厳しいスライド用の圧縮スタイル）を追加している。

---

## セットアップ

### 1. リポジトリを取得し、Claude Code のスキルとして登録

```bash
git clone https://github.com/aid-ken/marp-academic-slides-skill.git ~/Projects/marp-academic-slides-skill
ln -s ~/Projects/marp-academic-slides-skill ~/.claude/skills/marp-academic-slides
```

シンボリックリンク経由で `~/.claude/skills/marp-academic-slides/...` というパスが
常に解決できるようにする（`SKILL.md` 内の各種コマンドはこのパスを前提に書かれている）。
クローン先のディレクトリ自体は任意の場所でよい。

### 2. フィット検査ツール（marp-fit）の依存関係をインストール

```bash
cd ~/.claude/skills/marp-academic-slides/tools/marp-fit
npm install
```

### 3. Chrome パスを設定（フィット検査に使用）

```bash
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

`~/.zshrc` 等に追記しておくと毎回設定不要になる。Linux では Chromium 等のパスを指定する。

### 4.（任意）marp-cli でスライドを PDF/HTML/PPTX に変換する場合

```bash
npm install -g @marp-team/marp-cli
marp --theme ~/.claude/skills/marp-academic-slides/theme/academic-tml.css path/to/deck.md --pdf
```

### 5.（任意）VS Code の Marp for VS Code 拡張でプレビューする場合

`settings.json` にテーマを登録する：

```json
"markdown.marp.themes": [
    "~/.claude/skills/marp-academic-slides/theme/academic-tml.css"
]
```

---

## 使い方

Claude Code から「学術発表スライドを作って」「Marpでスライドを」のように依頼すると、
`SKILL.md` の指示に従って `academic-tml` テーマのフロントマター・スライド構成・
デザイン要素（marker / bubble / two-columns 等）を使ったスライドを生成する。

スライド完成後は同梱の `marp-fit` によるフィット検査（オーバーフロー検出）を実行し、
`references/fit-loop.md` の修正ラダーに従って収束させるところまでが一連のフローに含まれる。

テンプレートや配色・レイアウトの目安は `assets/` と `references/` を直接参照してもよい。

---

## ライセンス

テーマ CSS は [moiku/marp-theme-academic](https://github.com/moiku/marp-theme-academic) を参照。
