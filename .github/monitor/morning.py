"""Read-only audit. Run on the GitHub runner, independent of deployment."""
from datetime import datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo
import io
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
import zipfile

ORIGIN = "https://kingdomcircuit.com"
REPO = "84lorinw-a11y/kingdom-circuit"
REPORT = Path("morning.json")
SOURCE = Path("source")
GATES = (
    "Verify tests across future calendar dates",
    "Verify current dates counts and all artist next shows",
    "Verify private bookings remain listed with admission labels",
    "Verify Canadian bookings survived the complete build",
    "Preserve published URLs and record real page changes",
    "Audit final publication artifact",
    "Require successful Pages publication",
    "Verify exact published release",
    "Verify published calendar freshness",
)
PRIORITY = ("1k-phew", "cj-emulous", "andy-mineo", "jackie-hill-perry", "egr")


def check(ok, message):
    if not ok:
        raise ValueError(message)


def now():
    return datetime.now(timezone.utc)


def day():
    return now().astimezone(ZoneInfo("America/Los_Angeles")).date().isoformat()


def get(path, raw=False):
    args = ["gh", "api", f"repos/{REPO}/{path}"]
    if raw:
        args.extend(["-H", "Accept: application/vnd.github.raw+json"])
    data = subprocess.check_output(args, timeout=45)
    return data if raw else json.loads(data)


def public(path):
    for attempt in range(3):
        try:
            req = urllib.request.Request(ORIGIN + "/" + path, headers={
                "Cache-Control": "no-cache", "User-Agent": "Kingdom-Circuit-Calendar-Monitor/1.0"})
            with urllib.request.urlopen(req, timeout=25) as response:
                return json.load(response)
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(3)


def release(row):
    sha = row["savedSourceSha"]
    check(re.fullmatch("[0-9a-f]{40}", sha), "Missing saved source SHA")
    return f"{sha}-{int(row['runId'])}-{int(row['attempt'])}"


def validate(row, mode, date):
    check(row.get("mode") == mode and row.get("day") == date, f"Missing {mode} receipt for {date}")
    check(row.get("conclusion") == "success" and row.get("catalogDay") == date,
          f"{mode} run {row.get('runId')} requires review")
    for stage in ("source_save", "build", "deployment", "live", "freshness", "collection"):
        wanted = "skipped" if mode == "dates" and stage == "collection" else "success"
        check(row["stages"].get(stage) == wanted, f"{mode} {stage} did not complete")
    release(row)


def plan(status, deployed, date):
    latest = status["latest"]
    check(latest.get("mode") in ("full", "dates"), "Unexpected latest mode")
    validate(latest, latest["mode"], date)
    selected = {}
    for mode in ("full", "dates"):
        key = f"{mode}:{date}"
        claimed = status["scheduled"].get(key, {})
        row = status["completed"].get(key, {})
        check(claimed.get("runId"), f"Missing scheduled {mode} attempt")
        # A later fully verified collection/build also performs the day's date
        # refresh. Keep the failed overnight attempt in the report, but do not
        # require a redundant date-only deployment merely to clear this audit.
        recovered_dates = (mode == "dates" and row.get("mode") == "dates" and
                           row.get("day") == date and row.get("conclusion") in
                           ("failure", "cancelled", "timed_out", "action_required") and
                           str(row.get("runId", "")).isdigit() and
                           selected["full"].get("conclusion") == "success" and
                           int(selected["full"]["runId"]) > int(row["runId"]))
        # A successful build-only recovery can publish a saved full scan. This
        # selects evidence only; prepare() still requires the original discovery
        # artifact, saved-source ancestry and every gate on the live recovery.
        recovered_full = (mode == "full" and latest["mode"] == "dates" and
                          row.get("mode") == "full" and row.get("day") == date and
                          row.get("attemptedCatalogDay") == date and
                          row.get("conclusion") in ("failure", "cancelled", "timed_out") and
                          row.get("stages", {}).get("collection") == "success" and
                          row.get("stages", {}).get("source_save") == "success" and
                          str(row.get("runId", "")).isdigit() and
                          int(latest["runId"]) > int(row["runId"]))
        if recovered_dates:
            row = selected["full"]
        elif recovered_full:
            release(row)
            row = {**row, "publicationRecoveredBy": release(latest)}
        else:
            validate(row, mode, date)
        selected[mode] = row
    check(str(deployed["run_id"]) == str(latest["runId"]) and
          deployed["conclusion"] == "success" and deployed["stages"] == latest["stages"],
          "Deploy and daily receipts disagree")
    selected["latest"] = latest
    return selected


def audit(row):
    run = int(row["runId"])
    attempt = int(row["attempt"])
    base = f"actions/runs/{run}"
    steps = {s["name"]: s["conclusion"] for j in get(f"{base}/attempts/{attempt}/jobs")["jobs"]
             for s in j["steps"]}
    collection_only = bool(row.get("publicationRecoveredBy"))
    required = ("Verify every collection stage belongs to this pass and current roster",
                "Validate refreshed source before publication", "Save refreshed event data") if collection_only else GATES
    for gate in required:
        check(steps.get(gate) == "success", f"Run {run} missing gate {gate}")
    listing = get(base + "/artifacts?per_page=100")["artifacts"]
    match = [a for a in listing if a["name"] == f"publication-audit-{run}-{attempt}" and not a["expired"]]
    check(len(match) == 1 and match[0]["size_in_bytes"] < 20_000_000, f"Check audit artifact for {run}")
    raw = get(f"actions/artifacts/{int(match[0]['id'])}/zip", raw=True)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        def file(name):
            item, = [i for i in z.infolist() if Path(i.filename).name == name]
            check(item.file_size < 20_000_000, "Unexpected size of " + name)
            return json.loads(z.read(item))
        result = {"release": release(row)}
        if collection_only:
            result["publicationRecoveredBy"] = row["publicationRecoveredBy"]
            result["originalConclusion"] = row["conclusion"]
        else:
            build = file("publication-audit.json")
            live = file("live-publication-audit.json")
            for test in (build, live):
                check(test["status"] in ("pass", "passed") and not test["errors"] and
                      test["releaseId"] == release(row) and test["asOf"] == row["catalogDay"],
                      f"Release artifact failed for run {run}")
            capacity = build["artifactCapacity"]
            check(0 < capacity["bytes"] <= 900_000_000 and not capacity.get("errors"), "Invalid artifact capacity")
            result.update(bytes=capacity["bytes"], shows=build["currentEvents"])
        if row["mode"] == "full":
            receipt = file("discovery-receipt.json")
            check(receipt["status"] in ("complete", "complete_with_limitations") and not receipt["errors"],
                  "Incomplete discovery")
            start = datetime.fromisoformat(receipt["collectionStartedAt"].replace("Z", "+00:00"))
            check(start.astimezone(ZoneInfo("America/Chicago")).date().isoformat() == row["day"],
                  "Collection belongs to a different day")
            result["discovery"] = {k: receipt[k] for k in
                                   ("status", "collectionStartedAt", "artistsExpected", "rosterSha256", "stages")}
        return result


def verify_release(report):
    live = public("publication-manifest.json")
    check(report["day"] == day() == live["asOf"] and report["release"] == live["releaseId"],
          "Publication changed or is stale. Recheck the latest live release.")


def prepare(r):
    head = get("git/ref/heads/main")["object"]["sha"]
    def read(filename):
        return json.loads(get(f"contents/{filename}?ref={head}", raw=True))
    status = read("daily-publication-status.json")
    selected = plan(status, read("live-deploy-status.json"), r["day"])
    r["datesCoveredByFull"] = selected["dates"]["mode"] == "full"
    r["fullPublicationRecovered"] = bool(selected["full"].get("publicationRecoveredBy"))
    if r["datesCoveredByFull"]:
        original = status["completed"]["dates:" + r["day"]]
        r["originalDatesAttempt"] = {k: original[k] for k in ("runId", "conclusion", "day", "mode")}
    r["release"] = release(selected["latest"])
    r["claims"] = {mode: status["scheduled"][mode + ":" + r["day"]]["runId"] for mode in ("dates", "full")}
    verify_release(r)
    results = {}
    for key, row in selected.items():
        rid = release(row)
        if rid not in results:
            results[rid] = audit(row)
        r[key] = results[rid]
    full, current = (selected[k]["savedSourceSha"] for k in ("full", "latest"))
    if full != current:
        relation = get(f"compare/{full}...{current}?per_page=1")
        check(relation["merge_base_commit"]["sha"] == full, "Latest source does not include full discovery")
    r["capacityWarning"] = max(a["bytes"] for a in results.values() if "bytes" in a) >= 750_000_000
    if "GITHUB_OUTPUT" in os.environ:
        with open(os.environ["GITHUB_OUTPUT"], "a") as out:
            print("source=" + current, file=out)


def calendar(r):
    sha = subprocess.check_output(["git", "-C", str(SOURCE), "rev-parse", "HEAD"], text=True).strip()
    check(sha == r["release"].split("-")[0], "Incorrect source checkout")
    verify_release(r)
    receipt = r["full"]["discovery"]
    from verify_discovery_receipt import verify_source
    fresh = verify_source(SOURCE, receipt["collectionStartedAt"])
    for field in ("rosterSha256", "artistsExpected", "status", "stages"):
        check(fresh[field] == receipt[field] and not fresh["errors"], "Check current roster and discovery " + field)
    r["artists"] = fresh["artistsExpected"]
    r["missingReview"] = []
    for name in ("bandsintown", "artist-website"):
        report = json.loads((SOURCE / (name + "-status.json")).read_text())
        for item in report.get("missingProviderReview", []):
            r["missingReview"].append(item["id"])
    for i in range(3):
        rc = subprocess.run([sys.executable, "scripts/calendar_maintenance.py", "--live", ORIGIN,
                             "--output", "check.json"], cwd=SOURCE, timeout=125).returncode
        if not rc:
            break
        if i < 2:
            time.sleep(5)
    check(rc == 0, "Live calendar check failed")
    tested = json.loads((SOURCE / "check.json").read_text())
    check(tested["asOf"] == r["day"] and not tested["errors"] and tested["artistsChecked"] > 0 and
          tested["upcoming"] == r["latest"]["shows"] > 0, "Live totals or artist checks failed")
    r["sampled"] = tested["artistsChecked"]
    r["upcoming"] = tested["upcoming"]
    verify_release(r)

def browser(r):
    from selenium import webdriver
    from selenium.webdriver.support.ui import WebDriverWait
    from live_browser_retest import audit_navigation
    verify_release(r)
    catalog = public("assets/fan-show-catalog.json")
    expected = {x["path"] for x in catalog["shows"]}
    check(len(expected) == r["upcoming"], "Catalog changed during check")
    priority = [path for name in PRIORITY if catalog["artists"].get(path := f"/artists/{name}/")]
    opts = webdriver.ChromeOptions()
    opts.add_argument("--headless=new")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_experimental_option("mobileEmulation", {"deviceMetrics": {"width": 390, "height": 900, "pixelRatio": 1}})
    with webdriver.Chrome(options=opts) as driver:
        driver.set_page_load_timeout(50)
        wait = WebDriverWait(driver, 15)
        driver.execute_cdp_cmd("Network.enable", {})
        driver.execute_cdp_cmd("Network.setCacheDisabled", {"cacheDisabled": True})
        for blocked in (False, True):
            patterns = ["*google-analytics.com/*", "*googletagmanager.com/*"]
            if blocked:
                patterns.append("*fan-show-catalog.json*")
            driver.execute_cdp_cmd("Network.setBlockedURLs", {"urls": patterns})
            for home in (True, False):
                route = "/" if home else "/shows/"
                driver.get(ORIGIN + route)
                selector = "[data-home-show-count]" if home else "[data-results-count]"
                label = ("Browse all " if home else "") + str(len(expected)) + (" show" if len(expected)==1 else " shows")
                wait.until(lambda d: d.find_element("css selector", selector).text.strip() == label)
                time.sleep(1)
                check(driver.find_element("css selector", selector).text.strip() == label,
                      f"Count changed after page load on {route}")
                cards = driver.execute_script("""
                    return [...document.querySelectorAll(arguments[0])].filter(x=>x.getClientRects().length)
                      .map(x=>[x.querySelector('a[href*="/event/"]')?.pathname,x.dataset.endDate || x.dataset.date])
                """, "[data-discovery-show]" if home else "[data-event-card]")
                check(cards and all(path in expected and end >= r["day"] for path, end in cards),
                      f"Expired or unexpected card on {route}, blocked={blocked}")
                if not home:
                    check(len(cards) == len(expected) and {p for p, _ in cards} == expected, "All Shows differs")
                    continue
                actual = driver.execute_script("return [...document.querySelectorAll('.kc-discovery-artist')].map(a=>a.pathname)")
                check(actual[:len(priority)] == priority, "Homepage priority artists differ")
                if not blocked:
                    problems = []
                    audit_navigation(driver, wait, lambda name, ok, *rest: problems.append(name) if not ok else None, 390)
                    check(not problems, f"Mobile navigation: {problems}")
    verify_release(r)
    r["mobile"] = "live and catalog fallback passed"
    r["status"] = "verified"


def main(stage):
    sys.path.insert(0, str(SOURCE.resolve() / "scripts"))
    r = {"day": day(), "status": "incomplete", "run": os.environ.get("GITHUB_RUN_ID")}
    try:
        if stage != "prepare":
            r = json.loads(REPORT.read_text())
            check(r["step"] == {"calendar": "prepare", "browser": "calendar"}[stage], "Missing prior checks")
        {"prepare": prepare, "calendar": calendar, "browser": browser}[stage](r)
        r["step"] = stage
    except Exception as error:
        r.update(status="review", step=stage, reason=str(error)[:240])
        raise
    finally:
        r["checkedAt"] = now().isoformat()
        REPORT.write_text(json.dumps(r, indent=2) + "\n")
    if stage == "browser":
        with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a") as out:
            print(f"### {r['day']} · {r['upcoming']} shows · {r['sampled']} artist pages sampled", file=out)
            print(f"Verified both publications, live release, calendar, mobile fallback and preservation gates. "
                  f"Discovery attempted {r['artists']} artists. Provider coverage is separate.", file=out)
            for provider, row in r["full"]["discovery"]["stages"].items():
                print(f"- {provider} · {json.dumps(row)}", file=out)
            print(f"- Missing provider listings retained for review · {len(r['missingReview'])}", file=out)
            print(f"- Live artifact · {r['latest']['bytes']} bytes", file=out)


if __name__ == "__main__":
    main(sys.argv[1])
