---
id: E-0577
title: Clean Cel with and without richly detailed
date: 2026-12-19
status: done
type: lab
question: Does the phrase “richly detailed” add anything to Clean Cel when concrete material and lighting instructions remain?
verdict: Keep “richly detailed” in the shared Clean Cel B opening by designer choice (pt 1794).
decisions: [D-1103]
commit: 708d8fb3c
---

## Question

The designer, verbatim: "why is the richly detailed thing necessary?" and "add another experiment where that is removed."

## Setup

Use the Codex subscription. Reuse E-0575’s native-alpha Blidger control. Redraw the event control with the global illustration line because the historical event had extra composition instructions. The two variants remove only the comma and the words “richly detailed”. One sample per condition. Inspect scenery, fur and shadow detail. No paid calls.

## Result

The [art Page](https://chatgpt.com/space/page_db1a3d2b5eec819191ecbe20b38f8e47) shows the longer version left and the shorter version right. The pillory still shows wood grain, iron fittings, a lit town square and flowers without those words. The guard, composition and lighting also varied. The new Blidger sheet yielded an opaque splash with three separators and four portraits with minimum alpha zero. One earlier drawing reused, three subscription calls, no paid API calls.

## Verdict

The designer chose to keep “richly detailed” in the shared Clean Cel B opening (D-1103 pt 1794). The shorter prompt also produced detailed scenery. With one pair per subject and changes in composition, the comparison cannot establish how reliably the phrase affects detail. The `opening` remains editable independently of `rendering` in [the shared style file](../../v5/src/unitart/illustration-style.json).

## Reproduce offline

Check `sha256sum -c sources.sha256` here. Run `BROWSER_PATH=/usr/bin/google-chrome node compare.mjs` with the saved originals. The four exact prompts are in `prompts/`. The original `node prepare.mjs` read the shared style at the time of the comparison.
