# G5 ELA VR — Standing Decisions

Decisions locked here carry across all G5 ELA VR sessions. Update when anything changes.

---

## Repo and kit

| Setting | Value |
|---------|-------|
| Repo | `C:\repos\optima-5th-ela` (device shell: `$HOME/mnt/optima-5th-ela`) |
| VR pages | `vr-<W>.html` in repo root, always Day 2 (`<W>.2`) |
| Canvas name | `<W>.2 VR · <Title>` (middle dot, never a dash) |
| Embed URL | `https://optimaondemand.github.io/optima-5th-ela/vr-<W>.html` |
| VR kit | `tools/vr/` (built 9 Nov 2026, ported from optima-4th-ela): `week<W>.json` -> `build_vr.py` -> `check_vr.py` -> `playtest_vr.js`. Edit the JSON, never the built page. Art in `art.py`, games in `games/<name>.js/.css`. |
| Games (2 Dec 2026) | `vision-real` (week 18 only); `choice` with `alt.mode` = `sort` (two-way sort), `quote` (who said it), `fill` (fill the gap), `fix` (fix the field note: tap the wrong word), `mystery` (clue reveal); `order` (story timeline). One mechanic per week, none repeated within 3 log rows. |
| Hook formats | `journal.body` lines: `>` quote, `*` list item, `#` numbered clue, else a paragraph. Formats so far: field journal page with a quote, packing list. Vary within 3 rows. |
| Banners | `art.py` RECIPES: one scene recipe per week (sky + layers), no people, no fire, no weapons. |
| Week JSON extras | `variety` {hook, task, mechanic} is checked by `check_vr.py` against the last 3 log rows; `playtestPara` is the 2 sentences the playtest types (must light every chip). |
| Playtest | `playtest_vr.js` needs Playwright (not on this computer's VM; run it where Playwright is installed, from a copy of the repo with `assets/vr` and `assets/companions`). |
| Help images | `assets/vr/vr-canvas-help-*.jpg` (14, copied from G4 ELA) |
| VR assets | `planning docs/vr-assets.csv`, `planning docs/vr-context.md` (git tracks the folder as lowercase `planning docs`) |
| These notes | `planning docs/vr-notes/` — this file, the variety log, and one file per built week |

---

## Theme: Story Expedition

- **VR path** = Story Expedition. Students go on a Story Expedition into the chapter's world.
- **No-headset path** = Field Notes Day. Students play an on-page game, write scene notes, 2 sentences and a 3 sentence reflection, and paste them into Canvas Text Entry (no video, since 2 Dec 2026).
- Both paths are on **one page**, path buttons right under the hook.
- Hook = a short page from **Mason's field journal** (or another hook format not in the last 3 log rows).
- Never write "bonus" anywhere. Never use the 4th grade words: keepsake, bookmark, Imagination Trip, Window Seat.

---

## Guide: Mason

- **Voice:** `1Mx54eW85zYpnx1WfIdU`, eleven_v4
- Mason appears on the page as our friendly guide (journal hook, guide card when clips exist).
- **Audio deferred** — guide text is on-page only until Bethany says to add clips. Scripts are still written each week into `tools/vr/week<W>-scripts.json` (brief/alt/saved, 40-75 words each, Mason speaking as himself, no time of day); the players stay hidden until the mp3 files exist.
- **Never voice Isaac or any Choctaw character.** Mason voices all clips when added.
- Audio file pattern (for future): `assets/audio/guide/mason/g5ela-<W>-vr-{brief,alt,saved}.mp3`

---

## Submission model

**Changed 2 Dec 2026 (weeks 19 on):** the VR path turns in **one video** (30 seconds or less, 2 sentences). The no-headset path has **no video**: students type their field notes on the page and paste them into Canvas Text Entry. No PDF.

| Path | Submit how |
|------|-----------|
| VR | Library -> Camera -> Video -> Canvas tab -> assignment -> Choose from My Files -> Use this file -> Submit to Canvas |
| Field Notes Day | Earn the field notes stamp -> **Copy my field notes** (copies the scene notes, the 2 sentences and the reflection) -> Canvas assignment -> Start Assignment -> Text Entry -> paste -> Submit Assignment |

**Canvas assignment settings (weeks 19 on):** **File Upload ON + Text Entry ON**, published with a due date. Media Recording is not needed. Week 18's page still asks Field Notes Day for a video, so week 18 keeps File Upload ON + Media Recording ON.

The copy button is allowed on the no-headset path only, and it stays off until the stamp is earned. The VR page has no copy button.

---

## Chapter tokens by novel

Each novel has one **chapter token**, earned every week of that novel. Step 5 of the checklist is the token step ("Step 5 · Earn your <token>"): a small extra build tied to the chapter. The token shows once all 7 steps are checked.

| Novel | Weeks | Token | Why (checked against the OCR) |
|-------|-------|-------|-------|
| *How I Became a Ghost* (HBG) | 18-24 | **A river stone** | Ch. 3: the river bottom by the pier is covered with sharp stones where the old women dance to say good-bye, and Mother says "This river, this dirt, this is their home." A sharp stone stays a useful tool later: Isaac and Luke carve darts with one (Ch. 5), Isaac cuts blanket pieces for Nita's feet with one (Ch. 9), and Joseph cuts ropes with his cutting stone (Ch. 14-21). The river is not named in Ch. 1-4, so don't call it the Pearl River on the page. |
| *By the Great Horn Spoon!* (BTGHS) | 25-30 | **A horn spoon** | Chosen 2 Dec 2026 (Bethany: use the recommendations). From the saying in the book's title, "By the Great Horn Spoon!" (Quartz Jackson says it in Ch. 8). Art: `token_spoon`. |
| Weeks 31-32 (comparing sources, fluency and portfolio) | 31-32 | **A trail compass** | Bethany, 2 Dec 2026: make a new token to fit the material and wrap up the year. The compass closes the Story Expedition year (named "trail compass" so the page reads "earn a trail compass"). Art: `token_compass`. |

No-headset path earns a **field notes stamp** (never "bonus").

---

## Book text (source of every page detail)

| Weeks | Book | Text in the repo |
|-------|------|------------------|
| 18-24 | *How I Became a Ghost* | `planning docs/hbg_ocr.txt` (all 29 chapters) |
| 25-30 | *By the Great Horn Spoon!* | **No novel text in the repo (checked 2 Dec 2026).** Until a text is added, every BTGHS detail comes from that week's lessons (`lesson-<W>-*-btghs-*.html`) and `planning docs/Week<W>_CheckIn_Answer_Key.md`, which quote and summarize the chapters. Use nothing those pages do not say. |
| 31-32 | comparison sources / fluency draft | no novel; build from the Day 2 lesson itself (31.2's real primary sources and its background on the year's five novels) |

Nothing on a VR page is invented. Every quote, every game card, every build detail is checked against the book text.

---

## Hard chapters

HBG has violence (burning, shooting, illness, death). VR builds and banners never re-create fire, burning houses, weapons, sickness or death, and never use human figure models to stand in for Choctaw people. Field Notes games may name what happens in plain, calm words, as the book does.

**When a chapter is sad or frightening (Bethany, 2 Dec 2026):** lean the page toward grammar, spelling, word study and general reading skills, the way the week's word study page does. Week 23 (Ch. 25) is the model: a spelling build (the word SAFE) and a spelling riddle game, built from the chapter's calm lines.

---

## Word count and checklist rules

- Aim near ~600 words on the page outside the help drawer.
- `check_vr.py` fails over 850 words per path (G5 limit).
- 7 steps, plain numbered steps, no dense boxes.
- The 7 steps are fixed by the template: 1 Know your models · 2 Go in · 3 Build it · 4 Practice your 2 sentences · 5 Earn your <token> · 6 Record and submit · 7 Check and leave.
- Every VR step is tied to a chapter detail from the book text.
- Only models and maps in `vr-assets.csv`; the map supplies the outdoors (there are no tree or pier models), and students never "find" something on a map.
- 5-7 models plus one step-5 model per week.

---

## Help drawer

Same images and YouTube embed as G4 ELA:
- Embed: `https://www.youtube-nocookie.com/embed/slDH-WN4scY?rel=0`
- Images: `vr-canvas-help-01-login.jpg` through `13-portal-submit`
- Four groups matching G4 ELA (login, files, headset steps, portal fallback)
- Note: "These pictures come from other maps. Your map will be **<map>**, but the buttons are the same."
- The old tutorial video and `vr-help-0N` images are retired; never use them.
- Drawer is closed by default.

---

## Art

- Inline SVG drawings in `tools/vr/art.py` (banner, token, journal stamp, field notes stamp), no lettering.
- Never `data:image`.
- Real photos only if public domain / CC from Wikimedia Commons, credited in the footer.

---

## Other standing rules

- Never mention VR, ENGAGE, or headsets in sparkle lessons, parent guides, or DATA. No lesson links a VR page.
- Plain words for 5th graders; no dashes in student text; define new words in context (the journal's word box).
- Don't reuse the week's own lesson games or words on the VR page.
- Push only when Bethany says "push." Pages take 4-6 minutes to go live; verify with a `?n=` cache buster.
- One local commit per week: `sparkle: week <W> VR (<W>.2 <Title>)` — the page, the week JSON and scripts JSON, and any new art or game. Never commit `__pycache__`, sparkle lessons, or other weeks' files.
- Git on this computer needs delete permission on the repo folder (it removes its own lock files).

---

## Field Notes Day must be at least as demanding as the headset (Bethany, 2 Dec 2026)

The stamp needs all of these, in this order on the page, and then Copy my field notes turns them into the Canvas Text Entry submission (the 2 sentences, with every check, are also required):
1. **The game, with no guessing through.** `choice`: a card that took a wrong pick comes back in a final round and stays there until it is right on the first try. `order`: a timeline built with any wrong tap must be built once more with no wrong taps (the clean run). Fill, mystery and quote cards have **4 or more choices**; sort cards add a **reason step** (`reasons` + `reason` on each card). Button order reshuffles each round.
2. **Build it in words (scene notes).** One note per build group (`groups`, or the whole scene if there are none). Each note needs 10+ words, a chapter detail and a link word (because, stands for, shows). The detail check ignores words that are in the model names, so naming the model is not enough; `groups[].details` adds detail words by hand.
3. **A 3 sentence reflection** at the end of the path (20+ words). Default prompt: something you noticed, the hardest part and why, what you will watch for next time; `reflect` {q, starters} in the week JSON overrides it.

The VR path does not change: no notes, no reflection. `check_vr.py` fails a page without the notes, the reflection, 4 choices or sort reasons; `playtest_vr.js` walks the final round or clean run, checks a model-name-only note does not pass, and checks the stamp waits for all three. Keep each path under 850 words (the new parts add about 100 to Field Notes Day).
