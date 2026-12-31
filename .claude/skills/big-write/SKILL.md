---
name: big-write
description: How to run a big writing job on the Claude subscription without wasting tokens (thousands of letters, lines, events, stories, titles, table rows). Use BEFORE writing or starting any script that calls `claude -p` many times, and when the designer says "big write", "write them all" or asks to make a run efficient.
---

# Big writes

What to write and how it should sound is not here: read `docs/design/prompts.md` first, and `docs/design/tables.md` for a table. The designer sees a small trial before the big run (D-1103 points 4220, 4224).

**One writer writes a LOT.** Variety comes from a writer who sees everything it wrote before (one archetype = one writer, all its texts). Never cut the work into small portions to save tokens. When it is more than one answer can hold, go on in the same conversation.

**Opus at medium effort, thinking on** (`--model claude-opus-5-6 --effort medium`). Whatever the texts must be true to (an archetype's whole entry) stands in the prompt, and code asserts it.

**Caching: on for a conversation, off for a single call.**
- One prompt, one answer: `DISABLE_PROMPT_CACHING=1`. The prompt is never used again, and storing it doubles its price.
- A conversation (`--session-id`, then `--resume`): leave caching on, with `FORCE_PROMPT_CACHING_5M=1`; the one-hour cache is the default here and dearer to write. Send the next turn at once, corrections too, while it is still stored.

**For many short calls also:**
- `--system-prompt` with our own words. Without it every call carries about 2,700 tokens of Claude Code's own.
- Bare short answers: `L12 | the text`. No JSON, and nothing of the question said again.

The call:

```
claude -p --model claude-opus-5-6 --effort medium --system-prompt "..." --output-format json --tools "" --setting-sources "" --strict-mcp-config
```

with the prompt on stdin, from a folder outside the repo (so no CLAUDE.md is read); `--no-session-persistence` too for a single call. `total_cost_usd` of a resumed call counts the whole conversation so far. An example of a conversation: E-0778 `bulk.py`; of single calls: E-0778 `titles.py`.
