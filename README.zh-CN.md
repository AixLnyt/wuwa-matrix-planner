<p align="center">
  <img src="docs/assets/logo.png" width="220" alt="WuWa Matrix Planner">
</p>

<h1 align="center">WuWa Matrix Planner</h1>

<p align="center">
  《鸣潮》终焉矩阵编队工具：勾选角色、拖拽排队、自动算疲劳值，对照当期增幅与怪物抗性。数据存本机，只读不影响游戏。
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
  <a href="README.md">繁體中文</a> | <b>简体中文</b> | <a href="README.en.md">English</a>
</p>

<p align="center">
  <sub>非官方工具・数据取自第三方网站・规则细节待核对・风险自负</sub>
</p>

## 目录

- [为什么做这个](#为什么做这个)
- [预览](#预览)
- [平台与版本](#平台与版本)
- [使用说明](#使用说明)
- [终焉矩阵规则简述](#终焉矩阵规则简述)
- [功能与进度](#功能与进度)
- [悬浮小窗](#悬浮小窗)
- [更新提示](#更新提示)
- [设计细节](#设计细节)
- [与其他项目的差异](#与其他项目的差异)
- [常见问题](#常见问题)
- [开发](#开发)
- [贡献](#贡献)
- [更新日志](#更新日志)
- [数据来源与致谢](#数据来源与致谢)
- [免责声明与授权](#免责声明与授权)

## 为什么做这个

终焉矩阵考的是整个帐号的角色量。要同时排好几队，每个角色有疲劳值限制，每队还要选增幅、避开怪物抗性，全靠脑袋记很容易排到一半才发现角色不够用。

这个工具让你进游戏前，先在画面上把整份排法摆出来试。

## 预览

还在开发中，目前没有画面。做出来之后，截图会放在 `docs/assets/screenshots/`，并更新在这里。

<!--
做出画面后，把下面的注解打开，并换成实际文件名：

<p align="center">
  <img src="docs/assets/screenshots/team-planner.png" width="720" alt="编队画面">
</p>
-->

## 平台与版本

| 平台 | 技术 | 悬浮小窗 | 更新提示 | 状态 |
|---|---|---|---|---|
| 网页版 | 网页（PWA） | 桌面版 Chrome、Edge 等 | 检测到新版时提示刷新页面 | 规划中 |
| Windows 安装版 | Tauri | 有（置顶小窗） | 内置更新器 | 规划中 |
| Android App | Flutter | 有（需手动授权） | 检查新版本并提示下载 | 规划中 |
| iOS App | Flutter | 没有（系统限制） | 导向 App Store | 视情况 |

网页版和 Windows 安装版共用同一套前端，在 Tauri 项目里开发，同一份程序也能打包成网页。Flutter 版是另一套程序，规则会对照同一份规格与测试数据，见[设计细节](#设计细节)。

## 使用说明

**下载**：网页版、Windows 安装版、Android App 都还没有发布，Releases 出现后会更新这里。

**预计的操作流程**（画面完成后会改成实际步骤）：

1. 第一次打开时，勾选手上有的角色（默认全勾，只取消没有的）
2. 选择赛季与玩法（稳态协议或奇点扩张）
3. 把角色拖进队伍，每队选一个增幅
4. 查看每个角色剩余的疲劳值，以及怪物抗性有没有克到主 C
5. 排法会自动存在本机，也可以导出成 JSON
6. 需要边打边看时，开悬浮小窗，把排法浮在游戏上面

## 终焉矩阵规则简述

以游戏内当期公告为准，这里只列各来源比较一致的部分。

- 两种玩法：稳态协议最多 3 队，奇点扩张不限队数，多队接力冲分
- 每队 3 人，开战前每队要选一个增幅回路
- 共鸣者每次出战消耗 1 点疲劳值，归零就不能再出战，到下一个挑战阶段（随版本更新）才重置。稳态协议与奇点扩张各自独立计算。所以内核辅助没办法塞进每一队
- 怪物的出场顺序固定，各自有固定的属性抗性
- 同一个武器或声骸，不能让两位不同的共鸣者使用
- 使用模板角色：等级、武器、声骸都固定，共鸣链数依你的角色继承，所以只需要知道你拥有哪些角色
- 增幅、怪物、抗性和角色强化每期都不一样，数据要跟着版本更新

## 功能与进度

| 阶段 | 内容 | 状态 |
|---|---|---|
| v0.1 | 角色清单、拖拽编队、疲劳值自动计算（Windows 与网页共用前端） | 规划中 |
| v0.2 | 读取当期数据：增幅、怪物、抗性、轮次，并预览数据已出现但还没上线的下一期 | 规划中 |
| v0.3 | 本机存档、导出／导入 JSON、多语言 | 规划中 |
| v0.4 | 悬浮小窗（Windows、网页桌面版）、更新提示 | 规划中 |
| v0.5 | Android App（Flutter），含浮窗与更新提示 | 规划中 |
| v0.6 | 版本数据服务（后端）：定时抓取 nanoka，整理后提供 API | 规划中 |
| v0.7 | 分享编队链接 | 规划中 |
| v0.8 | 热门编队排行榜 | 规划中 |
| 之后 | iOS App（没有浮窗）、自动配队建议、截图扫描角色清单（只在本机处理） | 有需要再做 |

做完一阶段，这张表会跟着更新。

## 悬浮小窗

像 B 站的小窗那样，把排法浮在其他画面上，边打边看。各平台能做到的程度不一样：

| 平台 | 做法 | 限制 |
|---|---|---|
| Windows 安装版 | 另开一个置顶、无边框、可拖的小窗口 | 游戏要用无边框窗口模式，独占全屏通常会把小窗盖住 |
| 网页版 | 浏览器的 Document Picture-in-Picture | 只有桌面版 Chrome、Edge 等支持，Safari、iOS 和手机版 Chrome 都不行 |
| Android App | 系统的「显示在其他应用程序上层」浮窗 | 要用户到系统设置手动授权 |
| iOS App | 无 | iOS 不开放一般 app 浮在其他 app 上面 |

浮窗盖在游戏上会不会被官方认定违规，我没有查证，使用前请自行判断。

## 更新提示

- 网页版：检测到新版本时，跳出「有新版本，刷新页面」的提示
- Windows 安装版：用 Tauri 的更新插件，从 GitHub Releases 读取更新档。更新档要签章，签章用的私钥不会放进 repo
- Android App：启动时比对 GitHub Releases 上的版本号，有新版就提示并导向下载页
- iOS App：导向 App Store

## 设计细节

下面是目前的设计草案，实现时可能调整。

### 计算规则

工具把规则当成可替换的设置，不写死在画面里，每期规则变了只要改设置。目前采用的假设：

- 每个角色有疲劳值额度，每次上场扣 1 点，扣完不能再出场
- 额度用完后，这个挑战阶段都不能再出场，下个阶段随版本更新开始时才重置
- 稳态协议与奇点扩张各自独立计算疲劳值，一份编队计划只对应一个玩法
- 默认：指定的治疗角色（目前是守岸人、维里奈、白芷、卜灵、莫宁、穗穗）额度 2，其他角色额度 1，用手动维护的清单，新治疗角色出现时要更新
- 每个阶段有一位「危机特勤」角色额度 +1，从当期数据读取
- 个别角色可以手动调整，以游戏内选角画面的 ⚡ 数字为准
- 检查项目：队伍不是 3 人、同队角色重复、角色超过额度、队伍没选增幅

以上依 3.5 到 3.8 的游戏内说明，4.0 之后可能会改，所以规则放在设置里，不写死在程序里。违规时画面会标红提示，但不会直接挡住你操作。

### 数据来源与模型

- 当期数据（赛季、增幅、怪物与出场顺序、抗性、角色强化）从 [nanoka.cc](https://nanoka.cc) 的 JSON 读取，抓到后缓存在本机，脱机时沿用上次的数据
- 字段对照见 [spec/nanoka-data.md](spec/nanoka-data.md)
- 目前是哪一期，由 nanoka 的 `manifest.json` 里的 live 版本决定。数据里有时已经有还没上线的下一期，可以预览
- nanoka 索引里的语言只有简体中文、英文、韩文、日文，没看到繁體中文，繁中接口的数据文本从哪里来还在确认
- 增幅在数据里是一段说明文本，没有结构化标签，所以「这个增幅适合哪类队伍」会另外维护一份对照表
- 角色用 ID 识别，名称依数据语言显示

### 本机存档格式（草案）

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

- `mode` 是 `stability`（稳态协议）或 `singularity`（奇点扩张）
- `seasonId` 对应 nanoka 的赛季 ID，上面的 20 只是范例
- 存档带 `schemaVersion`，之后改格式时可以自动转换旧存档
- 各平台共用同一个格式，导出的文件可以在不同版本之间互通

### 架构规划

```mermaid
flowchart TB
  UI["编队画面"] --> R["规则计算层<br/>疲劳值・队伍检查"]
  R --> D["数据层<br/>当期数据・本机缓存"]
  R --> S["存档层<br/>角色・队伍 JSON"]
  D --> N["nanoka.cc"]
```

- 规则计算层只有纯函数，输入角色、队伍和规则，输出剩余疲劳值与违规清单，方便单独测试
- nanoka 的 JSON 允许跨网域读取，网页版与 Windows 安装版共用同一段前端程序抓数据，并缓存在本机
- 前端用 React + TypeScript，从 Tauri 的 React + TypeScript 样板开始
- 角色勾选和队伍都存在本机，默认不上传
- 后端还在规划：版本数据服务、分享链接、热门编队，设计见 [spec/backend.md](spec/backend.md)

### 两套程序如何对齐

网页、Windows 版用 TypeScript，Flutter 版用 Dart，规则计算要各写一份。为了不让两边算出不同结果：

- 规则写成一份规格文档：[spec/rules.md](spec/rules.md)
- 附一组 JSON 测试数据（输入的角色与队伍，加上预期的剩余疲劳值与违规清单）：[spec/fixtures/](spec/fixtures/)
- 两边都跑同一份测试数据，改规则时一起更新

## 与其他项目的差异

终焉矩阵的编队工具已经有人做了，下面是我查到的几个。数据来自各项目的公开页面，没有逐一实测，之后可能已经更新。

| 项目 | 形式 | 看到的功能 |
|---|---|---|
| [WuWa Matrix Planner](https://wuwamatrix.com/) | 网页 | 勾选已拥有角色，可记录链数与武器；查看怪物抗性、弱点与历史版本；编队、分数与目标分；队伍推荐；多组存档；导出 JSON／CSV |
| [WUWAFLEX](https://wuwaflex.com/teams) | 网页 | 选角色编队，显示赛季阶段、怪物抗性与建议增幅；有自动编队（Auto-plan）；网站另有配装与排行榜 |
| [Convene Atlas](https://www.conveneatlas.com/) | 网页 | 在整理好的队伍库里找出角色不重复的最大队数，有矩阵疲劳值开关；排序依人工评分，不是模拟伤害 |
| [wuwa-team-planner](https://github.com/vigorousyd168/wuwa-team-planner) | 开源，本机网页 | 拖拽编队、每队备注与分数、大辅助最多进 2 队的判断、怪物与轮次对照；存在浏览器 localStorage；简体中文接口 |
| [Dcard 分享的配队网站](https://www.dcard.tw/f/wutheringwaves/p/261469312) | 网页 | 繁中优先，综效配队、毕业率计算、拖拽编队、导出；我只看到贴文简介 |
| [TH.GL 配队工具](https://wuthering.th.gl/zh-TW/team-builder) | 网页 | 有繁體中文接口；只在网站菜单看到，没打开过，功能不明 |

这个项目想做得不一样的地方：

- 桌面安装版和手机 App：上面这些我只看到网页或本机网页，没看到安装版或 App
- 悬浮小窗：边打边看的浮窗，我没在上面这些项目看到
- 数据跟着版本：直接读 nanoka（备援 Encore）的 JSON，包括当期疲劳值额度，其他项目怎么更新数据我看不出来
- 繁體中文、简体中文、English 三种语言，数据存本机
- 开源，AGPL-3.0

目前不如它们的地方：

- 不做队伍推荐与评分。v0.1 只做模拟排版，推荐和分数上面几个项目已经有了，这边之后才考虑
- 还没有可用的版本

如果你现在就要一个能用的规划器，上面那几个都比这个完整。

## 常见问题

**会上传我的角色数据吗？**
默认不会。角色勾选和队伍都存在本机，需要网络的只有抓当期数据。之后如果加入分享功能，只有你主动按分享的那一份队伍会上传，不需要帐号，也不会上传你的拥有角色清单。

**会被封号吗？**
这个工具不连到游戏，也不读取游戏文件或内存，只读公开的数据。不过官方怎么看第三方工具，我没办法替他们保证，请自行判断。悬浮小窗浮在游戏上面，这部分我也没有查证过。

**有 iOS 版吗？**
视情况。iOS 不开放浮窗，而且上架要付费开发者帐号，所以排在 Android 之后。

**数据不准或过期了？**
请开 Issue，附上赛季 ID（nanoka 页面上的 ID）和哪里不对。

**疲劳值算的跟游戏里不一样？**
一样请开 Issue，最好附上游戏内选角画面的截图，这是目前最需要核对的部分。

## 开发

Windows 安装版与网页版需要先装好 [Node.js](https://nodejs.org)、[Rust](https://www.rust-lang.org/tools/install)，以及 WebView2（Windows 11 内置）。前置安装的细节请看 [Tauri 官方文档](https://tauri.app/start/prerequisites/)。

```bash
git clone https://github.com/AixLnyt/wuwa-matrix-planner.git
cd wuwa-matrix-planner
npm install
npm run tauri dev     # 开发模式
npm run tauri build   # 打包 exe
```

Android App（Flutter）开始开发后，这里会补上建置步骤。

## 贡献

欢迎开 Issue 或 PR。回报数据问题、核对规则、补多语言翻译都很有帮助。详细做法请看 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 更新日志

请看 [CHANGELOG.zh-CN.md](CHANGELOG.zh-CN.md)。

## 数据来源与致谢

- [nanoka.cc](https://nanoka.cc)（主要）
- [encore.moe](https://encore.moe)（备援）
- [TH.GL](https://wuthering.th.gl/zh-TW)（繁體中文名词对照参考）

角色头像与图标的版权属于库洛游戏。

## 免责声明与授权

这是玩家自制的非官方工具，与库洛游戏无关。《鸣潮》与相关角色、图像的版权属于库洛游戏。

本项目以 [AGPL-3.0](LICENSE) 授权。
