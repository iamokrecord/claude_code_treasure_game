---
description: 檢查前置條件（GitHub CLI、登入、Repo），並把這個專案部署到 GitHub Pages
argument-hint: [commit 訊息（可省略）]
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git remote:*), Bash(git branch:*), Bash(git rev-parse:*), Bash(git ls-remote:*), Bash(npm run build), Bash(gh --version), Bash(gh auth status), Bash(gh api user:*), Bash(gh repo view:*), Bash(gh run list:*), Bash(gh run view:*), Bash(gh run watch:*), Bash(curl:*)
---

你要把目前這個專案（Vite + React 的 claude_code_treasure_game）部署到 GitHub Pages，讓使用者最後可以在
`https://<GitHub 帳號>.github.io/<repo 名稱>/` 玩到遊戲，並在 `https://github.com/<GitHub 帳號>/<repo 名稱>` 看到程式碼。

## 共通規則

- 全程用**繁體中文**、白話地跟使用者說明。要使用者在 GitHub 網頁或終端機操作時，說明畫面上的英文按鈕是什麼意思。
- 依序執行下面的步驟。每一步開始時用一行告訴使用者「目前在第幾步、在做什麼」。
- 任何一步失敗：停下來，說明原因與解決方法；使用者處理好之後，從失敗的那一步繼續，不要從頭來。
- 需要使用者**互動輸入**的指令（例如 `gh auth login`），你無法替使用者執行，因為你的終端機不能互動。請使用者自己在**另一個終端機視窗**執行，完成後回來告訴你，你再重新檢查。
- 不要使用 `git push --force`，不要刪除使用者的檔案，也不要 commit 疑似機密的檔案。
- 平台差異：先判斷作業系統（Windows / macOS / Linux），給對應的安裝指令。

## 步驟 1：檢查 Git 與 GitHub CLI（gh）

1. 執行 `git --version`。沒有 git 的話，引導安裝：
   - Windows：`winget install --id Git.Git -e`
   - macOS：`xcode-select --install` 或 `brew install git`
   安裝後請使用者**重新開啟 VS Code / 終端機**，再回來告訴你。
2. 執行 `gh --version`。沒有 gh（GitHub 官方命令列工具）的話，引導安裝：
   - Windows：`winget install --id GitHub.cli -e`
   - macOS：`brew install gh`
   - Linux：參考 https://github.com/cli/cli#installation
   安裝後同樣要**重新開啟 VS Code / 終端機**（才會找得到 gh 指令），再回來告訴你。

## 步驟 2：檢查 GitHub 登入

1. 執行 `gh auth status`。
2. **如果尚未登入**，引導使用者在另一個終端機執行：
   ```
   gh auth login --hostname github.com --git-protocol https --web
   ```
   並用中文逐步說明畫面：
   - 終端機會顯示一組 8 碼的代碼（one-time code），先把它記下來。
   - 按 Enter 後會打開瀏覽器，登入 GitHub。
   - 在網頁上貼上那組代碼，按「Continue（繼續）」，再按「Authorize github（授權）」。
   - 終端機出現「Logged in as <帳號>」就代表成功。
   - 如果被問「Authenticate Git with your GitHub credentials?（要讓 Git 使用 GitHub 登入資訊嗎）」，選 **Yes**。
   使用者說完成後，再執行一次 `gh auth status` 確認。
3. 登入成功後執行 `gh auth setup-git`，讓 `git push` 直接沿用 gh 的登入，之後推送時不會再跳出帳號密碼視窗。
4. 用 `gh api user --jq .login` 取得 GitHub 帳號名稱，之後稱為 `<OWNER>`。

## 步驟 3：確認專案可以 build，並設定 GitHub Pages 需要的檔案

1. 確認目前目錄有 `package.json`。沒有的話，請使用者先切換到專案根目錄。
2. 如果沒有 `node_modules/`，先執行 `npm install`。
3. 檢查 `vite.config.*`：
   - 找出 build 輸出資料夾（`build.outDir`，沒設定則為 `dist`），之後稱為 `<OUT_DIR>`。
   - 如果沒有設定 `base`，加上 `base: './'`，並說明原因：GitHub Pages 的網址是 `/<repo 名稱>/` 子路徑，不改的話網頁會一片空白。
4. 執行 `npm run build`，失敗就停下來回報錯誤。
5. 確認 `<OUT_DIR>/index.html` 中的 js / css 路徑是 `./assets/...`（相對路徑）。
6. 如果沒有 `.github/workflows/deploy-pages.yml`，建立以下內容（把 `<OUT_DIR>` 換成實際資料夾；如果專案沒有 `package-lock.json`，把 `npm ci` 改成 `npm install`，並移除 `cache: npm` 那一行）：
   ```yaml
   name: Deploy to GitHub Pages

   on:
     push:
       branches: [main]
     workflow_dispatch:

   permissions:
     contents: read
     pages: write
     id-token: write

   concurrency:
     group: pages
     cancel-in-progress: true

   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 20
             cache: npm
         - run: npm ci
         - run: npm run build
         - uses: actions/upload-pages-artifact@v3
           with:
             path: <OUT_DIR>

     deploy:
       needs: build
       runs-on: ubuntu-latest
       environment:
         name: github-pages
         url: ${{ steps.deployment.outputs.page_url }}
       steps:
         - id: deployment
           uses: actions/deploy-pages@v4
   ```

## 步驟 4：準備本機 Git Repository

1. 用 `git rev-parse --is-inside-work-tree` 檢查是否已經是 git repository；不是的話執行 `git init -b main`。
2. 如果目前分支不是 `main`，執行 `git branch -M main`。
3. 確認 `.gitignore` 存在，且至少排除：`node_modules/`、`build/`、`dist/`、`.env`、`.env.*`、`.claude/settings.local.json`。沒有就建立或補上。
4. 檢查即將 commit 的檔案中是否有疑似機密的檔案（`.env`、`credentials.json`、`*.pem`、`*.key` 等）。有的話先列出來問使用者，不要 commit。
5. 如果 `git config user.email` 是空的：建議使用者使用 GitHub 的隱私 email（`<ID>+<OWNER>@users.noreply.github.com`，可以用 `gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"'` 取得），**問過使用者同意後**，用 `git config user.name` / `git config user.email`（只設定在這個專案）設定。

## 步驟 5：Commit

1. 執行 `git status` 與 `git diff --stat`，讓使用者知道有哪些變更。
2. `git add -A` 後 commit。commit 訊息：有提供參數就用「$ARGUMENTS」，沒有就依照變更內容寫一行簡短的英文訊息。
3. 沒有任何變更時略過這一步。

## 步驟 6：確認或建立 GitHub Repo

執行 `git remote -v`：

- **已經有 `origin`**：從網址取出 `<OWNER>/<REPO>`，用 `gh repo view <OWNER>/<REPO>` 確認 repo 存在且你有權限。不存在的話，告訴使用者並改用下面「沒有 origin」的流程。
- **沒有 `origin`**：
  1. 問使用者 repo 名稱，預設為 `claude_code_treasure_game`。
  2. 用 `gh repo view <OWNER>/<REPO>` 檢查是否已存在：
     - **不存在**：說明「免費帳號的 GitHub Pages 只支援公開（public）repo」，確認使用者同意後執行：
       ```
       gh repo create <REPO> --public --source=. --remote=origin
       ```
     - **已存在**：問使用者要沿用這個 repo，還是改用新的名稱。沿用的話執行 `git remote add origin https://github.com/<OWNER>/<REPO>.git`。

## 步驟 7：Push（需要使用者確認）

1. 列出這次要 push 的 commit（遠端已有 `main` 時用 `git log origin/main..HEAD --oneline`，否則列出全部）以及目標 repo 網址。
2. **等使用者確認後**才執行 `git push -u origin main`。
3. push 被拒絕時（例如遠端有本機沒有的 commit）：停下來說明狀況，讓使用者決定怎麼處理，不要 force push。
4. 如果出現需要登入、沒有權限的錯誤：回到步驟 2 重新檢查登入，並執行 `gh auth setup-git`。

## 步驟 8：開啟 GitHub Pages（用 GitHub Actions 發布）

1. 執行 `gh api repos/<OWNER>/<REPO>/pages` 檢查是否已開啟：
   - **回傳 404（尚未開啟）**：執行 `gh api -X POST repos/<OWNER>/<REPO>/pages -f build_type=workflow`。
   - **已開啟但 `build_type` 不是 `workflow`**：執行 `gh api -X PUT repos/<OWNER>/<REPO>/pages -f build_type=workflow`。
2. 如果開啟失敗（例如 repo 是 private，或指令被拒絕）：引導使用者手動設定，並用中文說明畫面：
   - 打開 `https://github.com/<OWNER>/<REPO>/settings/pages`
   - 在「Build and deployment（建置與部署）」底下的「Source（來源）」選 **GitHub Actions**（不要選 Deploy from a branch），不用按儲存。
   - 如果 repo 是 private：到 `https://github.com/<OWNER>/<REPO>/settings`，拉到最下面「Danger Zone」的「Change repository visibility」改成 Public。

## 步驟 9：執行部署並等待完成

1. 用 `gh run list --workflow=deploy-pages.yml --limit 1` 找到最新的一次部署。
   - 如果這次 push 觸發的部署是在步驟 8 開啟 Pages **之前**就跑完並失敗，或是這次沒有新的 push：執行 `gh workflow run deploy-pages.yml --ref main` 重新部署。
2. 用 `gh run watch <run id> --exit-status` 等待完成。
3. 失敗時，用 `gh run view <run id> --log-failed` 讀取錯誤原因，用中文說明並修正，修正後從適當的步驟繼續。

## 步驟 10：驗證並回報

1. 用 `curl -sS -o /dev/null -w "%{http_code}" https://<OWNER>.github.io/<REPO>/` 確認網頁回傳 200。剛部署完可能要等 1 分鐘，最多每 15 秒重試一次、重試 8 次。
2. 確認網頁裡的 js / css 檔案也回傳 200。
3. 用繁體中文回報：
   - 🎮 上線網址：`https://<OWNER>.github.io/<REPO>/`
   - 📦 程式碼網址：`https://github.com/<OWNER>/<REPO>.git`
   - 這次 push 了哪些 commit
   - 有沒有略過、或需要使用者之後處理的事項
   - 提醒使用者打開網址實際玩一次，確認畫面和音效都正常
