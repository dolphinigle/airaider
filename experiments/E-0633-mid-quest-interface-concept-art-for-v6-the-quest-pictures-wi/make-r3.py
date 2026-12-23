# E-0633 round 3. The designer on R2C, verbatim: "dont show the unit icons on top left. The buff/debuff should be shown down somewhere,
# can you mock it. -- looks good otherwise." Three edits of R2C: the top-left keeps only the quest's two mods; the boost (Maren, the
# foes weak to her Spirit) and the hamper (Tamsin, they resist her Physical) move onto the merc cards in the bottom strip:
# R3A a badge on the face's corner; R3B a small tab on the card's top edge with the type and the arrow; R3C on the damage pair itself.
import os, importlib.util
here = os.path.dirname(os.path.abspath(__file__))
s = importlib.util.spec_from_file_location('r1', os.path.join(here, 'make-r1.py')); r1 = importlib.util.module_from_spec(s); s.loader.exec_module(r1)
HEAD = ("Edit the attached picture, a quest scene of a medieval fantasy mercenary company game with its mid-quest interface. Keep "
        "everything exactly as it is, except two changes. First, at the top-left remove the two small merc faces with their element "
        "icons and arrows, so only the quest's two modifier icons stay there (the grey mist, the bone), moved to the top-left corner. "
        "Second, show on the merc cards in the bottom strip how this quest's foes treat each merc's damage: Maren is boosted (the foes "
        "are weak to her Spirit damage), Tamsin is hampered (the foes resist her Physical damage), Hesk is neither and shows nothing. ")
SPIRIT = "a small Spirit icon (a pale white-gold halo ring with soft rays, not a flame)"
PHYS = "a small Physical icon (a plain grey fist)"
V = {
 'R3A': HEAD + ("Show it as a round badge pinned on the bottom-right corner of the merc's face: on Maren's face " + SPIRIT + " in a "
      "green-rimmed badge with a small green up arrow; on Tamsin's face " + PHYS + " in a red-rimmed badge with a small red down arrow. "),
 'R3B': HEAD + ("Show it as a small tab rising from the top edge of the merc's card, like a bookmark: on Maren's card a green tab with "
      + SPIRIT + ", a green up arrow and \"Weak\"; on Tamsin's card a red tab with " + PHYS + ", a red down arrow and \"Resists\". "),
 'R3C': HEAD + ("Show it on the damage pair itself: on Maren's card the sword icon before the damage number becomes " + SPIRIT + " with "
      "a small green up arrow, the number green; on Tamsin's card it becomes " + PHYS + " with a small red down arrow, the number red; "
      "Hesk's stays the plain sword and a white number. "),
}
V = {k: v + r1.STYLE + "\n" for k, v in V.items()}
if __name__ == '__main__':
    for k, v in V.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))

# The designer, while R3A-C drew: "oh i want you to mock the interface too when a boss appears and their splash in on screen, like in v5."
# and "and mock the critical moment when the boss is defeated". v5's boss intro (Run.tsx BossIntro, pt 184): the boss's picture large,
# "Boss · <type>", its name, its ability with its rule, each mod with its effect in small; a click closes it. v5's big beat (pt 183): a
# fast cut-in with the merc's splash and the move's name, a zoom, slow motion on the kill. Both are edits of the crypt boss final
# (crypt-8), laid out as R2C. The ability and mods are examples (*Claude's*), not v5 data.
LAYOUT = ("The second attached picture is the accepted layout of this game's mid-quest interface: the quest's title \"Lay the Hollow "
          "Marshal to Rest\" over \"The Necropolis\" and the route rail at the top centre (the squad's tiny faces now on the seventh "
          "stop, the boss, \"7/8\"), the controls at the top-right, the quest's two modifier icons at the top-left, the see-through "
          "strip along the bottom with the three merc cards (face in its rarity frame, name, health bar with numbers, icon-number "
          "pairs, item) and the loot and \"Win\" gauge at its right. ")
BI = ("Edit the first attached picture, a boss fight in a crypt hall of a medieval fantasy mercenary company game: the squad at the left, "
      "the Hollow Marshal, a tall armoured skeleton general in a red cape with a laurel shield, at the right. " + LAYOUT +
      "Show the moment the boss appears, before the fight starts: the whole scene and the interface dimmed under a dark see-through "
      "veil, the interface still faintly there; over it, the boss's splash: a large painted full-body portrait of the Hollow Marshal "
      "rising at the right half of the screen, three quarters of the screen tall, his shield raised, his eye sockets glowing violet, a "
      "red glow behind him, painted in the game's rich splash-art finish; at the left half, on a soft see-through dark band, his "
      "introduction in clean lettering: small \"Boss · Skeletons\", his name large \"The Hollow Marshal\", his ability in gold "
      "\"Shield Wall\" with its rule in small light letters \"Takes half damage while his shield is raised\", then his two mods, "
      "each a small round icon with its name in gold and its effect in small letters: \"Bone Armour\" \"Resists Physical damage\", "
      "\"Grave Call\" \"Raises a fallen skeleton once\"; at the bottom of the band, small and faint, \"Click to begin\". ")
BK = ("Edit the first attached picture, a boss fight in a crypt hall of a medieval fantasy mercenary company game: the squad at the left, "
      "the orc Hesk swinging his axe into the Hollow Marshal, a tall armoured skeleton general in a red cape, at the right. " + LAYOUT +
      "Lay this picture's interface out exactly like it, and show the critical moment the boss is defeated, the killing blow in slow "
      "motion: the view pushed in a little on the strike, the edges of the screen darkened; Hesk's axe landing in a burst of white-gold "
      "light on the boss, the boss staggering back, cracks of violet light breaking through his armour; a large damage number "
      "\"1,284\" bursting up from the hit with a red-gold \"CRIT\" stamp beside it; the boss's long gold-rimmed health bar under the "
      "route rail emptied, shattering into gold shards, with \"The Hollow Marshal\" on it; a fast cut-in band slashing diagonally across "
      "the upper left of the screen with Hesk's painted splash portrait (a broad green-skinned orc in a fur mantle and mail, roaring, "
      "axe raised) and his move's name in bold \"Final Cleave\". Every other figure holds still, waiting. ")
V2 = {'R3BI': BI + r1.STYLE + "\n", 'R3BK': BK + r1.STYLE + "\n"}
if __name__ == '__main__':
    for k, v in V2.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))

# The designer, right after: "the freeze frames*". So the boss's defeat is a freeze frame: the action stops dead at the instant of the
# killing blow and holds. R3BK (above) the held frame after the hit, with the cut-in; R3BF the impact freeze frame itself, the instant
# of contact, stylised like an anime impact frame.
BF = ("Edit the first attached picture, a boss fight in a crypt hall of a medieval fantasy mercenary company game: the squad at the left, "
      "the orc Hesk swinging his axe into the Hollow Marshal, a tall armoured skeleton general in a red cape, at the right. " + LAYOUT +
      "Lay this picture's interface out exactly like it, and show the freeze frame at the instant the killing blow lands on the boss: "
      "the whole action stopped dead and held, drawn like an anime impact frame: the scene drained to stark high-contrast black and "
      "deep red, the figures as bold dark silhouettes with sharp white rim light; only the strike in full colour, Hesk's axe meeting "
      "the boss's chest in a white-gold flash with a ring of shockwave frozen around it; thin speed lines radiating from the hit to the "
      "screen's edges; the boss's long gold-rimmed health bar under the route rail at its last sliver, the sliver bright red; the "
      "interface itself stays in its normal colours over the frozen scene. ")
V3 = {'R3BF': BF + r1.STYLE + "\n"}
V2['R3BK'] = V2['R3BK'].replace("show the critical moment the boss is defeated, the killing blow in slow motion:",
    "show the critical moment the boss is defeated, held as a freeze frame just after the killing blow, the action stopped and still:")
if __name__ == '__main__':
    for k, v in {**V2, **V3}.items():
        open(os.path.join(here, 'prompts', k + '.txt'), 'w').write(v); print(k, len(v))
