# Programme search: data for programmes.html and bn/programmes.html

Countries here: Denmark, Estonia, Germany, Ireland, Italy, Romania, Sweden. Lithuania has its own tool (`tools/lithuania`) and is added by the build.

    python3 tools/programmes/update.py          # about 6 minutes, the Swedish register is slow: read all sources, rebuild, write last-report.md
    python3 tools/programmes/update.py se dk    # only some countries
    python3 tools/programmes/make.py se         # seconds: rebuild from the cached pages after editing make.py
    node build/build.mjs                        # make the site
    tools/lithuania/.venv/bin/python tools/programmes/xl.py    # make the Excel file, after the build (needs openpyxl)

| File | Holds |
|---|---|
| `make.py` | One function per country: reads the cached pages, sets deadlines, application fees and scholarships per university |
| `update.py` | Addresses of every source |
| `ul.json` | University of Limerick course pages and fees |
| `cache/` | Last good copy of each source. Not in git; `update.py` makes it again |
| `last-report.md` | What changed in the last run |
| `../../build/programmes/<cc>.json` | The finished rows |
| `../../build/programme-hub.mjs` | Country facts, scholarship cards, questions and answers (English and Bangla) |
| `../../build/programme-hub-bn.mjs` | Bangla for text inside the rows. The build prints any that is missing |

`make.py` keeps the old list and prints STOPPED when a country would lose more than 10% of its programmes, or when more than 15% (at least 40) come or go. Check why, then use `--force`.

## Known limits
- Germany: a starter list from 11 universities' own pages. DAAD and Hochschulkompass could not be reached in December 2026. If one is back, use it to widen the list. The TUM deadline year is set to 2027 in `make.py`.
- Italy: the ministry's list is for 2026/27. Public fees depend on family income, so only Padua's flat fee is shown.
- Romania: the national list has no fees and no page per programme.
- Ireland: seven universities. Maynooth, SETU and DkIT block automatic reading. Do not try to get around that.
- Sweden: only autumn 2027 (`2027-07` in `make.py`, `2027` in `update.py`). Kronor are turned into euros at the `SEK` rate in `make.py`.

## Add a country
1. Add a function to `make.py` and to `update.py`, and the two-letter code to both lists of countries.
2. Add the country to `hubCountries` and its awards to `hubAwards` in `build/programme-hub.mjs`.
3. Build, then add any missing Bangla that the build prints.
