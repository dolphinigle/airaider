# E-0615 round 13 (D-1103 point 2162): mercs comment on at most two of the week's news. Edits on the accepted papers (E-0624's PA1m, PA2m, PA4m: the rarity-look faces);
# merge-r13.py keeps only the changed area. Usage: make-r13.py, then draw-r13.sh, then merge-r13.py
import os
here = os.path.dirname(os.path.abspath(__file__))
KEEP = "Everything else in the picture stays exactly as it is, pixel for pixel: {}. Every person is a grown adult with a mature face. All lettering is horizontal and easy to read. The only new words are the ones in quotation marks here, spelled exactly as written."
ROW = ("a comment row on the bare cream paper: at its left a square head-and-shoulders portrait, about 8 percent of the picture's height, painted in the same finish and with the same kind of flat "
       "coloured border band and pale wash behind the face as the portrait that is already under the lead story, and right beside it a white rounded speech bubble with a dark outline and a tail pointing left to the face, "
       "exactly like the bubble that is already under the lead story, only smaller, its dark lettering in the same font on two lines. ")
P = {
'C1': ('PA1m', "Edit the attached picture, a game's newspaper screen. Change only the left column under the heading \"News\". The tile \"Wolves Seen\" stays where it is. Directly under it comes " + ROW
  + "The portrait: a grey wolfkin man in his thirties, wolf head, dry look, one eyebrow raised, a plain dark collar, a green border band. His bubble: \"Don't look at me like that.\" Under this row the tile \"Well Repaired\", "
  "the same picture at the same size as now, moved down. The two small faded adverts at the bottom of the column, the boots and the bridge, are gone: the column has no room for them now; \"Well Repaired\" is a little taller than now, showing more of the same scene, so it ends just above the column's bottom edge. "
  + KEEP.format("the masthead, the calendar, the lead story with its text, chip, portrait and bubble, the whole right column")),
'C2': ('PA2m', "Edit the attached picture, a game's newspaper screen. Change only the left column under the heading \"News\". The tile \"New Lovers\" stays where it is. Directly under it comes " + ROW
  + "The portrait: a big green-skinned orc man in his forties with tusks, grinning, the same orc as in the lead story, a grey border band. His bubble: \"So that's where Odo keeps going.\" Under this row the tile \"Training Mishap\", "
  "the same picture at exactly the same width, height and proportions as now, never squashed, its round targets still round, moved down. Directly under it a second comment row made the same way: the portrait is the blonde elf woman of that tile, a grown woman in her thirties with pointed ears, a small crooked smile, a blue "
  "border band; her bubble: \"It only hurts when I laugh.\" This second row ends at the column's bottom edge. The tile \"Smithy Upgraded\" has moved below the edge and is not seen. The slim scrollbar on the column's right stays. "
  + KEEP.format("the masthead, the calendar, the lead story with its text, chips, portrait and bubble, the whole right column")),
'C4': ('PA4m', "Edit the attached picture, a game's popup window that shows one news story. Add only one thing: in the empty lower left of the popup window, under the two portraits and their names and left of the brass \"Close\" button, "
  "a comment row on the bare cream paper: at its left a square head-and-shoulders portrait, a little smaller than the two portraits above, painted in the same finish with the same kind of flat border band, in warm grey with a pale wash behind the face, no gold: a big green-skinned orc man in his forties with "
  "tusks, grinning; right beside it a white rounded speech bubble with a dark outline and a tail pointing left to the face, dark bold lettering on one or two lines: \"So that's where Odo keeps going.\" The popup window grows a little downward if the row needs the room, and the \"Close\" button stays at its lower right. "
  + KEEP.format("the big picture, its title, the story line, the two portraits with their names, the chips between them, the blurred paper behind")),
}
if __name__ == '__main__':
    for k, (src, t) in P.items(): open(f'{here}/prompts/{k}.txt', 'w').write(t + '\n'); print(k, len(t))
