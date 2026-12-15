<p align="center">
  <img src="docs/assets/logo.png" width="220" alt="WuWa Matrix Planner">
</p>

<h1 align="center">WuWa Matrix Planner</h1>

<p align="center">
  Team layout planner for Wuthering Waves' Endstate Matrix: roster, vigor, Enhancements and boss resistances (Web / Windows / Android).
</p>

<p align="center">
  《鳴潮》終焉矩陣編隊工具：勾選角色、拖拉排隊、自動算疲勞值，對照當期增幅與怪物抗性。資料存本機，只讀不影響遊戲。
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
  <a href="README.md">繁體中文</a> | <a href="README.zh-CN.md">简体中文</a> | <b>English</b>
</p>

<p align="center">
  <sub>Unofficial tool · Data from a third-party site · Rules still being verified · Use at your own risk</sub>
</p>

## Contents

- [Why](#why)
- [Preview](#preview)
- [Platforms](#platforms)
- [Usage](#usage)
- [Endstate Matrix rules, briefly](#endstate-matrix-rules-briefly)
- [Features and progress](#features-and-progress)
- [Floating window](#floating-window)
- [Update prompts](#update-prompts)
- [Design notes](#design-notes)
- [How it differs from other projects](#how-it-differs-from-other-projects)
- [FAQ](#faq)
- [Development](#development)
- [Contributing](#contributing)
- [Changelog](#changelog)
- [Data sources and credits](#data-sources-and-credits)
- [Disclaimer and license](#disclaimer-and-license)

## Why

Endstate Matrix tests how many characters your account can field. You need several teams at once, each character has a vigor limit, and every team has to pick an Enhancement and get past bosses whose resistances can wall it. Keeping all that in your head is how you end up short a character halfway through.

This tool lets you lay out the whole plan on screen before you go in.

## Preview

Still in development, so there are no screens yet. Once there are, screenshots will go in `docs/assets/screenshots/` and show up here.

<!--
Once there is a UI, uncomment this block and swap in the real file name:

<p align="center">
  <img src="docs/assets/screenshots/team-planner.png" width="720" alt="Team planner">
</p>
-->

## Platforms

| Platform | Tech | Floating window | Update prompt | Status |
|---|---|---|---|---|
| Web | Web (PWA) | Desktop Chrome, Edge, etc. | Prompts a refresh when a new version is detected | Planned |
| Windows installer | Tauri | Yes (always-on-top mini window) | Built-in updater | Planned |
| Android app | Flutter | Yes (needs manual permission) | Checks for a new version and prompts a download | Planned |
| iOS app | Flutter | No (system limitation) | Links to the App Store | Maybe |

The web version and the Windows installer share one front end, developed inside the Tauri project, and the same code can also be built as a web page. The Flutter app is a separate codebase, kept in line through a shared spec and test data. See [Design notes](#design-notes).

## Usage

**Download**: no release yet for the web, Windows, or Android versions. This section will be updated when Releases appear.

**Planned flow** (will be replaced with the real steps once the UI exists):

1. On first launch, check the characters you own (everyone is checked by default, so just uncheck what you don't have)
2. Pick the season and mode (Stability Accords or Singularity Expansion)
3. Drag characters into teams and pick one Enhancement per team
4. See each character's remaining vigor and whether a boss's resistance counters your main DPS
5. Your layout saves locally and can be exported as JSON
6. When you want it while playing, open the floating window to keep your plan on top of the game

## Endstate Matrix rules, briefly

The in-game notice for the current season is the final word. Only the points the sources agree on are listed here.

- Two modes: Stability Accords allows up to 3 teams. Singularity Expansion has no team cap and works as a relay for score
- 3 characters per team, and each team picks one Power Circuit (Enhancement) before the fight
- Each deployment costs a Resonator 1 vigor, and at 0 they can't deploy. It resets at the next stage, which comes with a version update. Stability Accords and Singularity Expansion count vigor independently. That's why a core support can't go into every team
- Enemies appear in a fixed order, each with fixed elemental resistances
- The same weapon or Echo can't be used by two different Resonators
- Template characters are used: level, weapon, and Echoes are fixed, and the Resonance Chain count is inherited from your own character, so all you need to know is which characters you own
- Enhancements, enemies, resistances, and character boosts change every season, so the data has to follow the version

## Features and progress

| Stage | What | Status |
|---|---|---|
| v0.1 | Roster, drag-and-drop teams, automatic vigor count (Windows and web share the front end) | Planned |
| v0.2 | Current season data: Enhancements, enemies, resistances, rounds, plus a preview of the next stage once its data appears but before it goes live | Planned |
| v0.3 | Local save, JSON export/import, multiple languages | Planned |
| v0.4 | Floating window (Windows, desktop web), update prompts | Planned |
| v0.5 | Android app (Flutter) with overlay window and update prompts | Planned |
| v0.6 | Version data service (backend): scrapes nanoka on a schedule and serves the cleaned data through an API | Planned |
| v0.7 | Shareable team links | Planned |
| v0.8 | Popular teams leaderboard | Planned |
| Later | iOS app (no overlay), team suggestions, screenshot scan of your roster (processed locally) | If needed |

This table gets updated as each stage lands.

## Floating window

A mini window like Bilibili's, keeping your plan on top of other screens while you play. What's possible differs by platform:

| Platform | How | Limits |
|---|---|---|
| Windows installer | A separate always-on-top, borderless, draggable window | The game must run in borderless windowed mode. Exclusive fullscreen usually covers the window |
| Web | The browser's Document Picture-in-Picture | Desktop Chrome, Edge, and similar only. Safari, iOS, and Chrome for Android don't support it |
| Android app | The system's "display over other apps" overlay | The user has to grant the permission manually in system settings |
| iOS app | None | iOS doesn't let regular apps float over other apps |

I haven't checked whether a window floating over the game could be treated as a violation by the publisher. Judge that yourself before using it.

## Update prompts

- Web: shows a "new version available, refresh" prompt when one is detected
- Windows installer: uses Tauri's updater plugin and reads update files from GitHub Releases. Updates are signed, and the signing private key never goes into the repo
- Android app: on launch, compares against the version on GitHub Releases and prompts with a link to the download page if there's a newer one
- iOS app: links to the App Store

## Design notes

This is the current draft and may change during implementation.

### Calculation rules

Rules are treated as swappable configuration instead of being hard-coded into the UI, so a rule change in a new season only needs a config change. The assumptions for now:

- Each character has a vigor allowance, each deployment costs 1, and an empty character can't deploy again
- Once the allowance is used up, the character can't deploy for the rest of the stage, and it resets when the next stage starts with a version update
- Stability Accords and Singularity Expansion count vigor independently, so a plan belongs to one mode
- By default the designated healers (a short hand-kept list, currently Shorekeeper, Verina, Baizhi, Buling, Mornye, and Suisui) have an allowance of 2 and everyone else has 1, and the list needs updating when a new healer arrives
- Each stage has one "Emergency Agent" character with +1 vigor, read from the current stage's data
- Individual characters can be adjusted by hand, going by the ⚡ number on the in-game character select screen
- Checks: team isn't 3 characters, duplicate character in a team, character over their allowance, team without an Enhancement

These rules follow the in-game description for 3.5 to 3.8 and may change in 4.0, so they live in configuration instead of being hard-coded. Violations are highlighted in red but never block your actions.

### Data sources and model

- Season data (seasons, Enhancements, enemies and their order, resistances, character boosts) is read from the JSON on [nanoka.cc](https://nanoka.cc), then cached locally so the last data still works offline
- The field mapping is in [spec/nanoka-data.md](spec/nanoka-data.md)
- Which stage is current comes from the live version in nanoka's `manifest.json`. The data sometimes already includes the next stage before it goes live, and that can be previewed
- nanoka's index only lists Simplified Chinese, English, Korean, and Japanese, with no Traditional Chinese, so where Traditional Chinese text comes from is still being worked out
- Enhancements come as a block of description text with no structured tags, so a separate table will track which team archetype each Enhancement suits
- Characters are identified by ID, and names follow the data language

### Local save format (draft)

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

- `mode` is `stability` (Stability Accords) or `singularity` (Singularity Expansion)
- `seasonId` maps to nanoka's season ID. The 20 here is only an example
- Saves carry a `schemaVersion` so old saves can be converted when the format changes
- All platforms share one format, so an exported file works across versions

### Architecture

```mermaid
flowchart TB
  UI["Team screen"] --> R["Rules layer<br/>vigor · team checks"]
  R --> D["Data layer<br/>season data · local cache"]
  R --> S["Save layer<br/>roster · teams JSON"]
  D --> N["nanoka.cc"]
```

- The rules layer is pure functions: roster, teams, and rules in, remaining vigor and a violation list out. That makes it easy to test on its own
- nanoka's JSON allows cross-origin reads, so the web version and the Windows installer share the same front-end code for fetching, and cache the data locally
- The front end is React and TypeScript, starting from Tauri's React + TypeScript template
- Your roster and teams stay on your machine and are not uploaded by default
- A backend is still being planned: a version data service, shareable links, and a popular-teams leaderboard. See [spec/backend.md](spec/backend.md)

### Keeping two codebases in line

The web and Windows versions use TypeScript and the Flutter app uses Dart, so the rules logic is written twice. To keep both sides from drifting apart:

- The rules are written down once as a spec: [spec/rules.md](spec/rules.md)
- A set of JSON test data goes with it (input roster and teams, plus the expected remaining vigor and violation list): [spec/fixtures/](spec/fixtures/)
- Both sides run the same test data, and it's updated together whenever the rules change

## How it differs from other projects

Planners for Endstate Matrix already exist. These are the ones I found. The details come from each project's public page, I haven't tried them all, and they may have been updated since.

| Project | Form | Features I saw |
|---|---|---|
| [WuWa Matrix Planner](https://wuwamatrix.com/) | Web | Owned-character toggle with sequence and weapon tracking, boss resistances, weaknesses and patch history, teams with scores and a target, team recommendations, saved plans, JSON/CSV export |
| [WUWAFLEX](https://wuwaflex.com/teams) | Web | Team planner showing season phase, boss resistances and a suggested Enhancement, an Auto-plan feature, and a wider site with builds and leaderboards |
| [Convene Atlas](https://www.conveneatlas.com/) | Web | Finds the largest set of teams with no shared character from a curated team library, with a vigor toggle. Ranking uses editorial ratings, not simulated damage |
| [wuwa-team-planner](https://github.com/vigorousyd168/wuwa-team-planner) | Open source, local web page | Drag-and-drop teams, per-team notes and scores, the "supports can join 2 teams" check, boss and round comparison, saved in localStorage, Simplified Chinese UI |
| [A planner shared on Dcard](https://www.dcard.tw/f/wutheringwaves/p/261469312) | Web | Traditional Chinese first, synergy-based team suggestions, build-readiness calculation, drag-and-drop, export. I only saw the post summary |
| [TH.GL team builder](https://wuthering.th.gl/zh-TW/team-builder) | Web | Has a Traditional Chinese UI. I only saw it in the site menu and haven't opened it, so its features are unknown |

What this project wants to do differently:

- A desktop installer and a mobile app: the ones above looked like web pages or a local web page, and I didn't see an installer or an app
- A floating window for use while playing: I didn't see this in the projects above
- Data that follows the version: it reads nanoka's JSON directly (Encore as fallback), including this season's vigor allowances. I can't tell how the other projects update their data
- Traditional Chinese, Simplified Chinese, and English, with data kept locally
- Open source under AGPL-3.0

Where it falls short of them for now:

- No team recommendations or scoring. v0.1 is only layout simulation, and the projects above already have recommendations and scores, so that comes later here
- There is no usable version yet

If you need a working planner today, any of the ones above is more complete than this.

## FAQ

**Does it upload my roster?**
Not by default. Your roster and teams are saved locally, and the only network use is fetching the current season data. If sharing is added later, only the team you choose to share is uploaded, with no account needed, and your list of owned characters is never uploaded.

**Can I get banned for using it?**
The tool doesn't connect to the game and doesn't read game files or memory. It only reads public data. I can't speak for how the publisher treats third-party tools, so judge that yourself. I also haven't checked the floating window on top of the game.

**Is there an iOS version?**
Maybe. iOS doesn't allow overlays, and publishing needs a paid developer account, so it comes after Android.

**The data looks wrong or outdated.**
Open an issue with the season ID (the ID shown on the nanoka page) and what's off.

**Vigor doesn't match the game.**
Please open an issue, ideally with a screenshot of the in-game character select screen. This is the part that most needs checking right now.

## Development

The Windows installer and web version need [Node.js](https://nodejs.org), [Rust](https://www.rust-lang.org/tools/install), and WebView2 (built into Windows 11). See the [Tauri docs](https://tauri.app/start/prerequisites/) for the full prerequisites.

```bash
git clone https://github.com/AixLnyt/wuwa-matrix-planner.git
cd wuwa-matrix-planner
npm install
npm run tauri dev     # development
npm run tauri build   # build the exe
```

Build steps for the Android app (Flutter) will be added here once development starts.

## Contributing

Issues and PRs are welcome. Reporting data problems, checking rules, and adding translations all help. See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## Changelog

See [CHANGELOG.en.md](CHANGELOG.en.md).

## Data sources and credits

- [nanoka.cc](https://nanoka.cc) (primary)
- [encore.moe](https://encore.moe) (fallback)
- [TH.GL](https://wuthering.th.gl/zh-TW) (reference for Traditional Chinese terms)

Character portraits and icons belong to Kuro Games.

## Disclaimer and license

This is a fan-made, unofficial tool and is not affiliated with Kuro Games. Wuthering Waves and its characters and artwork belong to Kuro Games.

Licensed under [AGPL-3.0](LICENSE).
