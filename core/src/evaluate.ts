import type { EvaluateInput, EvaluateResult, Violation, ViolationCode } from "./types";

const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** 規則見 spec/rules.md。違規只用來提示，不阻擋操作。 */
export function evaluate(input: EvaluateInput): EvaluateResult {
  const { season, characters, teams } = input;
  const allowance = new Map(characters.map((c) => [c.id, c.vigor] as const));
  const owned = input.roster ? new Set(input.roster.owned) : new Set(allowance.keys());
  const used = new Map<string, number>();
  const violations: Violation[] = [];

  const add = (code: ViolationCode, severity: Violation["severity"], teamIndex: number, characterId: string | null = null) => {
    violations.push({ code, severity, teamIndex, characterId });
  };

  if (season.teamLimit > 0) {
    for (let i = season.teamLimit; i < teams.length; i++) add("TEAM_LIMIT_EXCEEDED", "error", i);
  }

  teams.forEach((team, i) => {
    if (team.members.length !== 3) add("TEAM_SIZE", "error", i);

    const seen = new Set<string>();
    for (const m of team.members) {
      if (seen.has(m)) {
        add("DUPLICATE_IN_TEAM", "error", i, m);
        continue;
      }
      seen.add(m);

      const limit = allowance.get(m);
      if (limit === undefined) {
        add("UNKNOWN_CHARACTER", "error", i, m);
        continue;
      }
      if (!owned.has(m)) add("NOT_OWNED", "error", i, m);

      const count = (used.get(m) ?? 0) + 1;
      used.set(m, count);
      if (count > limit) add("VIGOR_EXCEEDED", "error", i, m);
    }

    const enh = team.enhancementId;
    if (enh === null) add("NO_ENHANCEMENT", "warning", i);
    else if (!season.enhancementIds.includes(enh)) add("UNKNOWN_ENHANCEMENT", "error", i);
  });

  violations.sort(
    (a, b) => a.teamIndex - b.teamIndex || cmp(a.code, b.code) || cmp(a.characterId ?? "", b.characterId ?? ""),
  );

  const remaining: Record<string, number> = {};
  for (const c of characters) remaining[c.id] = c.vigor - (used.get(c.id) ?? 0);
  return { remaining, violations };
}
