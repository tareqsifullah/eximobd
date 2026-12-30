# Programme search: data for programmes.html and bn/programmes.html

40 countries here; Lithuania has its own tool (`tools/lithuania`) and is added by the build. The functions are in:
- `make.py`: Denmark, Estonia, Germany, Ireland, Italy, Romania, Sweden
- `schengen.py`: the other Schengen countries (`is` is registered as `is_`, a Python keyword)
- `anglo.py`: Canada, Australia, New Zealand
- `medit.py`: Cyprus (Republic only), Türkiye. Cyprus and the Turkish Bachelor’s lists are kept by hand; the graduate lists of METU, Boğaziçi and Sabancı are read from their pages
- `world.py`: Slovakia, UK, USA, Japan. `asia.py`: China, South Korea, Malaysia. **These seven have no fetcher in `update.py`**: `make.py cn` and so on rebuild them from the cached pages only

    python3 tools/programmes/update.py          # about 15 minutes: read all sources, rebuild, write last-report.md
    python3 tools/programmes/update.py se dk    # only some countries
    python3 tools/programmes/update.py unsw     # UNSW course pages, 45 minutes: robots.txt asks for 10 seconds between pages. Once a month is enough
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
| `../../site/assets/js/fee-range.js` | The from-to tuition slider and the optional deadline calendar (markup: `feeRange` and `dateRange` in `build/build.mjs`). Only full dates count: "15 May 2027", "7 to 21 January 2027", "UCAS: 13 January 2027". Change the `?v=` in `build.mjs` when a script changes |
| `../../build/programme-hub-bn.mjs` | Bangla for text inside the rows. The build prints any that is missing |

`make.py` keeps the old list and prints STOPPED when a country would lose more than 10% of its programmes, or when more than 15% (at least 40) come or go. Check why, then use `--force`.

## Known limits
- Germany: a starter list from 11 universities' own pages. DAAD and Hochschulkompass could not be reached in December 2026. If one is back, use it to widen the list. The TUM deadline year is set to 2027 in `make.py`.
- Italy: the ministry's list is for 2026/27. Public fees depend on family income, so only Padua's flat fee is shown.
- Romania: the national list has no fees and no page per programme.
- Ireland: seven universities. Maynooth, SETU and DkIT block automatic reading. Do not try to get around that.
- Sweden: only autumn 2027 (`2027-07` in `make.py`, `2027` in `update.py`). Kronor are turned into euros at the `SEK` rate in `make.py`.

- Australia and New Zealand: course pages are read again only when the copy is over 28 days old. The national course register (CRICOS, data.gov.au) was offline until 4 January 2027; it holds every course with its total fee and could replace the starter list:
  https://data.gov.au/data/dataset/e5ae7059-bfa8-4fa4-a5c0-c13cf3520193/resource/8d790750-ed2b-45bc-a1e1-7b689ba819b4/download/cricos-providers-courses-and-locations-as-at-2026-11-2-8-59-20.xlsx
- Watch for two prices on one page. UNSW: "First Year FULL Fee" is the local price, "First Year Fee" the international one. Canterbury prints the local box first and gives a total for degrees over 120 points. A course without a CRICOS code is usually online or for locals.
- Canada: ten universities. EduCanada's search stopped answering in December 2026 after a few pages; do not hammer it. Most universities do not print the international fee by programme.
- Kept by hand in `schengen.py` or `cache/lu_list.txt`: Liechtenstein, Luxembourg (its site turns scripts away, a browser works), Malta (course finder was down), Bulgaria, Greece, Warsaw University of Technology, KU Leuven, Hasselt. Check them against the official page now and then.
- Thin lists: Belgium, Bulgaria, Greece, Malta, Poland, Portugal, Spain.
- Iceland: University of Iceland fees for 2027-28 come from the fee finder on its fee page.
- Latvia: the portal often gives two fees; we show the range and use the higher one.

## Deadlines and start dates
- `sh tools/programmes/weekly.sh` does everything: sources, dates, build, Excel. It does not publish.
- `dates.py` holds "today" and the next intake (`SEASON`), so nothing needs a new year typed in. It also holds each country's usual start (`MAIN`), shown as "Usually ..." when a source gives no start. Sources with their own start: Netherlands, Sweden, Japan, Latvia, most of Australia, Canterbury, part of Denmark and Finland.
- Run on its own, `dates.py` writes `dates-report.md`: deadlines that passed, deadlines within 30 days, and dates that are new on official scholarship pages (it remembers them in `dates-seen.json`). Hand-written dates are changed by a person or the Monday task after reading the page, never by the script.
- The page itself marks a passed deadline as closed, so an old date is never shown as open.

## One page per country (study/<slug>.html, bn/study/<slug>.html)
- Built by `studyPage` in `build/build.mjs` from the same lists, so the weekly run updates them too. Lithuania keeps its own page.
- Long lists are cut to about 600 names a page (`STUDY_MAX`); the search has them all. The lower-fee table leaves out figures under 30% of the country's middle fee, because those are often errors or part fees at the source.
- A new country in `hubCountries` gets its pages, links and sitemap entry by itself.

## Add a country
1. Add a function to `make.py` and to `update.py`, and the two-letter code to both lists of countries.
2. Add the country to `hubCountries` and its awards to `hubAwards` in `build/programme-hub.mjs`.
3. Build, then add any missing Bangla that the build prints.
