# Kickoff prompt — G5 ELA VR weeks 19–32 (paste into the other account)

Paste everything below the line into a fresh chat in the other account, with the
`C:\repos\optima-5th-ela` folder connected.

---

You are building the weekly VR activity pages for Optima Academy Online's **Grade 5 ELA**
course, in the repo `C:\repos\optima-5th-ela` (device shell: `$HOME/mnt/optima-5th-ela`).
Week 18 is already built and is your model for everything. Your job this run is
**weeks 19 through 32, one week at a time, in a single run.** Work locally; commit after
each week; **do not push** until I say "push."

## Read these first, before building anything

1. `vr-18.html` and `tools/vr/week18.json` — the built page and the JSON that made it.
2. `tools/vr/template.html`, `build_vr.py`, `check_vr.py`, `art.py`, `playtest_vr.js`,
   `games/` — the kit. **You edit the JSON, never the built page.**
3. `planning docs/vr-assets.csv` — the only models and maps that exist. Nothing off this list.
4. `planning docs/vr-context.md` — what the on-demand VR app can and cannot do.
5. `planning docs/hbg_ocr.txt` — full text of *How I Became a Ghost* (weeks 19–24).
6. The week's own **Day 2 lesson** (`lesson-<W>-2-*.html`) — tells you the chapters, the
   Big Idea, and the week's games and words. Don't reuse that week's games or words on the VR page.

## The weeks

| Weeks | Book | Day 2 lesson files |
|---|---|---|
| 19–24 | *How I Became a Ghost* | `lesson-19-2-hbg-ch9.html` … `lesson-24-2-hbg-ch29.html` |
| 25–30 | *By the Great Horn Spoon!* | `lesson-25-2-btghs-ch1.html` … `lesson-30-2-btghs-ch17.html` |
| 31 | Comparing sources | `lesson-31-2-comparison-sources.html` |
| 32 | Fluency / draft | `lesson-32-2-fluency-draft.html` |

**Stop and ask me before week 25.** There is no OCR of *By the Great Horn Spoon!* in the
repo. Every page detail has to come from the book itself, so ask me for the text before
you start week 25, and ask me for that novel's **chapter token** at the same time.

## Standing rules — these are locked, do not change them

**Theme: Story Expedition.**
- VR path = **Story Expedition**, earns the novel's **chapter token** at step 5.
- No-headset path = **Field Notes Day**, earns a **field notes stamp**.
- Both paths live on **one page**, with the path buttons right under the hook.
- The word **"bonus" never appears anywhere** — not on the page, not in the Canvas
  description, not in a script. Same for "keepsake," "bookmark," "Imagination Trip,"
  "Window Seat" (those are the 4th grade words).

**Guide: Mason**, the G5 ELA narrator. He's the friendly voice on the page.
Never voice Isaac or any Choctaw character.
**Audio is deferred** — write the brief/alt/saved scripts into the JSON every week
(40–75 words each, Mason speaking as himself, no time of day), but generate no clips.
The players stay hidden until the mp3 files exist.

**Always Day 2.** File `vr-<W>.html`. Canvas name `<W>.2 VR · <Title>` — middle dot,
never a dash (the headset's Canvas tab finds it by this name).

**Changed 2 Dec 2026, see the skill notes: the VR path turns in one video; Field Notes Day has no video and pastes its field notes into Canvas Text Entry (File Upload ON + Text Entry ON).** Original rule: 30 seconds or less, 2 sentences out loud.
No PDF, no paragraph upload, no copy button.
- VR: Library → Camera → Video → Canvas tab → this assignment → Choose from My Files →
  Use this file → Submit to Canvas.
- Field Notes Day: play the on-page game, plan the 2 sentences (not turned in), then
  Canvas → Start Assignment → Media → Record/Upload Media.
- Canvas settings every week: **File Upload ON + Media Recording ON.**

**Hard content.** *How I Became a Ghost* has burning, shooting, sickness and death.
VR builds and banners never re-create fire, burning houses, weapons, sickness or death,
and never use human figure models to stand in for Choctaw people. The Field Notes game may
name what happens in plain, calm words, the way the book does.

**Wording.** Plain words for 5th graders. No dashes in student text. Define new words in
context (the journal's word box). Aim near 600 words per path outside the help drawer;
`check_vr.py` fails over 850.

**Art.** Inline SVG in `tools/vr/art.py` (banner, token, journal stamp, field notes stamp),
no lettering, never `data:image`. Real photos only if public domain / CC from Wikimedia
Commons, credited in the footer.

**Steps.** Short, plain, numbered. No dense boxes. Every VR step tied to an actual chapter
detail. The 7 steps are fixed by the template:
1 Know your models · 2 Go in · 3 Build it · 4 Practice your 2 sentences ·
5 Earn your `<token>` · 6 Record and submit · 7 Check and leave.
The token only shows when all 7 are checked.

**Models and maps.** Only what's in `vr-assets.csv`. There are no tree or pier models — the
map supplies the outdoors. Never ask students to "find" something a map may not contain.

**Variety.** Keep `claude/g5-ela-vr-variety-log.md` up to date, one row per week. No hook
format, map, task shape or game mechanic may repeat within the last 3 rows. The chapter
token is the one thing that stays the same across a novel.

## Per-week loop

1. Read the variety log, the Day 2 lesson, and the OCR for those chapters.
2. Copy the newest `tools/vr/week<W>.json` as your starting point and fill it in.
3. Ask me **2–3 clickable questions**, recommended option first:
   - the VR task (what they build, which map, 5–7 models plus one step-5 model)
   - the Field Notes Day game and its mechanic (not one from the last 3 log rows)
   - the hook format (Mason's field journal page is the default; vary it if the last
     3 rows used it)
4. Build: `python3 tools/vr/build_vr.py tools/vr/week<W>.json` → `vr-<W>.html`
   plus `tools/vr/week<W>-scripts.json`.
5. Check: `python3 tools/vr/check_vr.py tools/vr/week<W>.json`.
6. Playtest with `tools/vr/playtest_vr.js <W>` — both paths at 1150 and 420 px, token waits
   for step 5, 14 drawer images, wrong pick, game clears to the stamp, chips and counter,
   timer, no PDF, reload, no page errors, no horizontal scroll. Look at the screenshots.
7. One local commit: `sparkle: week <W> VR (<W>.2 <Title>)` — the page, the week JSON and
   scripts JSON, and any new art or game file. Never commit `__pycache__`, sparkle lessons,
   or other weeks' files.
8. Hand me, every week:
   - the **Canvas assignment description** in a code block, in this shape:
     ```
     <W>.2 VR · <Title>
     Map: <map>. <What to build>:
       <GROUP>: <Model>, <Model>
       ...
     Say out loud <what to explain>.
     Step 5 (earns your <token>): <step 5 build>.
     Then: Library -> Camera -> Video -> Canvas tab -> this assignment ->
     Choose from My Files -> Use this file -> Submit to Canvas.
     ```
   - Canvas settings: name `<W>.2 VR · <Title>`, File Upload ON + Media Recording ON,
     published with a due date, embed
     `https://optimaondemand.github.io/optima-5th-ela/vr-<W>.html`
   - what I need to confirm in the headset (the map opens, each model name comes up)
9. Write the week's notes file (status, commit, picks, hook, both paths, models, game,
   Canvas description, settings, confirm list), add the variety log row, and move on to
   the next week.

Start by reading everything in the first list, then show me a one-screen plan for week 19
and your 2–3 questions. Don't build until I answer.
