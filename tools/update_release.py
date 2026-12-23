#!/usr/bin/env python3
"""Update downloads + data/releases.json after building a new APK.

  python3 tools/update_release.py tv     path/to/zahitv.apk     --version 1.0
  python3 tools/update_release.py player path/to/zahiplayer.apk --version 1.2

Optional:
  --notes "What is new in this version"   (shown in the in-app update dialog)
  --min-version 1.1   (apps older than this are forced to update; use "" to clear)
"""
import argparse, datetime, hashlib, json, os, shutil, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
NAMES = {"tv": "Zahi-TV.apk", "player": "Zahi-Player.apk"}

ap = argparse.ArgumentParser()
ap.add_argument("which", choices=NAMES.keys())
ap.add_argument("apk")
ap.add_argument("--version", required=True)
ap.add_argument("--notes", default="")
ap.add_argument("--min-version", default=None)
a = ap.parse_args()

if not os.path.isfile(a.apk):
    sys.exit("APK not found: " + a.apk)
size = os.path.getsize(a.apk)
if size > 25 * 1024 * 1024:
    print("WARNING: file is larger than 25 MiB, Cloudflare Pages will reject it.")

dest = os.path.join(PUB, "downloads", NAMES[a.which])
os.makedirs(os.path.dirname(dest), exist_ok=True)
shutil.copyfile(a.apk, dest)

h = hashlib.sha256()
with open(dest, "rb") as f:
    for chunk in iter(lambda: f.read(1 << 20), b""):
        h.update(chunk)

path = os.path.join(PUB, "data", "releases.json")
data = json.load(open(path, encoding="utf8"))
data[a.which].update({
    "version": a.version,
    "size": "%.1f MB" % (size / 1048576.0),
    "sha256": h.hexdigest(),
    "updated": datetime.date.today().isoformat(),
    "file": "/downloads/" + NAMES[a.which],
    "notes": a.notes,
})
if a.min_version is not None:
    data[a.which]["min_version"] = a.min_version
json.dump(data, open(path, "w", encoding="utf8"), indent=2, ensure_ascii=False)
print("OK ->", dest)
print("sha256:", h.hexdigest())
print("size  : %.1f MB" % (size / 1048576.0))
