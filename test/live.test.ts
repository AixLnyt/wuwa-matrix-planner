// 用真實的 nanoka 資料試一次，平常不會跑。
// 執行方式（PowerShell）：
//   $env:LIVE = "1"; npx vitest run test/live
// 其他終端機：LIVE=1 npx vitest run test/live
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadStages } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const versions = (JSON.parse(readFileSync(resolve(here, "../../spec/data/versions.json"), "utf-8")) as { versions: string[] }).versions;

describe.skipIf(!process.env.LIVE)("真實資料（需要網路）", () => {
  it("讀得到當期與下一期", { timeout: 60_000 }, async () => {
    const r = await loadStages({ versionOrder: versions });

    const summarize = (label: string, b: typeof r.current) => {
      if (!b) return `${label}: 無`;
      const modes = Object.values(b.modes)
        .map((m) => `${m.mode} id=${m.entryId} 來源=${m.sourceVersion} 隊數上限=${m.teamLimit} 增幅=${m.enhancements.length} 波次=${m.waves.length} 危機特勤=[${m.extraVigorIds.join(",")}]`)
        .join("\n    ");
      return `${label}: 第 ${b.cycleId} 期，第 ${b.ordinal ?? "?"} 階段，有賽季資訊=${b.hasSeason}\n    ${modes}`;
    };
    console.log(
      [`live=${r.live} latest=${r.latest}`, summarize("當期", r.current), summarize("下一期", r.next), `errors=${JSON.stringify(r.errors)}`].join("\n"),
    );

    expect(r.current).not.toBeNull();
    expect(Object.keys(r.current?.modes ?? {}).length).toBeGreaterThan(0);
  });
});
