"""Round 6 (the designer: "start with just one call that draws the entire thing with foregrounds etc, then, a separate call that extracts the background and foreground"): W the whole room, WF its front pieces lifted out on magenta, WB the same room with them taken away. Same words as layers.py."""
import pathlib, layers as L, tiers as T
H = pathlib.Path(__file__).resolve().parent
WHOLE = L.BACK.replace(' and its front furniture', '').replace("The floor in front of all this is open and runs on", "At the front of the room, out on the floor, stand its front pieces: {front}. They are waist high to a person or lower, each whole, with open floor behind and between them. The floor runs on")
WF = """The attached picture is a room of a 2D side-view game. The game builds the room from separate cut-out layers. Draw one layer alone: only the front pieces, {front}, with everything on them, in exactly the same place, size and look as in the attached picture, in the same wide 16:9 frame. Each piece is whole. Every other part of the picture is one flat, even magenta, #FF00FF: no walls, no floor, no other furniture, no shadow, and magenta shows through every gap.

"""
WB = """The attached picture is a room of a 2D side-view game. Paint the same picture again without its front pieces: {front}. Where they stood, show the floor and the wall behind them, finished in the same way. Everything else stays exactly as it is: the same frame, view, objects, places, colours and light. Nobody is in the room.

"""
if __name__ == '__main__':
    for k, (b, f) in L.R.items():
        (H/f'prompts/{k}-W.txt').write_text(WHOLE.format(room=b, front=f, mat='' if k == 'mine-T1' else ' and its building materials')+T.END)
        (H/f'prompts/{k}-WF.txt').write_text(WF.format(front=f)+T.STYLE+'\nNo text, letters or numbers anywhere.\n')
        (H/f'prompts/{k}-WB.txt').write_text(WB.format(front=f)+T.STYLE+'\nNo text, letters or numbers anywhere.\n')
