import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { buildVigor, evaluate, parseExtraVigor, renderText, resolveStage } from "../src/index";
import type { Character, Roles, Season, StageIndex, Team } from "../src/index";

const here = dirname(fileURLToPath(import.meta.url));
const specDir = resolve(here, "../../spec");
const load = <T>(path: string): T => JSON.parse(readFileSync(resolve(specDir, path), "utf-8")) as T;

interface VigorFixture {
  season: Season;
  characters: Character[];
  cases: {
    id: string;
    input: { season?: Partial<Season>; roster?: { owned: string[] }; teams: Team[] };
    expected: ReturnType<typeof evaluate>;
  }[];
}
interface TextFixture {
  cases: { id: string; desc: string; param: string[]; expected: string }[];
}
interface StageFixture {
  latest: string;
  versionOrder: string[];
  index: StageIndex;
  cases: { id: string; live: string; expected: ReturnType<typeof resolveStage> }[];
}
interface ExtraFixture {
  cases: { id: string; input: { seasonTag: string; ordinal: number; roles: Roles }; expected: string[] }[];
}
interface BuildFixture {
  cases: {
    id: string;
    input: { characterIds: string[]; healerIds: string[]; extraIds: string[]; overrides?: Record<string, number> };
    expected: Record<string, number>;
  }[];
}
interface HealersFile {
  vigor: number;
  healers: { id: string; zh: string; en: string; source: string }[];
}

describe("疲勞值與隊伍檢查（spec/fixtures/vigor.cases.json）", () => {
  const fx = load<VigorFixture>("fixtures/vigor.cases.json");
  it.each(fx.cases)("$id", (c) => {
    const result = evaluate({
      season: { ...fx.season, ...c.input.season },
      characters: fx.characters,
      roster: c.input.roster,
      teams: c.input.teams,
    });
    expect(result).toEqual(c.expected);
  });
});

describe("說明文字處理（spec/fixtures/text.cases.json）", () => {
  const fx = load<TextFixture>("fixtures/text.cases.json");
  it.each(fx.cases)("$id", (c) => {
    expect(renderText(c.desc, c.param)).toBe(c.expected);
  });
});

describe("選出當期（spec/fixtures/stage.cases.json）", () => {
  const fx = load<StageFixture>("fixtures/stage.cases.json");
  it.each(fx.cases)("$id", (c) => {
    expect(resolveStage({ versionOrder: fx.versionOrder, index: fx.index, live: c.live, latest: fx.latest })).toEqual(c.expected);
  });
});

describe("階段限定額外疲勞值（spec/fixtures/extra-vigor.cases.json）", () => {
  const fx = load<ExtraFixture>("fixtures/extra-vigor.cases.json");
  it.each(fx.cases)("$id", (c) => {
    expect(parseExtraVigor(c.input.roles, c.input.seasonTag, c.input.ordinal)).toEqual(c.expected);
  });
});

describe("額度組合（spec/fixtures/vigor-build.cases.json）", () => {
  const fx = load<BuildFixture>("fixtures/vigor-build.cases.json");
  it.each(fx.cases)("$id", (c) => {
    const built = buildVigor(c.input);
    expect(Object.fromEntries(built.map((x) => [x.id, x.vigor]))).toEqual(c.expected);
  });
});

describe("治療角色清單（spec/data/healers.json）", () => {
  const data = load<HealersFile>("data/healers.json");
  it("ID 不重複，額度是 2", () => {
    const ids = data.healers.map((h) => h.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(data.vigor).toBe(2);
  });
  it("套進額度組合後，清單裡每個角色都是 2 點", () => {
    const ids = data.healers.map((h) => h.id);
    const built = buildVigor({ characterIds: [...ids, "other"], healerIds: ids, extraIds: [] });
    expect(built.filter((c) => ids.includes(c.id)).every((c) => c.vigor === 2)).toBe(true);
    expect(built.find((c) => c.id === "other")?.vigor).toBe(1);
  });
});
