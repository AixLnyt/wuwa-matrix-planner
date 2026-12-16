export type Mode = "stability" | "singularity";

export interface Season {
  mode: Mode;
  /** 隊數上限，0 代表不限 */
  teamLimit: number;
  enhancementIds: string[];
}

export interface Character {
  id: string;
  /** 這一期的疲勞值額度 */
  vigor: number;
}

export interface Team {
  enhancementId: string | null;
  members: string[];
}

export interface EvaluateInput {
  season: Season;
  characters: Character[];
  /** 省略時視為全部角色都擁有 */
  roster?: { owned: string[] };
  /** 順序就是出戰順序 */
  teams: Team[];
}

export type ViolationCode =
  | "TEAM_LIMIT_EXCEEDED"
  | "TEAM_SIZE"
  | "DUPLICATE_IN_TEAM"
  | "UNKNOWN_CHARACTER"
  | "NOT_OWNED"
  | "VIGOR_EXCEEDED"
  | "NO_ENHANCEMENT"
  | "UNKNOWN_ENHANCEMENT";

export interface Violation {
  code: ViolationCode;
  severity: "error" | "warning";
  teamIndex: number;
  characterId: string | null;
}

export interface EvaluateResult {
  /** 剩餘額度，可以是負數 */
  remaining: Record<string, number>;
  violations: Violation[];
}
