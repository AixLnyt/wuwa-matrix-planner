# 貢獻指南 / 贡献指南 / Contributing

歡迎任何形式的幫忙。 / 欢迎任何形式的帮忙。 / Issues and PRs are welcome.

## 回報問題 / 回报问题 / Reporting issues

**繁體中文**

資料或規則有問題時，開 Issue 並附上：

- 賽季 ID（nanoka 頁面上的 ID）
- 哪裡不對，以及你認為正確的是什麼
- 如果是疲勞值或隊伍檢查的問題，附上遊戲內選角畫面的截圖

**简体中文**

数据或规则有问题时，开 Issue 并附上：

- 赛季 ID（nanoka 页面上的 ID）
- 哪里不对，以及你认为正确的是什么
- 如果是疲劳值或队伍检查的问题，附上游戏内选角画面的截图

**English**

When reporting a data or rule problem, open an issue and include:

- The season ID (shown on the nanoka page)
- What's wrong, and what you expected instead
- For vigor or team-check issues, a screenshot of the in-game character select screen

## 提交 PR / 提交 PR / Pull requests

**繁體中文**

1. Fork 這個 repo，從 `main` 開一條新分支
2. 改完後在本機跑一次 `npm run tauri dev`，確認能正常開啟
3. PR 裡說明改了什麼、為什麼改；改到規則計算的話，請附上對應的測試或範例
4. 一個 PR 盡量只做一件事

**简体中文**

1. Fork 这个 repo，从 `main` 开一条新分支
2. 改完后在本机跑一次 `npm run tauri dev`，确认能正常打开
3. PR 里说明改了什么、为什么改；改到规则计算的话，请附上对应的测试或范例
4. 一个 PR 尽量只做一件事

**English**

1. Fork the repo and branch from `main`
2. Run `npm run tauri dev` locally to confirm it still starts
3. Describe what changed and why in the PR, and include a test or example when you touch the rules logic
4. Keep each PR to one thing

## Commit 訊息 / Commit 消息 / Commit messages

**繁體中文**

英文前綴加中文描述，常用前綴有 `feat`、`fix`、`docs`、`refactor`、`test`、`chore`。

**简体中文**

英文前缀加中文描述，常用前缀有 `feat`、`fix`、`docs`、`refactor`、`test`、`chore`。

**English**

Use an English prefix followed by a short description (Chinese or English is fine). Common prefixes are `feat`, `fix`, `docs`, `refactor`, `test`, and `chore`.

```
feat: 新增疲勞值計算
fix: 修正大輔助額度判斷
docs: 更新 README 預覽
```

## 翻譯 / 翻译 / Translations

**繁體中文**

角色與資料名稱以 ID 對應，介面文字之後會放在獨立的語言檔。想補其他語言，等 v0.3 的多語言完成後開 PR 即可。

**简体中文**

角色与数据名称以 ID 对应，接口文本之后会放在独立的语言档。想补其他语言，等 v0.3 的多语言完成后开 PR 即可。

**English**

Characters and data are matched by ID, and UI strings will live in separate language files. If you want to add a language, open a PR once the v0.3 multi-language work lands.

## 授權 / 授权 / License

**繁體中文**

提交的內容會以專案相同的 [AGPL-3.0](LICENSE) 授權。

**简体中文**

提交的内容会以项目相同的 [AGPL-3.0](LICENSE) 授权。

**English**

Contributions are licensed under the project's [AGPL-3.0](LICENSE).
