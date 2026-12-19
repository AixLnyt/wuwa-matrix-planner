import type { Character } from "./types";

export interface RoleEnhancement {
  desc: string;
  param: string[];
}
/** newtower 資料裡的 roles：角色 ID → 角色強化 */
export type Roles = Record<string, Record<string, RoleEnhancement>>;

/**
 * 找出當期的「危機特勤」：說明同時含「额外疲劳值」和「限S{n}第{m}阶段」，
 * 而且賽季代號與第幾階段都符合的角色。沒有寫限定階段的不處理。
 */
export function parseExtraVigor(roles: Roles, seasonTag: string, ordinal: number): string[] {
  const out = new Set<string>();
  for (const [characterId, groups] of Object.entries(roles)) {
    for (const g of Object.values(groups)) {
      const text = g.desc.replace(/<\/?[A-Za-z][^<>]*>/g, "");
      if (!text.includes("额外疲劳值")) continue;
      const m = /限S(\d+)第(\d+)阶段/.exec(text);
      if (m && `S${m[1]}` === seasonTag && Number(m[2]) === ordinal) out.add(characterId);
    }
  }
  return [...out].sort();
}

export interface BuildVigorInput {
  characterIds: string[];
  /** 指定的治療角色，額度 2，來源是 spec/data/healers.json */
  healerIds: string[];
  /** 當期的危機特勤，額度 +1 */
  extraIds: string[];
  /** 手動調整，直接指定最後的額度 */
  overrides?: Record<string, number>;
}

/** 額度的疊加順序：預設（治療角色 2、其他 1）→ 當期危機特勤 +1 → 手動調整。見 spec/rules.md。 */
export function buildVigor(input: BuildVigorInput): Character[] {
  const healers = new Set(input.healerIds);
  const extras = new Set(input.extraIds);
  return input.characterIds.map((id) => {
    let vigor = healers.has(id) ? 2 : 1;
    if (extras.has(id)) vigor += 1;
    const manual = input.overrides?.[id];
    if (manual !== undefined) vigor = manual;
    return { id, vigor };
  });
}
