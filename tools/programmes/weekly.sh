#!/bin/sh
# The whole weekly refresh in one command: sh tools/programmes/weekly.sh   (10 to 15 minutes)
# Reads the sources again (fees, deadlines, start dates), checks every deadline, rebuilds the site and the Excel file.
# It does not publish. Read last-report.md and dates-report.md first, then commit and push.
cd "$(dirname "$0")/../.." || exit 1
python3 tools/programmes/update.py || exit 1
python3 tools/programmes/dates.py || exit 1
node build/build.mjs && node --check site/assets/js/programme-hub.js && tools/lithuania/.venv/bin/python tools/programmes/xl.py
