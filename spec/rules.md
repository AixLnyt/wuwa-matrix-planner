# 規則規格（草案 v0）

這份規格定義：給定賽季設定、角色、擁有清單和隊伍，怎麼算出每個角色剩餘的疲勞值，以及哪裡違規。

網頁與 Windows 版（TypeScript）、Flutter 版（Dart）各自實作，都要通過 [fixtures/](fixtures/) 裡的測試資料。改規則時，規格和測試資料一起改。

適用版本：3.5 到 3.8（險境強襲 S2）的遊戲內說明。4.0 之後可能會改，所以規則要能由賽季設定覆蓋，不寫死。

## 依據的標記

規則和測試案例都標了依據：

- `confirmed`：有遊戲內畫面或使用者的說明作依據
- `assumption`：依據來源文章或推測，需要在遊戲內核對

## 名詞

| 名詞 | 說明 |
|---|---|
| 挑戰週期（season） | 例如險境強襲 S2，跨好幾個版本。nanoka 的 `season` |
| 挑戰階段（cycle） | nanoka 的 `cycle.id`。階段隨版本更新而更新，每個階段有穩態協議與奇點擴張各一份資料 |
| 玩法（mode） | `stability`（穩態協議）或 `singularity`（奇點擴張） |
| 疲勞值（vigor） | 角色能出戰的次數額度，遊戲內選角畫面以閃電加數字顯示 |
| 增幅（enhancement） | 每隊開戰前選一個的團隊增幅，nanoka 的 `buffs` |

遊戲內說明把 season 叫「挑戰週期」、cycle 叫「挑戰階段」，並寫明挑戰階段會在版本更新時更新。這份規格沿用 nanoka 的欄位名稱 `season` 與 `cycle`。使用者口語說的「週期」，常常指的是階段。

## 規則

| # | 規則 | 依據 |
|---|---|---|
| R1 | 每個角色有疲勞值額度。選角畫面在頭像上顯示閃電加數字，大多數角色是 1，也有 2 | `confirmed`（遊戲內截圖） |
| R2 | 疲勞值用完後，這個挑戰階段不能再出戰，下個階段隨版本更新開始時才重置。例如 3.5 用完，要到 3.6 才刷新 | `confirmed`（使用者說明） |
| R3 | 共鳴者每次出戰消耗 1 點疲勞值，疲勞值為 0 就不能出戰。同一隊裡重複的角色只算一次，這部分是推測 | `confirmed`（遊戲內說明） |
| R4 | 每個角色有一個額度 `vigor`。預設指定的治療角色 2、其他 1；每個階段有一位「危機特勤」額度 +1，從賽季資料讀取；個別角色可以手動調整。依據是 game8 與 BitTopup 的攻略和使用者的說法，沒有在遊戲內完整核對 | `assumption`（以遊戲內 ⚡ 數字為準） |
| R5 | 畫面上的數字應該是剩餘值，所以輸出的 `remaining` 對應它 | `assumption` |
| R6 | 穩態協議與奇點擴張的疲勞值各自獨立計算，所以一份編隊計畫只對應一個玩法，不用跨玩法累計 | `confirmed`（遊戲內說明與使用者說明） |
| R7 | 每支隊伍上陣三位共鳴者，並選擇增幅迴路後才能開始挑戰 | `confirmed`（遊戲內說明） |
| R8 | 穩態協議最多上陣 3 支隊伍，奇點擴張不限隊數。資料的 `team_limit` 大於 0 是上限，0 代表不限。奇點擴張那份是 0，穩態協議那份是 3，已在資料裡確認 | `confirmed`（遊戲內說明） |
| R9 | 同一個武器或聲骸，不能讓兩位不同的共鳴者使用。這個工具不追蹤裝備，所以不納入計算 | `confirmed`（遊戲內說明） |
| R10 | 使用模板角色：等級、武器、聲骸固定，共鳴鏈數依玩家的角色繼承。所以工具只需要知道擁有哪些角色，之後可能加上共鳴鏈數 | `confirmed`（遊戲內說明） |

重置範圍是每一個 `cycle`，也就是每個版本一期。使用者確認：3.5 用完的角色，要到 3.6 才刷新。

使用者提到遊戲裡似乎有「重置重打」之類的機制可以例外，細節還不清楚，這份規格先不處理。

## 輸入

```
season: { mode, teamLimit, enhancementIds[] }
characters: [{ id, vigor }]            // 額度，由資料層決定，見「額度的來源」
roster: { owned: [id] }         // 省略時視為全部角色都擁有
teams: [{ enhancementId: id | null, members: [id] }]   // 順序就是出戰順序
```

角色與增幅的 ID 一律當成字串處理。

## 計算

1. `allowance(c) = vigor`
2. 依出戰順序走過每支隊伍，每個不重複的成員 `used[c] += 1`，起始值是 0
3. `remaining[c] = allowance(c) - used[c]`，輸出所有已知角色，可以是負數，畫面要顯示的話自己限制在 0 以上

## 額度的來源

規則計算只看每個角色的 `vigor`，這個數字由資料層決定，疊加順序如下：

1. 預設：指定的治療角色 2 點，其他角色 1 點。目前的清單是守岸人、維里奈、白芷、卜靈、莫寧、穗穗。前五位來自 game8（3.0 版本頁面）和 BitTopup（3.6 攻略），穗穗是使用者在遊戲內確認 3.8 是 ⚡2。清單放在 [data/healers.json](data/healers.json)，用角色 ID，新的治療角色出現時要更新
2. 當期的「危機特勤」（Emergency Agent）：每個階段有一位共鳴者額度 +1。賽季資料 `roles` 裡寫「角色拥有额外疲劳值（限某階段）」的就是這一位，讀法見 [nanoka-data.md](nanoka-data.md)。BitTopup 說第 1 階段（3.5）是千咲；3.8 的資料是角色 1109（洛瑟菈，不是治療角色），使用者說洛瑟菈在 3.7 調整為矩陣體力 +1（兩點體力），並在遊戲內確認 3.8 她是 ⚡2
3. 手動調整：個別角色可以用設定檔覆寫，以遊戲內選角畫面的 ⚡ 數字為準

後面的步驟覆蓋前面的。

清單以手動維護的為準，不單靠 nanoka 角色詳情的定位標籤（key `1`，「生存治疗」）判斷。目前兩個有標籤的角色（守岸人、穗穗）都是 2 點，使用者在遊戲內確認千咲、坎特蕾拉是 ⚡1，但她們有沒有這個標籤還沒看過，所以不知道標籤會不會誤判。標籤先只當提示：有 key `1` 但不在清單裡的角色，資料層要標出來，請人工確認。穗穗不在 3.6 的攻略清單裡，使用者在遊戲內確認她現在是 2 點，推測是攻略之後才加入的治療角色，已放進清單。

## 違規

違規只用來標紅提示，不阻擋操作。

| 代碼 | 嚴重度 | 觸發條件 | 帶入的欄位 |
|---|---|---|---|
| `TEAM_LIMIT_EXCEEDED` | error | `teamLimit` 大於 0，且隊數超過上限。從第 `teamLimit` 隊（從 0 算起）開始的每一隊都標 | `teamIndex` |
| `TEAM_SIZE` | error | 隊員數不是 3 | `teamIndex` |
| `DUPLICATE_IN_TEAM` | error | 同隊出現重複的角色，第二次以後的每次都標 | `teamIndex`、`characterId` |
| `UNKNOWN_CHARACTER` | error | 角色 ID 不在 `characters` 裡。這個成員不再做其他檢查，也不計疲勞值 | `teamIndex`、`characterId` |
| `NOT_OWNED` | error | 角色不在 `roster.owned` 裡。疲勞值照常計算 | `teamIndex`、`characterId` |
| `VIGOR_EXCEEDED` | error | 加上這一隊之後，已用次數超過額度。這一隊之後再用到的每一隊都標 | `teamIndex`、`characterId` |
| `NO_ENHANCEMENT` | warning | `enhancementId` 是 `null` | `teamIndex` |
| `UNKNOWN_ENHANCEMENT` | error | `enhancementId` 不在 `season.enhancementIds` 裡 | `teamIndex` |

## 輸出

```
{
  remaining: { id: 數字 },
  violations: [{ code, severity, teamIndex, characterId | null }]
}
```

違規清單依 `teamIndex`、`code`、`characterId` 排序，`code` 與 `characterId` 依字元碼比較，`characterId` 為 `null` 時當成空字串。

## 說明文字處理

增幅、角色強化和名詞解釋的說明文字，有幾個要處理的地方：

- `{n}`（n 是數字）換成 `param[n]`，同一個編號可以出現多次。`param` 裡沒有的編號，原樣保留
- 不是數字的佔位字，例如 `{TA}`、`{PlayerName}`，原樣保留
- 移除所有 `<...>` 標籤，保留標籤包住的文字。目前看到 `<color=...>`、`<size=...>`、`<i>`、`<u>`、`<te href=...>`。換行 `\n` 保留
- `<te href=ID>` 的 ID 對應 `hyperlink.json` 的名詞解釋，之後可以做成提示，v0.1 只顯示文字

測試資料在 [fixtures/text.cases.json](fixtures/text.cases.json)。

## 驗證

[check_fixtures.py](check_fixtures.py) 是照這份規格寫的參考實作，用來確認測試資料自己沒有矛盾：

```bash
python spec/check_fixtures.py
```

它不是產品程式碼。TypeScript 與 Dart 的實作要各自讀 `fixtures/` 裡的 JSON，結果要和 `expected` 完全一致。
