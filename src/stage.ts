import type { Mode } from "./types";

export interface IndexEntry {
  name: { en: string };
  cycle: { id: number };
  season?: { id: number; start_version_id: string; end_version_id: string };
}

/** newtower.json：key 是資料 ID */
export type StageIndex = Record<string, IndexEntry>;
export type ModeIds = Partial<Record<Mode, string>>;

export interface StageCurrent {
  seasonId: number;
  cycleId: number;
  /** 賽季裡的第幾階段，從 1 開始 */
  ordinal: number;
  ids: ModeIds;
  /** 抓資料用的版本：當期用 live */
  version: string;
}

export interface StageNext {
  cycleId: number;
  hasSeason: boolean;
  /** 賽季裡的第幾階段；還沒有賽季資訊時是 null */
  ordinal: number | null;
  ids: ModeIds;
  /** 下一期用 latest */
  version: string;
}

export interface StageResult {
  current: StageCurrent | null;
  next: StageNext | null;
}

const MODE_BY_NAME: Record<string, Mode> = {
  "Stability Accords": "stability",
  "Singularity Expansion": "singularity",
};

/**
 * 選出當期與下一期，做法見 spec/nanoka-data.md 的「選出當期」。
 * versionOrder 是手動維護的有序版本清單，因為 3.8 的下一版是 4.0，不能用數字加一推算。
 */
export function resolveStage(opts: { versionOrder: string[]; index: StageIndex; live: string; latest: string }): StageResult {
  const { versionOrder, index, live, latest } = opts;
  const none: StageResult = { current: null, next: null };
  const liveAt = versionOrder.indexOf(live);
  if (liveAt < 0) return none;

  const seasons = new Map<number, { start: string; end: string; cycles: Set<number> }>();
  const byCycle = new Map<number, ModeIds>();
  const cycleHasSeason = new Map<number, boolean>();

  for (const [entryId, e] of Object.entries(index)) {
    const mode = MODE_BY_NAME[e.name.en];
    if (!mode) continue;
    const cid = e.cycle.id;
    byCycle.set(cid, { ...(byCycle.get(cid) ?? {}), [mode]: entryId });
    cycleHasSeason.set(cid, (cycleHasSeason.get(cid) ?? false) || Boolean(e.season));
    if (e.season) {
      const s = seasons.get(e.season.id) ?? { start: e.season.start_version_id, end: e.season.end_version_id, cycles: new Set<number>() };
      s.cycles.add(cid);
      seasons.set(e.season.id, s);
    }
  }

  for (const [seasonId, s] of seasons) {
    const startAt = versionOrder.indexOf(s.start);
    const endAt = versionOrder.indexOf(s.end);
    if (startAt < 0 || endAt < 0 || liveAt < startAt || liveAt > endAt) continue;

    const cycles = [...s.cycles].sort((a, b) => a - b);
    // 期數要等於起迄之間的版本數，不一樣就放棄，不猜
    if (cycles.length !== endAt - startAt + 1) return none;

    const cycleId = cycles[liveAt - startAt];
    if (cycleId === undefined) return none;

    const ordinalOf = new Map<number, number>();
    for (const other of seasons.values()) {
      [...other.cycles].sort((a, b) => a - b).forEach((c, i) => ordinalOf.set(c, i + 1));
    }

    const later = [...byCycle.keys()].filter((c) => c > cycleId);
    let next: StageNext | null = null;
    if (later.length > 0) {
      const n = Math.min(...later);
      next = { cycleId: n, hasSeason: cycleHasSeason.get(n) ?? false, ordinal: ordinalOf.get(n) ?? null, ids: byCycle.get(n) ?? {}, version: latest };
    }
    return { current: { seasonId, cycleId, ordinal: liveAt - startAt + 1, ids: byCycle.get(cycleId) ?? {}, version: live }, next };
  }
  return none;
}
