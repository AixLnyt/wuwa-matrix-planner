import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { indexUrl, loadStages, manifestUrl, memoryCache, stageUrl } from "../src/index";
import type { FetchJson, StageIndex } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const load = (path: string): unknown => JSON.parse(readFileSync(resolve(here, "../../spec/fixtures", path), "utf-8"));

const stageFx = load("stage.cases.json") as { versionOrder: string[]; index: StageIndex };
const manifest = load("nanoka/manifest.sample.json");
const s17 = load("nanoka/stage-17.sample.json");
const s18 = load("nanoka/stage-18.sample.json");
const s19 = load("nanoka/stage-19.sample.json");

const LATEST = "4.0.0+2";
const url = {
  manifest: manifestUrl(),
  index: indexUrl(LATEST),
  live17: stageUrl("3.8", "zh", "17"),
  live18: stageUrl("3.8", "zh", "18"),
  latest17: stageUrl(LATEST, "zh", "17"),
  latest19: stageUrl(LATEST, "zh", "19"),
  latest20: stageUrl(LATEST, "zh", "20"),
};

function fakeFetch(routes: Record<string, unknown>, calls: string[] = []): FetchJson {
  return async (u) => {
    calls.push(u);
    if (!(u in routes)) throw new Error(`404 ${u}`);
    return routes[u];
  };
}

const baseRoutes = (): Record<string, unknown> => ({
  [url.manifest]: manifest,
  [url.index]: stageFx.index,
  [url.live17]: s17,
  [url.live18]: s18,
  [url.latest19]: s19,
});

describe("loadStages", () => {
  it("當期用 live 路徑、下一期用 latest，並整理成固定格式", async () => {
    const calls: string[] = [];
    const r = await loadStages({ fetchJson: fakeFetch(baseRoutes(), calls), versionOrder: stageFx.versionOrder });

    expect(r.live).toBe("3.8");
    expect(r.latest).toBe(LATEST);

    const cur = r.current;
    expect(cur?.cycleId).toBe(9);
    expect(cur?.ordinal).toBe(4);
    expect(cur?.version).toBe("3.8");
    expect(calls).toContain(url.live17);
    expect(calls).not.toContain(url.latest17);

    const stab = cur?.modes.stability;
    expect(stab?.teamLimit).toBe(3);
    expect(stab?.sourceVersion).toBe("3.8");
    expect(stab?.cycleName).toBe("S2第四阶段");
    expect(stab?.extraVigorIds).toEqual(["r1"]);
    expect(stab?.enhancements.map((e) => e.id)).toEqual(["41", "42"]);
    expect(stab?.enhancements[0]?.description).toBe("造成伤害提升10%，持续5秒。");
    expect(stab?.enhancements[1]?.description).toBe("受到伤害降低20%。");
    expect(stab?.waves.map((w) => w.name)).toEqual(["测试怪甲", "测试怪乙"]);
    expect(stab?.waves[0]?.resistances).toEqual(["气动抗性"]);

    const sing = cur?.modes.singularity;
    expect(sing?.teamLimit).toBe(0);
    expect(sing?.waves.map((w) => `${w.round}-${w.wave}`)).toEqual(["1-1", "1-2", "1-5", "2-6"]);
    expect(sing?.waves[2]?.resistances).toEqual([]);

    const nxt = r.next;
    expect(nxt?.cycleId).toBe(10);
    expect(nxt?.hasSeason).toBe(false);
    expect(nxt?.ordinal).toBeNull();
    expect(nxt?.version).toBe(LATEST);
    expect(nxt?.modes.stability?.sourceVersion).toBe(LATEST);
    expect(nxt?.modes.stability?.extraVigorIds).toEqual([]);
    // 20 號沒有資料，只影響那一份
    expect(nxt?.modes.singularity).toBeUndefined();
    expect(r.errors.some((e) => e.includes(url.latest20))).toBe(true);
  });

  it("live 路徑抓不到時退回 latest", async () => {
    const routes = baseRoutes();
    delete routes[url.live17];
    routes[url.latest17] = s17;
    const calls: string[] = [];
    const r = await loadStages({ fetchJson: fakeFetch(routes, calls), versionOrder: stageFx.versionOrder });

    expect(r.current?.modes.stability?.sourceVersion).toBe(LATEST);
    expect(r.current?.modes.singularity?.sourceVersion).toBe("3.8");
    expect(calls).toContain(url.live17);
    expect(calls).toContain(url.latest17);
  });

  it("離線時用過期的快取", async () => {
    const cache = memoryCache();
    let t = 0;
    const first = await loadStages({ fetchJson: fakeFetch(baseRoutes()), versionOrder: stageFx.versionOrder, cache, now: () => t });
    expect(first.current?.modes.stability).toBeDefined();

    t = 60 * 60 * 1000; // 一小時後，已超過預設的 10 分鐘
    const offline: FetchJson = async () => {
      throw new Error("offline");
    };
    const second = await loadStages({ fetchJson: offline, versionOrder: stageFx.versionOrder, cache, now: () => t });
    expect(second.current?.modes.stability?.teamLimit).toBe(3);
    expect(second.current?.cycleId).toBe(9);
  });

  it("快取還沒過期時不會再去抓", async () => {
    const cache = memoryCache();
    const calls: string[] = [];
    const routes = { ...baseRoutes(), [url.latest20]: s19 }; // 每個檔案都抓得到，才能看出快取有沒有生效
    await loadStages({ fetchJson: fakeFetch(routes, calls), versionOrder: stageFx.versionOrder, cache, now: () => 0 });
    const firstCount = calls.length;
    await loadStages({ fetchJson: fakeFetch(routes, calls), versionOrder: stageFx.versionOrder, cache, now: () => 1000 });
    expect(calls.length).toBe(firstCount);
  });

  it("抓不到的檔案不會被快取，下次還會再試", async () => {
    const cache = memoryCache();
    const calls: string[] = [];
    await loadStages({ fetchJson: fakeFetch(baseRoutes(), calls), versionOrder: stageFx.versionOrder, cache, now: () => 0 });
    const missing = () => calls.filter((c) => c === url.latest20).length;
    expect(missing()).toBe(1);
    await loadStages({ fetchJson: fakeFetch(baseRoutes(), calls), versionOrder: stageFx.versionOrder, cache, now: () => 1000 });
    expect(missing()).toBe(2);
  });

  it("沒有快取又連不上 manifest 時丟出錯誤", async () => {
    const offline: FetchJson = async () => {
      throw new Error("offline");
    };
    await expect(loadStages({ fetchJson: offline, versionOrder: stageFx.versionOrder })).rejects.toThrow("offline");
  });
});
