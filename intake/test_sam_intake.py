import io, json, sys, os
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(__file__))
import sam_intake as s

NOW = datetime(2026, 12, 1, tzinfo=timezone.utc)

def opener_factory(rows):
    def op(url, timeout=60):
        assert "api_key=K" in url and "postedFrom=09%2F02%2F2026" in url
        return io.BytesIO(json.dumps({"totalRecords": len(rows), "opportunitiesData": rows}).encode())
    return op

def test_filters_and_dedupes():
    rows = [
        {"noticeId": "a", "title": "Ad campaign", "active": "Yes", "responseDeadLine": "2026-12-20T17:00:00-05:00", "naicsCode": "541810"},
        {"noticeId": "b", "title": "Closed", "active": "Yes", "responseDeadLine": "2026-11-20T17:00:00-05:00"},
        {"noticeId": "c", "title": "Inactive", "active": "No"},
        {"noticeId": "d", "title": "Sources sought", "active": "Yes", "responseDeadLine": None},
    ]
    notices, errors, calls = s.run("K", NOW, opener_factory(rows), sleep=lambda x: None)
    ids = sorted(n["noticeId"] for n in notices)
    assert ids == ["a", "d"], ids
    assert not errors and calls == len(list(s.searches()))
    a = [n for n in notices if n["noticeId"] == "a"][0]
    assert a["url"] == "https://sam.gov/opp/a/view" and len(a["queries"]) == calls

def test_errors_reported():
    def bad(url, timeout=60): raise OSError("boom")
    notices, errors, calls = s.run("K", NOW, bad, sleep=lambda x: None)
    assert notices == [] and calls == 0 and len(errors) == len(list(s.searches()))

def test_no_key(capsys=None):
    os.environ.pop("SAM_API_KEY", None)
    buf = io.StringIO(); old = sys.stdout; sys.stdout = buf
    try: s.main()
    finally: sys.stdout = old
    assert '"status": "unavailable"' in buf.getvalue()

def test_supply_lane():
    assert s.lane_of(["supply:423430+SBA"]) == "supply"
    assert s.lane_of(["supply:423430+SBA", "naics:541810"]) == "services"
    labels = [l for _, l in s.searches()]
    assert sum(l.startswith("supply:") for l in labels) == len(s.SUPPLY) * len(s.SUPPLY_SET_ASIDES)

if __name__ == "__main__":
    for f in [test_filters_and_dedupes, test_errors_reported, test_no_key, test_supply_lane]:
        f(); print("ok", f.__name__)
    print("searches per run:", len(list(s.searches())))
