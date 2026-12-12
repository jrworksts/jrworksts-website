"""JRWorks SAM.gov intake job (Render cron). Official public Opportunities API v2 only.
Reads SAM_API_KEY from the environment. Prints one 'SAM_NOTICE {json}' log line per active
matching notice and a final 'SAM_INTAKE_DONE {json}' summary line. Never writes anywhere else."""
import json, os, sys, time, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

API = "https://api.sam.gov/opportunities/v2/search"
DIRECT = ["541810", "541820", "541613", "541511", "541512", "519130", "516210", "519290",
          "541430", "541890", "541910"]
KEYWORDS = ["advertising", "website", "accessibility remediation", "video production"]
# Supply/resale lane (owner, Dec 11, 2026): small product buys JRWorks can quote from a supplier
# and resell with a markup. Searched only with small-business / HUBZone set-asides to stay small.
SUPPLY = ["423430", "334111", "334118", "423410", "423690", "334310", "424120", "513210", "511210"]
SUPPLY_SET_ASIDES = ("SBA", "HZC")
LOOKBACK_DAYS = int(os.environ.get("SAM_LOOKBACK_DAYS", "90"))


def searches():
    for n in DIRECT:
        yield {"ncode": n}, f"naics:{n}"
        for sa in ("SBA", "SBP"):
            yield {"ncode": n, "typeOfSetAside": sa}, f"naics:{n}+{sa}"
    for sa in ("HZC", "HZS"):
        yield {"typeOfSetAside": sa}, f"setaside:{sa}"
    for k in KEYWORDS:
        yield {"title": k}, f"keyword:{k}"
        for sa in ("SBA", "SBP"):
            yield {"title": k, "typeOfSetAside": sa}, f"keyword:{k}+{sa}"
    for n in SUPPLY:
        for sa in SUPPLY_SET_ASIDES:
            yield {"ncode": n, "typeOfSetAside": sa}, f"supply:{n}+{sa}"


def fetch(params, key, opener=urllib.request.urlopen):
    out, offset = [], 0
    while True:
        q = dict(params, api_key=key, limit=1000, offset=offset)
        with opener(API + "?" + urllib.parse.urlencode(q), timeout=60) as r:
            data = json.load(r)
        rows = data.get("opportunitiesData") or []
        out += rows
        total = int(data.get("totalRecords") or 0)
        offset += len(rows)
        if not rows or offset >= total:
            return out
        time.sleep(1)


def slim(o, query):
    pop = o.get("placeOfPerformance") or {}
    return {
        "noticeId": o.get("noticeId"), "title": o.get("title"),
        "solicitationNumber": o.get("solicitationNumber"), "agency": o.get("fullParentPathName"),
        "type": o.get("type"), "baseType": o.get("baseType"), "setAside": o.get("typeOfSetAside"),
        "setAsideDescription": o.get("typeOfSetAsideDescription"), "naics": o.get("naicsCode"),
        "postedDate": o.get("postedDate"), "responseDeadLine": o.get("responseDeadLine"),
        "state": (pop.get("state") or {}).get("code"),
        "url": f"https://sam.gov/opp/{o.get('noticeId')}/view", "queries": [query],
        "lane": lane_of([query]),
    }


def lane_of(queries):
    """'supply' only when every query that found the notice is a supply query."""
    return "supply" if queries and all(q.startswith("supply:") for q in queries) else "services"


def is_open(o, now):
    if str(o.get("active", "Yes")).lower() != "yes":
        return False
    dl = o.get("responseDeadLine")
    if not dl:
        return True  # sources sought etc. without a deadline
    try:
        d = datetime.fromisoformat(dl.replace("Z", "+00:00"))
        if d.tzinfo is None:
            d = d.replace(tzinfo=timezone.utc)
        return d > now
    except ValueError:
        return True


def run(key, now=None, opener=urllib.request.urlopen, sleep=time.sleep):
    now = now or datetime.now(timezone.utc)
    window = {"postedFrom": (now - timedelta(days=LOOKBACK_DAYS)).strftime("%m/%d/%Y"),
              "postedTo": now.strftime("%m/%d/%Y")}
    found, errors, calls = {}, [], 0
    for params, label in searches():
        try:
            rows = fetch(dict(params, **window), key, opener)
            calls += 1
        except Exception as e:  # keep going; report the failure
            errors.append({"query": label, "error": str(e)[:200]})
            continue
        for o in rows:
            if not is_open(o, now):
                continue
            nid = o.get("noticeId")
            if nid in found:
                if label not in found[nid]["queries"]:
                    found[nid]["queries"].append(label)
                    found[nid]["lane"] = lane_of(found[nid]["queries"])
            else:
                found[nid] = slim(o, label)
        sleep(1)
    return list(found.values()), errors, calls


def main():
    key = os.environ.get("SAM_API_KEY", "").strip()
    stamp = datetime.now(timezone.utc).isoformat()
    if not key:
        print("SAM_INTAKE_DONE " + json.dumps({"status": "unavailable", "reason": "SAM_API_KEY not set", "runAt": stamp}))
        return 0
    notices, errors, calls = run(key)
    for n in notices:
        print("SAM_NOTICE " + json.dumps(n), flush=True)
    status = "ok" if not errors else ("partial" if calls else "failed")
    print("SAM_INTAKE_DONE " + json.dumps({"status": status, "runAt": stamp, "notices": len(notices),
                                            "calls": calls, "errors": errors}), flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
