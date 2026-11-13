from edits9 import E, e, upd
# designer ruling: only the catkin lightning-magic apprentice outfit needs to become a grown man's outfit
upd('catkin','lightning-magic',
  clothing_subtype='scorched storm-weave suit and shoulder cape',
  clothing='a skintight storm-blue wool-and-leather battle suit, tunic and leggings scorched at the cuffs and knees, a short storm-grey shoulder cape pinned with a copper lightning-bolt brooch, copper wire wound round his furry forearms, a visible bulge at the crotch, amber-buckled boots')
E[('catkin','lightning-magic')]['why']+='; the replacement apprentice suit was then made a grown man\'s battle suit (designer: no youthful cues)'
# stale personalities that still restated the old twist
upd('wolfkin','lightning-magic',personality='sadistic, imperious, menacing, a thunderous temper; collects his tribute in person')
upd('wolfkin','throwing',personality='rough, smug, showy, secretly reliable; never enters a fight quietly')
upd('wolfkin','artistry',personality='flamboyant, smug, flirtatious, attention-hungry; dances on any table that will hold him')
