"""Verify physical tap delivery against VELA's synthetic Android test package.

Install the debug app and test-only fixture on a dedicated Android emulator.
Enable the VELA service and desired filters before running. For a baseline
with blocking paused, add --paused. No system or VELA settings are changed.

    python qa/exercise.py --serial emulator-5554
    python qa/exercise.py --serial emulator-5554 --site instagram --filter feed --no-ids
"""

import argparse
import json
import math
import re
import secrets
import subprocess
import sys
import time
from pathlib import Path


CASES = {
    "instagram": ("reels", "explore", "suggestions", "feed"),
    "youtube": ("shorts", "home", "related", "endscreen", "search"),
    "tiktok": ("forYou", "explore", "suggestions"),
    "x": ("forYou", "trends", "suggestions", "explore"),
    "facebook": ("reels", "suggestions", "feed"),
    "reddit": ("popular", "suggestions", "feed"),
}
FIXTURE = "app.vela.fixture"
DEBUG = "app.vela.focus.debug"


def parse():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--serial", required=True, help="Local Android emulator, e.g. emulator-5554")
    p.add_argument("--site", choices=CASES)
    p.add_argument("--filter", choices=sorted({key for keys in CASES.values() for key in keys}))
    p.add_argument("--lang", choices=("pt", "en", "de"), default="pt")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--ids", action="store_true", default=True, help="Expose semantic resource IDs (default)")
    mode.add_argument("--no-ids", action="store_false", dest="ids", help="Rely on labels and layout")
    p.add_argument("--settle", type=float, default=1.0, help="Seconds after launching each fixture")
    p.add_argument("--paused", action="store_true", help="Expect target taps to pass on both screens")
    p.add_argument("--json", type=Path, help="Optional output file with test results")
    args = p.parse_args()
    if not re.fullmatch(r"emulator-[0-9]+", args.serial):
        p.error("Only explicit emulator-NNNN serials are accepted")
    if not math.isfinite(args.settle) or not 0 <= args.settle <= 60:
        p.error("--settle must be between 0 and 60 seconds")
    if args.site and args.filter and args.filter not in CASES[args.site]:
        p.error("Filter unavailable on this site")
    return args


class Device:
    def __init__(self, serial):
        self.serial = serial
        if not any(self.adb("shell", "getprop", prop).strip() == "1"
                   for prop in ("ro.kernel.qemu", "ro.boot.qemu")):
            raise RuntimeError("The ADB endpoint did not identify itself as an Android emulator")
        for package in (DEBUG, FIXTURE):
            if not self.adb("shell", "pm", "path", package).startswith("package:"):
                raise RuntimeError(f"Missing test package {package}")

    def adb(self, *args):
        proc = subprocess.run(["adb", "-s", self.serial, *args], capture_output=True,
                              text=True, encoding="utf-8", errors="replace", timeout=30)
        if proc.returncode:
            if proc.returncode == 78:
                raise RuntimeError("Fixture lost focus. Stopped before injecting taps")
            raise RuntimeError(f"ADB failed on {args[0]} ({proc.returncode}) {proc.stderr.strip()}")
        return proc.stdout

    def records(self, token):
        # A fresh nonce isolates each launch without clearing the emulator's logs.
        lines = self.adb("logcat", "-d", "-b", "main", "-v", "raw", "-s", "VelaFixture:I")
        for line in lines.splitlines():
            fields = dict(re.findall(r"(\w+)=([A-Za-z0-9,]+)", line))
            if fields.get("run") == token:
                yield fields

    def tap(self, points):
        # Restrict touches to our test window. No screenshot or UI automation
        # session is needed, either of which could disrupt the service under test.
        guard = "dumpsys window | grep -q 'mCurrentFocus=.*app[.]vela[.]fixture/' || exit 78"
        script = ["set -e", guard]
        for x, y in points:
            if x <= 0 or y <= 0:
                raise RuntimeError("Invalid fixture button center")
            script.append(f"input tap {x} {y}")
        self.adb("shell", "; ".join(script))


def exercise(device, args, site, key, safe):
    token = secrets.token_hex(6)
    launch = device.adb("shell", "am", "start", "-W", "-n", FIXTURE + "/.FixtureActivity",
                        "--es", "site", site, "--es", "filter", key, "--es", "lang", args.lang,
                        "--es", "safe", str(safe).lower(), "--es", "ids", str(args.ids).lower(),
                        "--es", "report", "true", "--es", "run", token)
    if "Error" in launch or "Exception" in launch:
        raise RuntimeError(f"Cannot launch {site}.{key}")
    time.sleep(args.settle)
    until = time.monotonic() + 4
    while True:
        before = list(device.records(token))
        locations = [row for row in before if "neighbor" in row]
        if locations and any(row.get("action") == "init" for row in before):
            break
        if time.monotonic() >= until:
            raise RuntimeError("Missing fixture layout report. Rebuild and install the test-only APK")
        time.sleep(0.1)
    controls = ["safe"]
    if not safe:
        if site in ("instagram", "facebook") and key in ("feed", "suggestions"):
            controls.append("story")
        if key in ("suggestions", "related", "endscreen", "search", "trends"):
            controls.append("neighbor")
    points = [tuple(map(int, locations[-1][which].split(","))) for which in ["target", *controls]]
    device.tap(points)
    time.sleep(0.2)
    rows = [r for r in device.records(token) if "action" in r]
    actions = [r["action"] for r in rows]
    should_pass = safe or args.paused
    expected = ["init"] + (["target"] if should_pass else []) + controls
    ok = (actions == expected and rows[-1]["target"] == str(int(should_pass))
          and rows[-1]["control"] == str(len(controls)))
    return {"site": site, "filter": key, "safe": safe,
            "expected": expected, "actions": actions, "passed": ok}


def main():
    args = parse()
    results = []
    try:
        device = Device(args.serial)
        for site, keys in CASES.items():
            if args.site and site != args.site:
                continue
            for key in keys:
                if args.filter and key != args.filter:
                    continue
                for safe in (False, True):
                    result = exercise(device, args, site, key, safe)
                    results.append(result)
                    status = "PASS" if result["passed"] else "FAIL"
                    mode = "conversation" if safe else "content"
                    detail = "" if result["passed"] else f" expected {result['expected']}"
                    print(status, f"{site}.{key}", mode, result["actions"], detail, flush=True)
    except (OSError, RuntimeError, subprocess.TimeoutExpired) as exc:
        print(f"Stopped. {exc}", file=sys.stderr)
        return 2
    passed = sum(r["passed"] for r in results)
    print(f"{passed}/{len(results)} checks passed")
    if args.json:
        report = {"lang": args.lang, "ids": args.ids, "paused": args.paused, "checks": results}
        args.json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return 0 if results and passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
