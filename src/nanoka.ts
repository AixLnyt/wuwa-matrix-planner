import { renderText } from "./text";
import { resolveStage } from "./stage";
import type { ModeIds, StageIndex } from "./stage";
import { parseExtraVigor } from "./vigor";
import type { Roles } from "./vigor";
import type { Mode } from "./types";

export const NANOKA_BASE = "https://static.nanoka.cc";

// 版本號裡的「+」照原樣寫在網址裡，不要編碼成空白
export const manifestUrl = (base = NANOKA_BASE): string => `${base}/manifest.json`;
export const indexUrl = (version: string, base = NANOKA_BASE): string => `${base}/ww/${version}/newtower.json`;
export const stageUrl = (version: string, lang: string, id: string, base = NANOKA_BASE): string =>
  `${base}/ww/${version}/${lang}/newtower/${id}.json`;

// ---------- nanoka 的原始格式（只列用得到的欄位），見 spec/nanoka-data.md ----------

export interface Manifest {
  ww: { latest: string; live: string; available?: string[] };
}

export interface RawStageFile {
  id: number;
  name: string;
  team_limit: number;
  buffs: Record<string, { name: string; desc: string; param: string[] }>;
  waves: Record<string, { id: number; name: string; round: number; wave: number; monster_level: number; tag: Record<string, { name: string }> }>;
  roles: Roles;
  cycle: { id: number; name: string };
  season?: { id: number; name: string; tag: string };
}

// ---------- 整理後的格式 ----------

export interface Enhancement {
  id: string;
  name: string;
  /** 已經換上參數、移除標籤的說明文字 */
  description: string;
}

export interface Wave {
  id: string;
  round: number;
  wave: number;
  name: string;
  level: number;
  /** 抗性名稱，例如「气动抗性」，矩陣奇藏這種沒有抗性的是空陣列 */
  resistances: string[];
}

export interface StageData {
  mode: Mode;
  /** 資料 ID，例如 "18" */
  entryId: string;
  /** 實際抓資料用的版本 */
  sourceVersion: string;
  cycleId: number;
  cycleName: string;
  seasonId: number | null;
  seasonTag: string | null;
  seasonName: string | null;
  /** 賽季裡的第幾階段，還沒有賽季資訊時是 null */
  ordinal: number | null;
  /** 0 代表不限 */
  teamLimit: number;
  enhancements: Enhancement[];
  waves: Wave[];
  /** 當期的危機特勤，額度 +1 */
  extraVigorIds: string[];
}

export function normalizeStage(raw: RawStageFile, ctx: { mode: Mode; entryId: string; sourceVersion: string; ordinal: number | null }): StageData {
  const seasonTag = raw.season?.tag ?? null;
  const extraVigorIds = seasonTag !== null && ctx.ordinal !== null ? parseExtraVigor(raw.roles, seasonTag, ctx.ordinal) : [];

  const enhancements = Object.entries(raw.buffs)
    .map(([id, b]) => ({ id, name: b.name, description: renderText(b.desc, b.param) }))
    .sort((a, b) => Number(a.id) - Number(b.id));

  const waves = Object.entries(raw.waves)
    .map(([id, w]) => ({
      id,
      round: w.round,
      wave: w.wave,
      name: w.name,
      level: w.monster_level,
      resistances: Object.values(w.tag).map((t) => t.name),
    }))
    .sort((a, b) => a.round - b.round || a.wave - b.wave);

  return {
    mode: ctx.mode,
    entryId: ctx.entryId,
    sourceVersion: ctx.sourceVersion,
    cycleId: raw.cycle.id,
    cycleName: raw.cycle.name,
    seasonId: raw.season?.id ?? null,
    seasonTag,
    seasonName: raw.season?.name ?? null,
    ordinal: ctx.ordinal,
    teamLimit: raw.team_limit,
    enhancements,
    waves,
    extraVigorIds,
  };
}

// ---------- 抓取與快取 ----------

/** 失敗（非 200、斷線）要丟出錯誤 */
export type FetchJson = (url: string) => Promise<unknown>;

export const defaultFetchJson: FetchJson = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
};

export interface CacheEntry {
  value: unknown;
  fetchedAt: number;
}
export interface JsonCache {
  get(key: string): Promise<CacheEntry | undefined>;
  set(key: string, entry: CacheEntry): Promise<void>;
}
export function memoryCache(): JsonCache {
  const map = new Map<string, CacheEntry>();
  return {
    get: async (key) => map.get(key),
    set: async (key, entry) => {
      map.set(key, entry);
    },
  };
}

export interface LoadOptions {
  fetchJson?: FetchJson;
  /** 手動維護的有序版本清單，見 spec/nanoka-data.md */
  versionOrder: string[];
  lang?: string;
  cache?: JsonCache;
  /** 快取多久內直接用，預設 10 分鐘。對方的 cache-control 是 120 秒 */
  ttlMs?: number;
  now?: () => number;
  baseUrl?: string;
}

export interface StageBundle {
  cycleId: number;
  seasonId: number | null;
  ordinal: number | null;
  hasSeason: boolean;
  /** 預期的版本：當期是 live，下一期是 latest */
  version: string;
  modes: Partial<Record<Mode, StageData>>;
}

export interface LoadResult {
  live: string;
  latest: string;
  current: StageBundle | null;
  next: StageBundle | null;
  /** 抓不到的檔案，不影響其他部分 */
  errors: string[];
}

const MODES: Mode[] = ["stability", "singularity"];
const message = (e: unknown): string => (e instanceof Error ? e.message : String(e));

/**
 * 依 manifest 的 live 決定當期，當期用 live 版本的路徑抓（抓不到退回 latest），下一期用 latest。
 * 網路失敗時，有快取就用快取（即使過期），沒有快取才丟出錯誤。
 */
export async function loadStages(opts: LoadOptions): Promise<LoadResult> {
  const fetchJson = opts.fetchJson ?? defaultFetchJson;
  const lang = opts.lang ?? "zh";
  const ttl = opts.ttlMs ?? 10 * 60 * 1000;
  const cache = opts.cache ?? memoryCache();
  const now = opts.now ?? Date.now;
  const base = opts.baseUrl ?? NANOKA_BASE;
  const errors: string[] = [];

  async function getJson(url: string): Promise<unknown> {
    const hit = await cache.get(url);
    if (hit && now() - hit.fetchedAt < ttl) return hit.value;
    try {
      const value = await fetchJson(url);
      await cache.set(url, { value, fetchedAt: now() });
      return value;
    } catch (e) {
      if (hit) return hit.value;
      throw e;
    }
  }

  const manifest = (await getJson(manifestUrl(base))) as Manifest;
  const { live, latest } = manifest.ww;
  const index = (await getJson(indexUrl(latest, base))) as StageIndex;
  const stage = resolveStage({ versionOrder: opts.versionOrder, index, live, latest });

  async function loadModes(ids: ModeIds, ordinal: number | null, versions: string[]): Promise<Partial<Record<Mode, StageData>>> {
    const modes: Partial<Record<Mode, StageData>> = {};
    for (const mode of MODES) {
      const id = ids[mode];
      if (!id) continue;
      for (const version of versions) {
        try {
          const raw = (await getJson(stageUrl(version, lang, id, base))) as RawStageFile;
          modes[mode] = normalizeStage(raw, { mode, entryId: id, sourceVersion: version, ordinal });
          break;
        } catch (e) {
          errors.push(`${version}/${id}: ${message(e)}`);
        }
      }
    }
    return modes;
  }

  let current: StageBundle | null = null;
  let next: StageBundle | null = null;

  if (stage.current) {
    const c = stage.current;
    const versions = [...new Set([live, latest])];
    current = { cycleId: c.cycleId, seasonId: c.seasonId, ordinal: c.ordinal, hasSeason: true, version: c.version, modes: await loadModes(c.ids, c.ordinal, versions) };
  }
  if (stage.next) {
    const n = stage.next;
    next = { cycleId: n.cycleId, seasonId: null, ordinal: n.ordinal, hasSeason: n.hasSeason, version: n.version, modes: await loadModes(n.ids, n.ordinal, [latest]) };
  }
  return { live, latest, current, next, errors };
}
