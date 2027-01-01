"""The event writing guide, the ONE copy: docs/design/prompts.md Part 1. Every script that writes events (ideas included) puts text() in its
system prompt; llm.ask refuses to run a writer without it. Why: ideas.py had its own short prompt without the guide, and the designer
rejected all 112 of its ideas (D-1103 points 1940, 1947)."""
import os
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../docs/design/prompts.md')
HEADS = ('### The core tenet', '### What good writing is', '### Writing events')
MUST = HEADS + ('#### The agreed rules', 'The idea comes first', 'It does not have to be a story', 'which pose its people', 'It makes sense, and that is the test', 'The personality is clear', 'never a skill', 'Crying has to make sense', 'men only, men × women, women × men, women only', 'Rewards and penalties are varied', '#### What the stars mean', 'The story earns the star', '#### The trigger: when an event may come', 'The story needs nothing that the trigger does not name', '#### The agreed events: the bar', 'A Little Sour', '#### Prestige tier-ups', 'take the fame away')
def section(head):
    L = open(P).read().split('\n'); i = next(n for n, l in enumerate(L) if l.startswith(head)); out = [L[i]]
    for l in L[i + 1:]:
        if l.startswith(('# ', '## ', '### ')): break
        out.append(l)
    return '\n'.join(l for l in out if not l.startswith(('9. **The picture', "The event writers' rules, moved"))).strip()
def text(): return '\n\n'.join(section(h) for h in HEADS)
def missing(prompt): return [m for m in MUST if m not in prompt]
if __name__ == '__main__': print(text()); assert not missing(text())
