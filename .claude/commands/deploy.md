---
description: 把 claude_code_treasure_game 部署到 GitHub（commit 並 push 到 GitHub repository）
argument-hint: [commit 訊息（可省略）]
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git remote:*), Bash(git branch:*), Bash(git add:*), Bash(git commit:*), Bash(npm run build), Bash(gh auth status), Bash(gh repo view:*)
---

把這個專案（claude_code_treasure_game）部署到 GitHub。請依序執行以下步驟，任何一步失敗就停下來，用繁體中文說明原因和解決方法。

## 1. 確認可以 build

執行 `npm run build`。失敗的話停止，並回報錯誤訊息。

## 2. 準備 git repository

- 如果專案還不是 git repository，執行 `git init -b main`。
- 確認根目錄有 `.gitignore`，且至少排除：`node_modules/`、`build/`、`.claude/settings.local.json`、`.env*`。沒有就建立或補上。
- 檢查即將加入的檔案中是否有疑似機密的檔案（例如 `.env`、`credentials.json`、金鑰檔）。有的話先列出來問我，不要 commit。

## 3. 確認 GitHub 遠端

先執行 `git remote -v`：

- **已經有 `origin`**：直接用它，跳到步驟 4。
- **沒有 `origin`**：
  - 如果有安裝 `gh` 且 `gh auth status` 顯示已登入：先問我 repository 要設成 public 還是 private，再用 `gh repo create claude_code_treasure_game --source=. --remote=origin --<public|private>` 建立。
  - 如果沒有 `gh` 或未登入：請我到 https://github.com/new 建立一個**空的** repository（不要勾選 README / .gitignore / license），把網址貼給你，再執行 `git remote add origin <網址>`。

## 4. Commit

- 執行 `git status` 和 `git diff --stat`，確認要 commit 的內容。
- `git add -A` 後 commit。
  - commit 訊息：如果有提供參數就用「$ARGUMENTS」；沒有的話根據變更內容寫一行簡短的英文訊息。
- 如果沒有任何變更可以 commit，就略過這步，直接檢查是否有尚未 push 的 commit。

## 5. Push（需要我確認）

- 列出這次會 push 的 commit（`git log origin/main..HEAD --oneline`；遠端還沒有分支時列出全部 commit）以及目標 repository 網址。
- **等我確認後**才執行 `git push -u origin main`。
- 不要使用 `--force`。如果 push 被拒絕（例如遠端有本地沒有的 commit），停下來說明狀況，讓我決定怎麼處理。

## 6. 回報結果

用繁體中文簡短回報：
- repository 網址
- 這次 push 了哪些 commit
- 是否有略過或需要我後續處理的事項
