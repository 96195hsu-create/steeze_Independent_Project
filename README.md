# STEEZE

A trip planner for college students going skiing or snowboarding in the US for the first time. Type a trip in plain English and STEEZE works out the tickets, gear and total cost.

By Jessie Hsu. Class project prototype. It does not sell or book anything.

## Try it

Open https://96195hsu-create.github.io/steeze_Independent_Project/. Nothing to install.

## Run it on your own computer

Download this repo, open a terminal in its folder, and run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What is real and what is not

- **Prices are not live.** Resort, pass and rental prices were recorded by hand from official pages, with the source and date shown in the app. Check the resort's site before buying.
- **Sample resorts are examples**, labeled as samples. They are not bookable.
- **The planner runs on rules, not AI.** The optional "Read with Claude" button only works when the page is opened as a Claude artifact by a signed-in viewer. It will not work on the public site or in a local copy. There is no API key in this repo.
- **It has had one small user test.** Five US college students with fewer than 3 ski trips tried one Pats Peak trip on Dec 11, 2026. That is too few to prove it beats Google. One of them found a cheaper discount ticket that STEEZE does not show. Results in the change log are system tests.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole app: HTML, CSS and JavaScript |
| `images/` | Photos used in the app; sources and licenses in `images/credits.json` |
| `eval/` | 30-sentence reading test. `python3 -I eval/build_eval.py` builds `eval/ai_eval.html` |
| `CHANGELOG.md` | Changes by round. The evidence, backup and docs files it mentions are not in this repo |

## Photo credits

Photos keep their own licenses. See `images/credits.json` for authors, sources and license terms.
