# Runtime prompt field audit

Before output evaluation, rendered all calls via `npm run -s cli -- prompts --seed 179772`, plus render.mts's full recruit starter/reveal shapes, new party/solo runs, legacy queued run and terminal-check variant. Independent zero-context reader inspected only the eight JSON prompts.

Every input/output field was understood, with no blocker. Persona adds behavior beyond traits; optional speech describes phrasing/delivery; speechExample demonstrates a short utterance; Bio introduces life up to now. Fixed starters preserve supplied skills; reveal selects from deals. For new runs, only named selected node keys receive phases. before precedes an attempt; win/pass/fail are result alternatives. actor is resolved later to the actual check performer and speaks first after a check. Party allows a companion reply, solo exactly one bubble per moment. Legacy {m} narrative path remains distinct.

A follow-up read of run-terminal.json confirms that “failure ends the quest” overrides the example's continuing-failure line; later nodes are reachable only on pass. Empty Persona/speech leaves ordinary voice grounded by available personality traits. The model invents the precise obstacle from quest/skill context; richer discovery continuity is not supplied by this change.

No runtime model calls or AI quality judge. Fake replies and engine fallbacks were exercised after these render/audit steps. No claim of improved live-model voice quality beyond the authored target.
