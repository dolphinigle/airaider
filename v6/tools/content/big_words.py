"""Writes the words of the big kinds, which the game never holds open: content/big/<language>/<module>/<kind>/<file>.json.

"about" stands in the place of a language for what only the AI reads. A key a line, sorted, so that git and the reader find a line fast.
"""
import json

from rows import CONTENT, straight


def write_big(path, words):
    file = CONTENT / "big" / path
    file.parent.mkdir(parents=True, exist_ok=True)
    words = straight(words)
    say = lambda value: json.dumps(value, ensure_ascii=False)
    file.write_text("{\n" + ",\n".join(f"  {say(key)}: {say(words[key])}" for key in sorted(words)) + "\n}\n", encoding="utf-8")
