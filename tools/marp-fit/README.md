# marp-fit — Marp スライド オーバーフロー検出ツール

本物の Marp 描画（Chrome）で各スライドの内容高さを px 単位で実測し、
720px を超えるスライドを検出・スクリーンショット化するツールです。

このツールは `marp-academic-slides` スキルに同梱されています。
単体でも `node fit-check.mjs` として動かせます（テーマ CSS は既定で
`../../theme/academic-tml.css` を参照します）。

---

## セットアップ（初回のみ）

```bash
cd ~/.claude/skills/marp-academic-slides/tools/marp-fit
npm install
```

### Chrome パスの設定

```bash
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

シェルの設定ファイル（`~/.zshrc` 等）に追記すると毎回不要になります。
Linux の場合は Chromium 等のパスを指定してください。

---

## 使い方

```bash
# 基本（あふれたスライドだけスクリーンショット、テーマは同梱の academic-tml.css を自動使用）
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md

# 全スライドをスクリーンショット
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md --all-screenshots

# 出力先を指定
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md --out /tmp/fit-out

# テーマを明示（別テーマを使う場合）
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md \
  --theme /path/to/other-theme.css

# 許容誤差の調整（既定8px）
node ~/.claude/skills/marp-academic-slides/tools/marp-fit/fit-check.mjs path/to/deck.md --margin 4
```

---

## 出力

```
out/
  report.json          # スライドごとの測定結果
  screenshots/
    slide-05.png       # OVERFLOW スライドの注釈付きスクリーンショット
    slide-12.png       # 赤線 = 720px のスライド境界
    ...
```

### `report.json` の構造

```json
{
  "deck": "/absolute/path/to/deck.md",
  "margin": 8,
  "tight_threshold": 24,
  "summary": { "total": 23, "overflow": 2, "tight": 1, "ok": 20 },
  "slides": [
    {
      "slide": 5,
      "title": "Deep Research のパイプライン",
      "status": "OVERFLOW",
      "overflow_px": 42,
      "content_px": 762,
      "remaining_px": -42,
      "overflow_child": "svg",
      "screenshot": "out/screenshots/slide-05.png"
    }
  ]
}
```

### ステータスの意味

| ステータス | 意味 |
|---|---|
| `OK` | 収まっている（720px - margin 以内） |
| `TIGHT` | ほぼ収まっているが 24px 未満の余白（near-miss 警告） |
| `OVERFLOW` | 720px を超えて飛び出している |

---

## スクリーンショットの読み方

- **赤い横線**＝スライドの境界（y=720px）
- 赤線より下にある内容が「あふれ」
- Claude はこのスクリーンショットを Read ツールで読み取り、視覚的に判断できます

---

## 終了コード

| コード | 意味 |
|---|---|
| `0` | 全スライド OK（OVERFLOW ゼロ） |
| `1` | OVERFLOW スライドが1枚以上存在 |
| `2` | 使い方エラー・ファイル未検出 |

CI / pre-build ゲートとして利用可能：

```bash
node fit-check.mjs deck.md || echo "Fix overflows before building PDF"
```

---

## 注意事項

- Google Fonts の読み込みにインターネット接続が必要です（オフライン時は計測が若干ずれる可能性）。
- `CHROME_PATH` が未設定の場合は macOS のデフォルトパスを使用します。
- `--allow-file-access-from-files` を Chrome に渡しているため、ローカル画像（`fig/*.svg` 等）も描画できます。
- marp-cli / marp2pptx など他のレンダラーは独自の幾何で出力するため、
  このツールの結果（Marp PDF/HTML 向け）と完全には一致しない場合があります。
