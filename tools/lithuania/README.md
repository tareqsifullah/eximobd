# Lithuania programme list

Feeds https://www.eximobd.com/lithuania-programmes.html, its Bangla version and the Excel download.

    python3 tools/lithuania/update.py            # about 2 minutes: read all sources, rebuild, write last-report.md
    python3 tools/lithuania/update.py --offline  # seconds: rebuild after editing the files below
    node build/build.mjs                         # rebuild the site

| File | What it holds |
|---|---|
| `snapshot.json` | Last copy of the national database (studyin.lt) |
| `watch.txt`, `watch.json` | Official pages to watch, and their last seen facts |
| `data.py` | Per university: application fee, deadlines, rule, scholarship |
| `build.py` | Fee and maths-test corrections, scholarship per programme, what is left out |
| `vu.txt` | Vilnius University: level, title, maths test, fee |
| `vmu_ompt.json` | VMU maths test per programme |
| `../../build/lithuania-bn.mjs` | Bangla text. `build.mjs` prints any string that has none |
| `../../build/build.mjs` | `lithuaniaPage()`: scholarship cards, six rules, FAQ (Bangla copies are in `lithuania-bn.mjs`) |

Values in `data.py` and `build.py` win over the database. A date with `*` is not confirmed for the coming intake.
vu.lt and smpf.lrv.lt block scripts, so they need a browser.
