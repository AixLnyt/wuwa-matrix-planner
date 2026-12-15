"""用規格寫成的參考實作，驗證 fixtures 本身沒有矛盾。

執行：python spec/check_fixtures.py
這不是產品程式碼。TypeScript 與 Dart 的實作要各自通過同一份 fixtures。
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent


def evaluate(base, case_input):
    season = {**base["season"], **case_input.get("season", {})}
    chars = {c["id"]: c for c in base["characters"]}
    allowance = {i: c["vigor"] for i, c in chars.items()}
    owned = set(case_input.get("roster", {}).get("owned", chars.keys()))
    used = {}
    teams = case_input["teams"]
    violations = []

    def add(code, severity, team_index, char=None):
        violations.append({"code": code, "severity": severity, "teamIndex": team_index, "characterId": char})

    limit = season.get("teamLimit", 0)
    if limit > 0:
        for i in range(limit, len(teams)):
            add("TEAM_LIMIT_EXCEEDED", "error", i)

    for i, t in enumerate(teams):
        members = t["members"]
        if len(members) != 3:
            add("TEAM_SIZE", "error", i)
        seen = set()
        for m in members:
            if m in seen:
                add("DUPLICATE_IN_TEAM", "error", i, m)
                continue
            seen.add(m)
            if m not in chars:
                add("UNKNOWN_CHARACTER", "error", i, m)
                continue
            if m not in owned:
                add("NOT_OWNED", "error", i, m)
            used[m] = used.get(m, 0) + 1
            if used[m] > allowance[m]:
                add("VIGOR_EXCEEDED", "error", i, m)
        enh = t.get("enhancementId")
        if enh is None:
            add("NO_ENHANCEMENT", "warning", i)
        elif enh not in season["enhancementIds"]:
            add("UNKNOWN_ENHANCEMENT", "error", i)

    violations.sort(key=lambda x: (x["teamIndex"], x["code"], x["characterId"] or ""))
    remaining = {i: allowance[i] - used.get(i, 0) for i in chars}
    return {"remaining": remaining, "violations": violations}


def render_text(desc, params):
    def sub(m):
        n = int(m.group(1))
        return str(params[n]) if n < len(params) else m.group(0)

    text = re.sub(r"\{(\d+)\}", sub, desc)
    return re.sub(r"</?[A-Za-z][^<>]*>", "", text)


def resolve_stage(base, live):
    order = base["versionOrder"]
    if live not in order:
        return {"current": None, "next": None}
    li = order.index(live)
    seasons, by_cycle, cycle_has_season = {}, {}, {}
    for entry_id, e in base["index"].items():
        cid = e["cycle"]["id"]
        mode = "stability" if e["name"]["en"] == "Stability Accords" else "singularity"
        by_cycle.setdefault(cid, {})[mode] = entry_id
        s = e.get("season")
        cycle_has_season[cid] = cycle_has_season.get(cid, False) or bool(s)
        if s:
            seasons.setdefault(s["id"], {"start": s["start_version_id"], "end": s["end_version_id"], "cycles": set()})["cycles"].add(cid)
    for sid, s in seasons.items():
        if s["start"] not in order or s["end"] not in order:
            continue
        si, ei = order.index(s["start"]), order.index(s["end"])
        if not si <= li <= ei:
            continue
        cycles = sorted(s["cycles"])
        if len(cycles) != ei - si + 1:
            return {"current": None, "next": None}
        cid = cycles[li - si]
        later = [c for c in by_cycle if c > cid]
        nxt = None
        if later:
            n = min(later)
            nxt = {"cycleId": n, "hasSeason": cycle_has_season[n], "ids": by_cycle[n], "version": base["latest"]}
        return {"current": {"seasonId": sid, "cycleId": cid, "ids": by_cycle[cid], "version": live}, "next": nxt}
    return {"current": None, "next": None}


def parse_extra_vigor(roles, season_tag, ordinal):
    out = []
    for cid, groups in roles.items():
        for g in groups.values():
            text = re.sub(r"</?[A-Za-z][^<>]*>", "", g["desc"])
            if "额外疲劳值" not in text:
                continue
            m = re.search(r"限S(\d+)第(\d+)阶段", text)
            if m and f"S{m.group(1)}" == season_tag and int(m.group(2)) == ordinal:
                out.append(cid)
    return sorted(set(out))


def main():
    failed = 0
    base = json.loads((HERE / "fixtures" / "vigor.cases.json").read_text(encoding="utf-8"))
    for c in base["cases"]:
        got = evaluate(base, c["input"])
        ok = got == c["expected"]
        failed += not ok
        print(("PASS" if ok else "FAIL"), "vigor", c["id"])
        if not ok:
            print("  expected:", json.dumps(c["expected"], ensure_ascii=False))
            print("  got:     ", json.dumps(got, ensure_ascii=False))
    text = json.loads((HERE / "fixtures" / "text.cases.json").read_text(encoding="utf-8"))
    for c in text["cases"]:
        got = render_text(c["desc"], c["param"])
        ok = got == c["expected"]
        failed += not ok
        print(("PASS" if ok else "FAIL"), "text ", c["id"])
        if not ok:
            print("  expected:", repr(c["expected"]), "got:", repr(got))
    stage = json.loads((HERE / "fixtures" / "stage.cases.json").read_text(encoding="utf-8"))
    for c in stage["cases"]:
        got = resolve_stage(stage, c["live"])
        ok = got == c["expected"]
        failed += not ok
        print(("PASS" if ok else "FAIL"), "stage", c["id"])
        if not ok:
            print("  expected:", json.dumps(c["expected"], ensure_ascii=False))
            print("  got:     ", json.dumps(got, ensure_ascii=False))
    extra = json.loads((HERE / "fixtures" / "extra-vigor.cases.json").read_text(encoding="utf-8"))
    for c in extra["cases"]:
        i = c["input"]
        got = parse_extra_vigor(i["roles"], i["seasonTag"], i["ordinal"])
        ok = got == c["expected"]
        failed += not ok
        print(("PASS" if ok else "FAIL"), "extra", c["id"])
        if not ok:
            print("  expected:", c["expected"], "got:", got)
    h = json.loads((HERE / "data" / "healers.json").read_text(encoding="utf-8"))
    ids = [x["id"] for x in h["healers"]]
    ok = (
        len(ids) == len(set(ids))
        and all(i.isdigit() for i in ids)
        and all(x.get("zh") and x.get("en") and x.get("source") for x in h["healers"])
        and h["vigor"] == 2
    )
    failed += not ok
    print(("PASS" if ok else "FAIL"), "data healers.json", len(ids), "healers")
    print("failed:", failed)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
