<p align="center">
  <img src="docs/assets/logo.png" width="220" alt="WuWa Matrix Planner">
</p>

<h1 align="center">WuWa Matrix Planner</h1>

<p align="center">
  《鳴潮》終焉矩陣編隊工具：勾選角色、拖拉排隊、自動算疲勞值，對照當期增幅與怪物抗性。資料存本機，只讀不影響遊戲。
</p>

<p align="center">
  Team layout planner for Wuthering Waves' Endstate Matrix: roster, vigor, Enhancements and boss resistances (Web / Windows / Android).
</p>

<p align="center">
  <img alt="platform" src="https://img.shields.io/badge/platform-Web%20%7C%20Windows%20%7C%20Android-0078D6">
  <img alt="data" src="https://img.shields.io/badge/data-nanoka.cc-8A63D2">
  <img alt="built with" src="https://img.shields.io/badge/built%20with-Tauri%20%7C%20Flutter-24C8DB">
  <img alt="version" src="https://img.shields.io/badge/version-unreleased-C8865A">
  <img alt="license" src="https://img.shields.io/badge/license-AGPL--3.0-4C9A2A">
  <img alt="status" src="https://img.shields.io/badge/status-WIP-D96D2B">
</p>

<p align="center">
  <b>繁體中文</b> | <a href="README.zh-CN.md">简体中文</a> | <a href="README.en.md">English</a>
</p>

<p align="center">
  <sub>非官方工具・資料取自第三方網站・規則細節待核對・風險自負</sub>
</p>

## 目錄

- [為什麼做這個](#為什麼做這個)
- [預覽](#預覽)
- [平台與版本](#平台與版本)
- [使用說明](#使用說明)
- [終焉矩陣規則簡述](#終焉矩陣規則簡述)
- [功能與進度](#功能與進度)
- [子母視窗](#子母視窗)
- [更新提示](#更新提示)
- [設計細節](#設計細節)
- [與其他專案的差異](#與其他專案的差異)
- [常見問題](#常見問題)
- [開發](#開發)
- [貢獻](#貢獻)
- [更新紀錄](#更新紀錄)
- [資料來源與致謝](#資料來源與致謝)
- [免責聲明與授權](#免責聲明與授權)

## 為什麼做這個

終焉矩陣考的是整個帳號的角色量。要同時排好幾隊，每個角色有疲勞值限制，每隊還要選增幅、避開怪物抗性，全靠腦袋記很容易排到一半才發現角色不夠用。

這個工具讓你進遊戲前，先在畫面上把整份排法擺出來試。

## 預覽

還在開發中，目前沒有畫面。做出來之後，截圖會放在 `docs/assets/screenshots/`，並更新在這裡。

<!--
做出畫面後，把下面的註解打開，並換成實際檔名：

<p align="center">
  <img src="docs/assets/screenshots/team-planner.png" width="720" alt="編隊畫面">
</p>
-->

## 平台與版本

| 平台 | 技術 | 子母視窗 | 更新提示 | 狀態 |
|---|---|---|---|---|
| 網頁版 | 網頁（PWA） | 桌面版 Chrome、Edge 等 | 偵測到新版時提示重新整理 | 規劃中 |
| Windows 安裝版 | Tauri | 有（置頂小窗） | 內建更新器 | 規劃中 |
| Android App | Flutter | 有（需手動授權） | 檢查新版本並提示下載 | 規劃中 |
| iOS App | Flutter | 沒有（系統限制） | 導向 App Store | 視情況 |

網頁版和 Windows 安裝版共用同一套前端，在 Tauri 專案裡開發，同一份程式也能打包成網頁。Flutter 版是另一套程式，規則會對照同一份規格與測試資料，見[設計細節](#設計細節)。

## 使用說明

**下載**：網頁版、Windows 安裝版、Android App 都還沒有發佈，Releases 出現後會更新這裡。

**預計的操作流程**（畫面完成後會改成實際步驟）：

1. 第一次開啟時，勾選手上有的角色（預設全勾，只取消沒有的）
2. 選擇賽季與玩法（穩態協議或奇點擴張）
3. 把角色拖進隊伍，每隊選一個增幅
4. 查看每個角色剩餘的疲勞值，以及怪物抗性有沒有剋到主 C
5. 排法會自動存在本機，也可以匯出成 JSON
6. 需要邊打邊看時，開子母視窗，把排法浮在遊戲上面

## 終焉矩陣規則簡述

以遊戲內當期公告為準，這裡只列各來源比較一致的部分。

- 兩種玩法：穩態協議最多 3 隊，奇點擴張不限隊數，多隊接力衝分
- 每隊 3 人，開戰前每隊要選一個增幅迴路
- 共鳴者每次出戰消耗 1 點疲勞值，歸零就不能再出戰，到下一個挑戰階段（隨版本更新）才重置。穩態協議與奇點擴張各自獨立計算。所以核心輔助沒辦法塞進每一隊
- 怪物的出場順序固定，各自有固定的屬性抗性
- 同一個武器或聲骸，不能讓兩位不同的共鳴者使用
- 使用模板角色：等級、武器、聲骸都固定，共鳴鏈數依你的角色繼承，所以只需要知道你擁有哪些角色
- 增幅、怪物、抗性和角色強化每期都不一樣，資料要跟著版本更新

## 功能與進度

| 階段 | 內容 | 狀態 |
|---|---|---|
| v0.1 | 角色清單、拖拉編隊、疲勞值自動計算（Windows 與網頁共用前端） | 規劃中 |
| v0.2 | 讀取當期資料：增幅、怪物、抗性、輪次，並預覽資料已出現但還沒上線的下一期 | 規劃中 |
| v0.3 | 本機存檔、匯出／匯入 JSON、多語言 | 規劃中 |
| v0.4 | 子母視窗（Windows、網頁桌面版）、更新提示 | 規劃中 |
| v0.5 | Android App（Flutter），含浮窗與更新提示 | 規劃中 |
| v0.6 | 版本資料服務（後端）：定時抓取 nanoka，整理後提供 API | 規劃中 |
| v0.7 | 分享編隊連結 | 規劃中 |
| v0.8 | 熱門編隊排行榜 | 規劃中 |
| 之後 | iOS App（沒有浮窗）、自動配隊建議、截圖掃描角色清單（只在本機處理） | 有需要再做 |

做完一階段，這張表會跟著更新。

## 子母視窗

像 B 站的小窗那樣，把排法浮在其他畫面上，邊打邊看。各平台能做到的程度不一樣：

| 平台 | 做法 | 限制 |
|---|---|---|
| Windows 安裝版 | 另開一個置頂、無邊框、可拖的小視窗 | 遊戲要用無邊框視窗模式，獨佔全螢幕通常會把小窗蓋住 |
| 網頁版 | 瀏覽器的 Document Picture-in-Picture | 只有桌面版 Chrome、Edge 等支援，Safari、iOS 和手機版 Chrome 都不行 |
| Android App | 系統的「顯示在其他應用程式上層」浮窗 | 要使用者到系統設定手動授權 |
| iOS App | 無 | iOS 不開放一般 app 浮在其他 app 上面 |

浮窗蓋在遊戲上會不會被官方認定違規，我沒有查證，使用前請自行判斷。

## 更新提示

- 網頁版：偵測到新版本時，跳出「有新版本，重新整理」的提示
- Windows 安裝版：用 Tauri 的更新外掛，從 GitHub Releases 讀取更新檔。更新檔要簽章，簽章用的私鑰不會放進 repo
- Android App：啟動時比對 GitHub Releases 上的版本號，有新版就提示並導向下載頁
- iOS App：導向 App Store

## 設計細節

下面是目前的設計草案，實作時可能調整。

### 計算規則

工具把規則當成可替換的設定，不寫死在畫面裡，每期規則變了只要改設定。目前採用的假設：

- 每個角色有疲勞值額度，每次上場扣 1 點，扣完不能再出場
- 額度用完後，這個挑戰階段都不能再出場，下個階段隨版本更新開始時才重置
- 穩態協議與奇點擴張各自獨立計算疲勞值，一份編隊計畫只對應一個玩法
- 預設：指定的治療角色（目前是守岸人、維里奈、白芷、卜靈、莫寧、穗穗）額度 2，其他角色額度 1，用手動維護的清單，新治療角色出現時要更新
- 每個階段有一位「危機特勤」角色額度 +1，從當期資料讀取
- 個別角色可以手動調整，以遊戲內選角畫面的 ⚡ 數字為準
- 檢查項目：隊伍不是 3 人、同隊角色重複、角色超過額度、隊伍沒選增幅

以上依 3.5 到 3.8 的遊戲內說明，4.0 之後可能會改，所以規則放在設定裡，不寫死在程式裡。違規時畫面會標紅提示，但不會直接擋住你操作。

### 資料來源與模型

- 當期資料（賽季、增幅、怪物與出場順序、抗性、角色強化）從 [nanoka.cc](https://nanoka.cc) 的 JSON 讀取，抓到後快取在本機，離線時沿用上次的資料
- 欄位對照見 [spec/nanoka-data.md](spec/nanoka-data.md)
- 目前是哪一期，由 nanoka 的 `manifest.json` 裡的 live 版本決定。資料裡有時已經有還沒上線的下一期，可以預覽
- nanoka 索引裡的語言只有簡體中文、英文、韓文、日文，沒看到繁體中文，繁中介面的資料文字從哪裡來還在確認
- 增幅在資料裡是一段說明文字，沒有結構化標籤，所以「這個增幅適合哪類隊伍」會另外維護一份對照表
- 角色用 ID 識別，名稱依資料語言顯示

### 本機存檔格式（草案）

```json
{
  "schemaVersion": 1,
  "seasonId": 20,
  "mode": "singularity",
  "roster": {
    "owned": ["<character-id>", "<character-id>"]
  },
  "teams": [
    {
      "enhancementId": "<enhancement-id>",
      "members": ["<character-id>", "<character-id>", "<character-id>"]
    }
  ]
}
```

- `mode` 是 `stability`（穩態協議）或 `singularity`（奇點擴張）
- `seasonId` 對應 nanoka 的賽季 ID，上面的 20 只是範例
- 存檔帶 `schemaVersion`，之後改格式時可以自動轉換舊存檔
- 各平台共用同一個格式，匯出的檔案可以在不同版本之間互通

### 架構規劃

```mermaid
flowchart TB
  UI["編隊畫面"] --> R["規則計算層<br/>疲勞值・隊伍檢查"]
  R --> D["資料層<br/>當期資料・本機快取"]
  R --> S["存檔層<br/>角色・隊伍 JSON"]
  D --> N["nanoka.cc"]
```

- 規則計算層只有純函式，輸入角色、隊伍和規則，輸出剩餘疲勞值與違規清單，方便單獨測試
- nanoka 的 JSON 允許跨網域讀取，網頁版與 Windows 安裝版共用同一段前端程式抓資料，並快取在本機
- 前端用 React + TypeScript，從 Tauri 的 React + TypeScript 樣板開始
- 角色勾選和隊伍都存在本機，預設不上傳
- 後端還在規劃：版本資料服務、分享連結、熱門編隊，設計見 [spec/backend.md](spec/backend.md)

### 兩套程式如何對齊

網頁、Windows 版用 TypeScript，Flutter 版用 Dart，規則計算要各寫一份。為了不讓兩邊算出不同結果：

- 規則寫成一份規格文件：[spec/rules.md](spec/rules.md)
- 附一組 JSON 測試資料（輸入的角色與隊伍，加上預期的剩餘疲勞值與違規清單）：[spec/fixtures/](spec/fixtures/)
- 兩邊都跑同一份測試資料，改規則時一起更新

## 與其他專案的差異

終焉矩陣的編隊工具已經有人做了，下面是我查到的幾個。資料來自各專案的公開頁面，沒有逐一實測，之後可能已經更新。

| 專案 | 形式 | 看到的功能 |
|---|---|---|
| [WuWa Matrix Planner](https://wuwamatrix.com/) | 網頁 | 勾選已擁有角色，可記錄鏈數與武器；查看怪物抗性、弱點與歷史版本；編隊、分數與目標分；隊伍推薦；多組存檔；匯出 JSON／CSV |
| [WUWAFLEX](https://wuwaflex.com/teams) | 網頁 | 選角色編隊，顯示賽季階段、怪物抗性與建議增幅；有自動編隊（Auto-plan）；網站另有配裝與排行榜 |
| [Convene Atlas](https://www.conveneatlas.com/) | 網頁 | 在整理好的隊伍庫裡找出角色不重複的最大隊數，有矩陣疲勞值開關；排序依人工評分，不是模擬傷害 |
| [wuwa-team-planner](https://github.com/vigorousyd168/wuwa-team-planner) | 開源，本機網頁 | 拖拉編隊、每隊備註與分數、大輔助最多進 2 隊的判斷、怪物與輪次對照；存在瀏覽器 localStorage；簡體中文介面 |
| [Dcard 分享的配隊網站](https://www.dcard.tw/f/wutheringwaves/p/261469312) | 網頁 | 繁中優先，綜效配隊、畢業率計算、拖拽編隊、匯出；我只看到貼文簡介 |
| [TH.GL 配隊工具](https://wuthering.th.gl/zh-TW/team-builder) | 網頁 | 有繁體中文介面；只在網站選單看到，沒打開過，功能不明 |

這個專案想做得不一樣的地方：

- 桌面安裝版和手機 App：上面這些我只看到網頁或本機網頁，沒看到安裝版或 App
- 子母視窗：邊打邊看的浮窗，我沒在上面這些專案看到
- 資料跟著版本：直接讀 nanoka（備援 Encore）的 JSON，包括當期疲勞值額度，其他專案怎麼更新資料我看不出來
- 繁體中文、简体中文、English 三種語言，資料存本機
- 開源，AGPL-3.0

目前不如它們的地方：

- 不做隊伍推薦與評分。v0.1 只做模擬排版，推薦和分數上面幾個專案已經有了，這邊之後才考慮
- 還沒有可用的版本

如果你現在就要一個能用的規劃器，上面那幾個都比這個完整。

## 常見問題

**會上傳我的角色資料嗎？**
預設不會。角色勾選和隊伍都存在本機，需要網路的只有抓當期資料。之後如果加入分享功能，只有你主動按分享的那一份隊伍會上傳，不需要帳號，也不會上傳你的擁有角色清單。

**會被封號嗎？**
這個工具不連到遊戲，也不讀取遊戲檔案或記憶體，只讀公開的資料。不過官方怎麼看第三方工具，我沒辦法替他們保證，請自行判斷。子母視窗浮在遊戲上面，這部分我也沒有查證過。

**有 iOS 版嗎？**
視情況。iOS 不開放浮窗，而且上架要付費開發者帳號，所以排在 Android 之後。

**資料不準或過期了？**
請開 Issue，附上賽季 ID（nanoka 頁面上的 ID）和哪裡不對。

**疲勞值算的跟遊戲裡不一樣？**
一樣請開 Issue，最好附上遊戲內選角畫面的截圖，這是目前最需要核對的部分。

## 開發

Windows 安裝版與網頁版需要先裝好 [Node.js](https://nodejs.org)、[Rust](https://www.rust-lang.org/tools/install)，以及 WebView2（Windows 11 內建）。前置安裝的細節請看 [Tauri 官方文件](https://tauri.app/start/prerequisites/)。

```bash
git clone https://github.com/AixLnyt/wuwa-matrix-planner.git
cd wuwa-matrix-planner
npm install
npm run tauri dev     # 開發模式
npm run tauri build   # 打包 exe
```

Android App（Flutter）開始開發後，這裡會補上建置步驟。

## 貢獻

歡迎開 Issue 或 PR。回報資料問題、核對規則、補多語言翻譯都很有幫助。詳細做法請看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 更新紀錄

請看 [CHANGELOG.md](CHANGELOG.md)。

## 資料來源與致謝

- [nanoka.cc](https://nanoka.cc)（主要）
- [encore.moe](https://encore.moe)（備援）
- [TH.GL](https://wuthering.th.gl/zh-TW)（繁體中文名詞對照參考）

角色頭像與圖示的版權屬於庫洛遊戲。

## 免責聲明與授權

這是玩家自製的非官方工具，與庫洛遊戲無關。《鳴潮》與相關角色、圖像的版權屬於庫洛遊戲。

本專案以 [AGPL-3.0](LICENSE) 授權。
