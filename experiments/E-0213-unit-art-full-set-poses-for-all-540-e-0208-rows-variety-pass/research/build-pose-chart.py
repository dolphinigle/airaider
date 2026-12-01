"""Builds pose-chart.json and pose-chart.md from one data source (E-0213 research)."""
import json, sys, os

OUT = sys.argv[1]

H, K, L, S, C = "heavy", "hunk", "lean", "slender", "curvy"
ALLB = [H, K, L, S, C]
LONG, POLE, ONE, SHIELD, DUAL, BOW, GUN, THROWN, CAST, BARE, COMP, TOOL = (
    "long two-hander", "polearm", "one-hand blade", "shield", "dual", "bow/crossbow",
    "firearm", "thrown", "staff/caster", "bare hands/claws", "companion", "tool/work")
ALLW = [LONG, POLE, ONE, SHIELD, DUAL, BOW, GUN, THROWN, CAST, BARE, COMP, TOOL]

meta = {
    "experiment": "E-0213",
    "date": "2026-11-14",
    "purpose": "Named pose options per slot, enough to keep 45 mercs in one table (and 540 overall) varied. Every sprite pose obeys E-0206 pose-writer-rules.md; the splash obeys its splash rules.",
    "not_repeated": "E-0041 research/poses.json (Fire Emblem Heroes and Live A Hero: principles and three splash ideas per weapon) is still the base pool. This chart adds new poses; where an entry is close to an E-0041 idea it says so.",
    "how_to_use": [
        "Pick by the row's body and gear: each entry is tagged with builds and weapon kinds. Swap the generic weapon for the row's gear and keep its place (upright at the side, planted, slung).",
        "One id per table per slot for the splash: no two mercs in a 45-row table share a splash id. Idle, serious and victory ids may repeat at most twice in a table, never in the same skill across races.",
        "Splash mix per 45-row table: about 30 standing or striding, 8 kneeling, crouching or sitting, 3 to 4 floating (casters), the rest companion or two-in-one beast-form poses.",
        "Every sprite line here already says where the feet are, faces right, and keeps raised hands at head height or below. Keep that when you adapt it.",
        "Leisure and rest must read apart: if rest eats, leisure does not (entries marked food or drink say so).",
        "In leisure, rest and victory, add where the weapon is if the line does not: slung on the back, leaning upright beside the feet, or laid down beside them.",
    ],
    "build_tags": {
        "heavy": "bara, bear, musclegut (men); thick (women)",
        "hunk": "hunk, mature (men); athletic (women)",
        "lean": "lean (men); athletic or slender (women)",
        "slender": "slender (both)",
        "curvy": "curvy, voluptuous (women)",
    },
    "weapon_tags": {
        LONG: "greatsword, zweihander, greataxe, war hammer, maul, meteor hammer",
        POLE: "spear, halberd, glaive, harpoon, banner pole",
        ONE: "sword, sabre, axe, club, mace, dagger, knife used alone",
        SHIELD: "any one-hand weapon with a shield; tower shield",
        DUAL: "two blades, two pistols, blade and pistol",
        BOW: "longbow, recurve, crossbow",
        GUN: "flintlock pistol, musket, blunderbuss, hand cannon",
        THROWN: "throwing knives, axes, javelins, bombs, flasks",
        CAST: "staff, rod, wand, tome, hymnal, holy symbol, drum or horn as a focus",
        BARE: "fists, wraps, claws, fangs, tail (natural weapons)",
        COMP: "a companion animal the sheet gives",
        TOOL: "work tools as weapons: cleaver, pickaxe, mallet, sickle, shears, whip, rope",
    },
}

games = [
    {"game": "Live A Hero (Lifewonders, 2020-)",
     "took": "Anthro men with real hairstyles in a colour apart from the fur (Ryekie the tiger: orange hair; Barrel the wolf: brown hair; Astosis the lion: an orange-to-gold gradient mane). Big bara and hunk bodies posed as showy performers: a hero is live-streamed, so the card art plays to the camera (flex, cape flick, salute). Each hero's signature object becomes his pose: Shoen's giant calligraphy brush, Kyoichi's triangle ruler, Barrel's twin sheriff pistols, Kalaski's camera, Akashi's baseball bat. Alternate forms change the whole mood: 'Drunken Tiger' Ryekie fights drunk with a folding fan. Off-duty hobbies are written into the profiles (curry cooking, calligraphy, origami, bonsai, the gym, model collecting, swimming), and they became leisure moments here. The designer points to Ryekie's surprised face as the model for cartoon shock faces (in the pose rules: the eyes turned to big white circles or dots, a squiggle mouth, a huge sweat drop).",
     "sources": ["https://liveahero-wiki.github.io/charas/", "https://liveahero-wiki.github.io/charas/ryekie/", "https://liveahero-wiki.github.io/charas/barrel/", "https://liveahero-wiki.github.io/charas/shoen/", "https://liveahero-wiki.github.io/charas/kalaski/", "https://liveahero-wiki.github.io/charas/mokdai/", "https://liveahero-wiki.github.io/charas/akashi/", "https://liveahero-wiki.github.io/charas/monomasa/", "moegirl infobox via search snippets: Ryekie (orange hair, beastman), Barrel (brown hair, wolf, beastman), Astosis (orange and gold gradient hair, lion, cape, scepter)"]},
    {"game": "Tokyo Afterschool Summoners / Housamo (Lifewonders, 2016-)",
     "took": "The same studio's larger cast of anthros (wolf, dog, lion, fox, hyena, water buffalo, goat, shark, dragon) shows which species carry hair: the Hokkaido wolf god Horkeu Kamui has silver hair, a circlet, a cape and a very tall frame. Grounded, heavy poses: sitting with one knee up, a delinquent squat, arms folded with the weapon slung, a fist-and-palm martial salute. Slice-of-life event cards gave off-duty moments with one prop.",
     "sources": ["https://en.wikipedia.org/wiki/Tokyo_Afterschool_Summoners", "moegirl infobox via search snippet: Horkeu Kamui (silver hair, yellow eyes, 209 cm; appeal tags circlet, cape, anklet, ice blade, wolf, beastman)"]},
    {"game": "Goddess of Victory: NIKKE (Shift Up, 2022-)",
     "took": "How to hold guns. Long guns rest muzzle-up on the shoulder or hang diagonally across the hips muzzle-down; pistols come up beside the cheek with the muzzle up; the heaviest weapons are cradled against the chest or sat on. Lobby art keeps the gun in the picture as part of the silhouette. Its famous rear-view cover-shooting stance is a back view, which our rules rule out, so only the front-facing lobby and burst holds are used here.",
     "sources": ["https://www.imfdb.org/wiki/Goddess_of_Victory:_Nikke (search snippets: 'Privaty cradles her SMG in the lobby', 'Anis with her launcher in her lobby pose', 'Red Hood poses with her AMR')", "https://danbooru.donmai.us/posts?tags=nikke%27s_shooting_pose_%28meme%29 (the rear-view shooting stance)"]},
    {"game": "Granblue Fantasy (Cygames)",
     "took": "Full-body standing art with an oversized weapon running the diagonal, and calm, poised power stances: an elbow on a planted tower shield, a two-hander drawn from the back, a weapon dragged by one hand. The Draph race shows both bara men and curvy women in the same pose language.",
     "sources": ["general knowledge of the game's character art (no fetchable pose source)"]},
    {"game": "Arknights (Hypergryph)",
     "took": "Full-body operator art (the closest match to our head-to-feet splash): a mundane prop used as a weapon, a reverse-grip knife along the forearm, juggled blades, an operator sitting against a large companion. Elite 2 art often switches to seated or crouched poses.",
     "sources": ["https://arknights.wiki.gg/wiki/Illustrators", "general knowledge of the operator galleries"]},
    {"game": "Blue Archive (Nexon / Yostar)",
     "took": "Memorial-lobby art is a single off-duty moment, often seated, with one prop. Fetched examples: Kayoko sitting at the top of stairs with her hands on her knees; Kirara sitting on a desk painting her nails. The chibi win animations gave in-character victory poses (V-sign, a smug nod, a little hop).",
     "sources": ["https://www.gundamplanet.com/collections/blue-archive/products/1-7-kayoko-dress-memorial-lobby-ver-blue-archive", "https://www.bigbadtoystore.com/product/blue-archive-kirara-memorial-lobby-ver-1_7-scale-figure-198707"]},
    {"game": "Genshin Impact and Honkai: Star Rail (HoYoverse)",
     "took": "Floating caster splashes (cross-legged, reclining on air, conducting the element like a baton) and per-character idle animations that are tiny personal habits: Xianyun cleaning her glasses, Nahida sitting cross-legged with her eyes closed, Ororon raising a hand to listen. These fed leisure and rest.",
     "sources": ["https://sportskeeda.com/esports/genshin-impact-4-4-xianyun-gaming-idle-animations-combat-gameplay", "https://gamerant.com/genshin-impact-idle-animations-yae-miko-ganyu/", "https://www.sportskeeda.com/esports/genshin-impact-ororon-gameplay-leaks-idle-animations-elemental-skill-burst"]},
    {"game": "Azur Lane (Manjuu / Yostar)",
     "took": "Lobby skins that recline or sit (on the floor, propped on one elbow) with one hobby prop: a teacup, a book, a fan. These became reclining splashes and leisure moments.",
     "sources": ["general knowledge of the skin art"]},
    {"game": "Fighting games (Street Fighter, Tekken, King of Fighters): victory screens only",
     "took": "A one-beat in-character win pose for every fighter: a gi tug, a thumbs-up, a flex, a bow, a beckoning taunt, a dusted-off shoulder. This is the best catalogue of short, readable victory poses that fit a narrow box.",
     "sources": ["general knowledge"]},
]

caveat = ("Many of the art sources would not load for a text fetch: Moegirl, TV Tropes, pixiv, Namuwiki and IMFDB are behind Cloudflare or blocked. "
          "The facts quoted above come from pages that did load (the Live A Hero wiki and Wikipedia) and from search snippets of the blocked pages. "
          "Pose descriptions are in our own words, built from those facts and from general knowledge of the games' art. No character's art is copied.")

# ---------------- SPLASH ----------------
# (id, name, pose, builds, weapons, posture, source, note)
splash = [
 ("SP01", "Sheriff's draw", "Loose three-quarter stance, feet apart: one pistol raised muzzle-up beside the cheek, the other hand resting on the second gun at the hip, a cocky half-smile at the viewer.", [K, L, C], [GUN, DUAL], "standing", "LAH (Barrel's twin sheriff pistols)", ""),
 ("SP02", "Smoke off the muzzle", "Weight on the back foot, hip cocked: blowing the smoke off a pistol muzzle held at the lips, the free hand on the hip, eyes on the viewer over the barrel.", [L, S, C], [GUN], "standing", "NIKKE / western", ""),
 ("SP03", "Low-ready long gun", "Standing tall, feet a stride apart: the musket held in both hands diagonally across the hips, muzzle down toward the front foot, a calm, level stare.", ALLB, [GUN, BOW], "standing", "NIKKE lobby", ""),
 ("SP04", "Barrel up on the shoulder", "Feet wide: the long gun stood near-vertical on the near shoulder, muzzle high past the head, one hand on the grip, the other arm hanging loose, a wide grin.", [H, K, C], [GUN, LONG, POLE], "standing", "NIKKE (Red Hood's rifle)", ""),
 ("SP05", "Throne of iron", "Sitting on the heavy weapon laid on its side (a hand cannon, a hammer head), one ankle crossed over the knee, elbow on the knee, chin on the fist, smirking.", [H, K, C], [GUN, LONG], "sitting", "NIKKE lobby", "the weapon is the seat, not scenery"),
 ("SP06", "Ramrod kneel", "Kneeling on one knee, the musket upright in front: one hand drives the ramrod down the barrel, the other grips the barrel, eyes up at the viewer.", ALLB, [GUN], "kneeling", "18th-century musket drill; NIKKE reload cut-ins", ""),
 ("SP07", "Crossed pistols", "Feet apart, square to the viewer: two pistols crossed at the wrists in front of the chest, muzzles up past the shoulders, a hard stare over the crossed barrels.", [K, L, S, C], [GUN, DUAL], "standing", "NIKKE / GBF gunslingers", ""),
 ("SP08", "Pistols both ways", "Wide stance, arms flung out to both sides, a pistol in each hand pointing left and right, the head turned to the viewer with a fierce grin.", [K, L, C], [GUN, DUAL, THROWN], "standing", "NIKKE burst / GBF", ""),
 ("SP09", "Hip-braced cannon", "Deep side stance, back leg straight: a hand cannon braced on the hip with both hands and firing to the side, a puff of smoke, teeth gritted against the recoil.", [H, K, C], [GUN], "standing", "NIKKE burst", "fire to the side, never at the viewer"),
 ("SP10", "Strongman flex", "Feet planted wide: one arm curled in a biceps flex beside the head, the other hand holding the axe hanging head-down by the leg, laughing big.", [H, K], [LONG, ONE, TOOL, BARE], "standing", "LAH", ""),
 ("SP11", "Folded arms, hilt over the shoulder", "Weight on one leg, arms folded high across the chest, the slung greatsword's hilt rising over one shoulder, chin lifted, a stern look down the nose or snout.", [H, K], [LONG, DUAL, POLE], "standing", "LAH / Housamo", ""),
 ("SP12", "Lean on the planted pole", "The spear or staff planted upright, a shoulder leaned into the shaft, one ankle crossed over the other, the free hand on the hip, a lazy smile.", [L, S, C], [POLE, CAST], "standing", "GBF", ""),
 ("SP13", "Swing round the pole", "One hand gripping the planted upright spear at head height, the body leaning out to the side away from it, one foot hooked behind the shaft, hair swinging.", [L, S, C], [POLE, CAST], "standing", "GBF", "both feet on the ground, safe in a skirt"),
 ("SP14", "Delinquent squat", "Low squat on the balls of both feet, knees wide, forearms on the knees, the sword upright point-down between the feet, head tilted, a toothy grin.", [K, L], [ONE, LONG, DUAL, BARE], "crouching", "Housamo / Blue Archive delinquents", "trousers or a long coat; not in a short skirt"),
 ("SP15", "Pivot and hair sweep", "Turning on the ball of one foot, one hand sweeping the hair back, the rapier held low behind the hip, the body three-quarter front, eyes on the viewer.", [L, S, C], [ONE, CAST], "standing", "GBF / FEH", "keep it three-quarter front, never a back view"),
 ("SP16", "Air lotus", "Floating a hand's width off the ground, legs crossed, hands palm-up on the knees with a small flame or orb over each, eyes half-open on the viewer, hair drifting up.", [L, S, C, K], [CAST], "floating", "Genshin wish art / HSR", ""),
 ("SP17", "Reclining on air", "Floating as if on an invisible chaise, propped on one elbow, ankles crossed, a spell orb twirling on one fingertip, a smug look at the viewer.", [S, C, L], [CAST], "floating", "Genshin / Azur Lane", ""),
 ("SP18", "Conductor", "Up on the toes of one foot: the staff raised in one hand like a baton, the other hand open and sweeping, ribbons of the element looping round the body.", [S, C, L], [CAST], "standing", "HSR / Genshin", ""),
 ("SP19", "Candle in the hands", "Standing with one knee bent in: a small flame, frost or light cupped in both hands at the chest like a candle, a soft smile at the viewer over it.", [S, C, K], [CAST], "standing", "Genshin / FEH healers", ""),
 ("SP20", "Blood ribbon", "Feet apart, hip cocked: one palm open with a ribbon of blood light curling up into a floating crimson blade, the other hand at the lips, a sly smile.", [L, S, C, K], [CAST, ONE], "standing", "Arknights / GBF dark", "glow, no gore"),
 ("SP21", "Raised holy sign", "Standing straight, heels together: the holy symbol held up at shoulder height toward the viewer with light behind it, the other hand on the chest, a stern face.", [K, H, S], [CAST, SHIELD], "standing", "FEH clerics / GBF", ""),
 ("SP22", "Hand-on-heart vow", "Upright, one heel tucked to the other arch: a fist over the heart, the other hand on the pommel of the sword planted point-down, a steady look at the viewer.", [K, H, S, C], [ONE, SHIELD, LONG], "standing", "FEH / GBF paladins", "close to the E-0041 planted-pommel pose; this one is one-handed with a vow"),
 ("SP23", "Elbow on the tower shield", "The tower shield planted upright on its rim beside him, one elbow propped on its top edge, the sword loose point-down in the other hand, ankles crossed.", [K, H, C], [SHIELD], "standing", "GBF", ""),
 ("SP24", "Back to the planted blade", "The greatsword or tower shield planted upright, his back leaned against it, facing the viewer, arms folded, one boot sole flat against it, a bored look.", [H, K], [LONG, SHIELD], "standing", "Housamo", ""),
 ("SP25", "Draw from the back", "Stepping forward: one hand reaching over the shoulder draws the greatsword from the back sheath, the blade half out and rising above the head, the other hand reaching out.", [K, L, H], [LONG], "standing", "FEH / GBF", ""),
 ("SP26", "Reverse grip along the arm", "Knees bent in a crouch: a dagger in reverse grip laid flat along the forearm in front of the face, the other hand low and open, eyes over the blade.", [L, S, C], [DUAL, ONE, THROWN], "crouching", "Arknights", ""),
 ("SP27", "Juggled knives", "One foot crossed behind the other: three throwing knives tumbling in an arc between the hands at chest height, a sly grin at the viewer.", [L, S, C], [THROWN], "standing", "Arknights / circus", "close to E-0041's fan of knives; this one is mid-juggle"),
 ("SP28", "Bow held out like a banner", "Side stance, feet apart: the bow held upright at arm's length by the grip, the other hand drawing an arrow from the hip quiver, an arrow shaft between the teeth.", [L, S, K], [BOW], "standing", "FEH / GBF archers", ""),
 ("SP29", "Sky shot", "Front foot planted, back heel up, the body arched back: the bow at full draw aimed up at a steep angle, the drawing elbow high, the face turned to the viewer.", [L, S, C], [BOW], "standing", "FEH", "E-0041 has the level full draw; this one aims up"),
 ("SP30", "Cradled crossbow", "Hip cocked: the crossbow cradled against the chest, stock under the arm and the prod up by the shoulder, the other hand sliding a bolt into the groove.", [K, L, C, H], [BOW, GUN], "standing", "NIKKE (Privaty cradling her SMG)", ""),
 ("SP31", "Pillowed on the companion", "Sitting on the ground, leaning back against the big companion lying curled behind, one knee up with an arm draped over it, both looking at the viewer.", ALLB, [COMP], "sitting", "Arknights / GBF", ""),
 ("SP32", "Shoulder stole", "Standing with one hip out: the small companion (fox, cat, ferret, hawk) draped round the shoulders like a stole, one hand scratching its chin, a grin.", [L, S, C, K], [COMP], "standing", "Genshin / Arknights", "only for small companions"),
 ("SP33", "Cheek to cheek", "Crouched on the heels beside the sitting companion, one arm round its neck, cheek pressed to its head, both looking at the viewer.", ALLB, [COMP], "crouching", "FEH / Housamo", ""),
 ("SP34", "Claws flared", "Half crouch, one foot forward: both clawed hands spread at shoulder height, claws out, tail lashing, fangs bared in a grin.", [K, L, H], [BARE], "crouching", "LAH / Housamo", ""),
 ("SP35", "Fist-and-palm salute", "Feet together: a fist pressed into the open palm in front of the chest, a small bow of the head, the eyes staying up on the viewer.", [K, H, L, S], [BARE, ONE], "standing", "Housamo / kung-fu films", ""),
 ("SP36", "Ring entrance", "Feet wide, chest out: both arms raised in a double-biceps flex, roaring with laughter, the weapon slung or planted beside him.", [H, K], [BARE, LONG, TOOL], "standing", "LAH (the Wrestler units)", ""),
 ("SP37", "Dragging the weapon", "Walking from left to right: the greataxe dragged behind by one hand, its head scraping the ground, the other hand loose, a bored, half-lidded look at the viewer.", [H, K], [LONG, TOOL, POLE], "standing", "GBF / Arknights", ""),
 ("SP38", "Knight's kneel", "Kneeling on one knee: the sword laid flat across the raised thigh with both hands on it, head up, a steady look.", ALLB, [ONE, LONG, SHIELD], "kneeling", "FEH / FGO", ""),
 ("SP39", "Seiza with the blade", "Kneeling on the heels, back straight, hands on the thighs, the sheathed blade laid at the side, eyes calm on the viewer.", [L, S, K, C], [ONE, DUAL], "kneeling", "Housamo / Arknights", ""),
 ("SP40", "Cross-legged with the weapon in the lap", "Sitting cross-legged on the ground, the weapon across the lap, one elbow on the knee and the chin in the hand, a smirk.", ALLB, [ONE, DUAL, GUN, CAST, TOOL], "sitting", "Housamo / Blue Archive", ""),
 ("SP41", "One knee up", "Sitting on the ground with one knee up and the forearm draped over it, the other leg folded, the weapon leaned upright against the shoulder.", [H, K, L], [LONG, POLE, GUN, BOW], "sitting", "LAH / Housamo", ""),
 ("SP42", "Hero landing", "One knee and one fist on the ground, the other hand holding the weapon out to the side, head up, hair and coat settling.", [K, L, C, H], [ONE, LONG, BARE, POLE], "crouching", "LAH superheroes", ""),
 ("SP43", "Reclined on one elbow", "Lying on one side on the ground, propped on an elbow, the top leg bent over, the weapon laid along the body, an inviting smile.", [C, S, K], [ONE, CAST, BOW, THROWN], "lying", "Azur Lane", "splash only; the panel is square, so this fits"),
 ("SP44", "Batter's wait", "Side stance, front foot lifted a little: the club, mace or hammer held up behind the head like a batter waiting, eyes on the target to the side.", [K, H, L], [ONE, LONG, TOOL], "standing", "LAH (Akashi's bat)", ""),
 ("SP45", "Giant brush stroke", "A wide step: the oversized tool (brush, ladle, pickaxe) swept in an arc that leaves a trail of ink, steam or sparks curving round the body.", [K, H, L], [TOOL, CAST], "standing", "LAH (Shoen's calligraphy brush, Kyoichi's ruler)", ""),
 ("SP46", "Finger frame", "Weight on one hip: both hands make a rectangle frame held toward the viewer at face height, one eye squinting through it, the tool or weapon slung.", [S, C, L], [TOOL, CAST, THROWN], "standing", "LAH (Kalaski the photographer)", "for artistry and lore"),
 ("SP47", "Drunken fighter", "Swaying on one foot, the other knee lifted: swigging from a gourd, the weapon held low and loose in the other hand, cheeks flushed, eyes half-lidded.", [H, K, L], [ONE, POLE, BARE, CAST], "standing", "LAH ('Drunken Tiger' Ryekie)", ""),
 ("SP48", "Fan over the mouth", "Hip cocked, feet crossed: an open folding fan (or a fanned hand of cards, or a ledger) over the mouth, the eyes smiling over it at the viewer.", [S, C, L], [TOOL, CAST, THROWN], "standing", "LAH ('Drunken Tiger' fan)", "for negotiation, roguery, leadership"),
 ("SP49", "Hands behind the head", "One hip cocked, hands clasped behind the head, elbows out, twin hilts crossed over the shoulders from a back harness, an easy grin.", [L, S, K, C], [DUAL, ONE], "standing", "GBF / Arknights", ""),
 ("SP50", "Tossed and caught", "Feet apart: the war hammer or cleaver spinning in the air above the open hand, about to be caught, the other hand on the hip, a cocky look.", [K, H, C], [LONG, ONE, TOOL, THROWN], "standing", "fighting games / GBF", "keep the spinning tool inside the panel"),
 ("SP51", "Edge test", "Hip cocked: the blade held upright at face height, a thumb drawn along the edge, the other hand on the hip, eyes sliding from the edge to the viewer.", [K, L, S, C], [ONE, LONG, TOOL], "standing", "Housamo", "E-0041 has the blade near the face; this one tests the edge"),
 ("SP52", "Wraps tied with the teeth", "One foot forward: tying off a hand wrap with the teeth, the wrapped fist already raised, eyes on the viewer.", [K, H, L], [BARE], "standing", "Housamo boxers", ""),
 ("SP53", "Tail in hand", "Contrapposto: the tail curled forward round one leg, its tip held loosely in one hand, the weapon upright in the other, a teasing look.", [C, S, L, K], ALLW, "standing", "LAH / Housamo", "wolfkin, catkin and dragonkin only"),
 ("SP54", "Cape wings", "Arms out wide holding the cloak's edges like wings, the staff or weapon hanging from one hand inside the cloak, chin up.", [K, L, S, C], [CAST, ONE], "standing", "FEH dark mages", "close to E-0041's floating cape-wings; this one is standing"),
 ("SP55", "Strut", "Mid-stride from left to right, the weapon carried upright at the side, the free arm swinging, the coat swinging, the face turned to the viewer.", ALLB, ALLW, "standing", "LAH entrances", "the safest pose for any row"),
 ("SP56", "Hat-brim tip", "One boot crossed in front of the other: two fingers tipping the hat brim, the long gun or bow cradled upright in the other arm, a half-smile.", [K, L, C], [GUN, BOW], "standing", "LAH (Barrel the sheriff)", "needs a hat in the outfit; otherwise a two-finger salute off the brow"),
 ("SP57", "Two-in-one beast form", "The merc front and centre in their own form, the beast form behind mirroring the same pose, larger, both looking at the viewer.", ALLB, ALLW, "standing", "rule (D-0580, D-0586)", "required for beast-form rows; pick a front pose from this list"),
]

# ---------------- IDLE ----------------
idle = [
 ("ID01", "Order arms", "Feet apart, facing right: the spear, staff or musket upright, its butt beside the right boot, the right hand on the shaft at shoulder height, the left arm loose.", [POLE, GUN, CAST], "musket drill"),
 ("ID02", "Shoulder arms", "Feet apart, facing right: the musket or spear held upright against the right shoulder, the butt in the right palm at the hip, the left hand loose at the side.", [GUN, POLE], "musket drill"),
 ("ID03", "Low point", "Front foot forward toward the right, knees soft: the sword held low at the right side, point angled down ahead, the left hand on the scabbard at the hip.", [ONE], "FEH"),
 ("ID04", "Greatsword upright at the side", "Boots planted wide, facing right: the greatsword held upright at the right side by the grip at hip height, blade pointing up, the left fist balled.", [LONG], "rule"),
 ("ID05", "Pommel hand", "Feet apart, facing right: the greatsword or hammer planted head-down beside the right boot, the right hand resting on the pommel, the left thumb hooked in the belt.", [LONG, TOOL], "rule"),
 ("ID06", "Hand on the slung hilt", "Feet apart, weight back, facing right: the greatsword slung on the back, the right hand gripping the hilt above the left shoulder, the left fist low.", [LONG, DUAL], "GBF"),
 ("ID07", "Shield first", "Feet staggered, left foot forward, facing right: the shield on the left arm turned to the right at chest height, the sword low behind the right hip.", [SHIELD], "E-0041"),
 ("ID08", "Reverse-grip coil", "Knees bent, on the balls of the feet, facing right: both daggers in reverse grip at the hips, blades laid along the forearms.", [DUAL, ONE, THROWN], "Arknights"),
 ("ID09", "Bow at rest", "Feet apart, side-on to the right: the bow upright in the left hand at the side, an arrow nocked loosely, the right hand on the string at the hip.", [BOW], "FEH"),
 ("ID10", "Crossbow hanging", "Feet apart, facing right: the crossbow hanging muzzle-down from the right hand by the stock, its prod by the knee, the left thumb hooked in the belt.", [BOW], "NIKKE low carry"),
 ("ID11", "Pistol at the thigh", "Feet apart, facing right: the flintlock in the right hand pointing down along the thigh, the left hand resting on the second pistol in the belt.", [GUN, DUAL], "NIKKE"),
 ("ID12", "Pistol up", "Feet apart, facing right: the right elbow bent, the pistol muzzle-up at shoulder height, the left hand flat on the belt.", [GUN], "NIKKE lobby"),
 ("ID13", "Flame on the palm", "Feet apart, facing right: the staff upright in the left hand, a small flame, frost or light floating over the right palm at chest height.", [CAST], "E-0041 / Genshin"),
 ("ID14", "Tome under the arm", "Feet apart, facing right: a closed tome tucked under the left arm, the right hand open low at the side with sparks between the fingers.", [CAST], "FEH mages"),
 ("ID15", "Boxer bounce", "Front foot toward the right, back heel up: fists up at the chin, chin tucked, bouncing on the balls of the feet.", [BARE], "fighting games"),
 ("ID16", "Hunched claws", "Feet wide, knees bent, facing right: shoulders hunched, both clawed hands open at waist height, the tail low and lashing, fangs showing.", [BARE], "LAH / Housamo"),
 ("ID17", "Companion at heel", "Feet apart, facing right: the knee-high companion sitting at the right boot facing right, the merc's left hand resting on its head, the weapon in the right hand.", [COMP], "E-0041"),
 ("ID18", "Hawk on the arm", "Feet apart, facing right: the hawk perched on the left forearm held at chest height, the right hand on the weapon at the hip.", [COMP], "falconry"),
 ("ID19", "Knife flip", "Weight on the back foot, facing right: a throwing knife flipping in the right hand at waist height, the left hand ready at the bandolier.", [THROWN], "E-0041"),
 ("ID20", "Axe held up to block", "Feet planted wide, facing right: the greataxe held upright in front, haft vertical, both hands at chest height, the head beside his face.", [LONG, POLE], "rule"),
 ("ID21", "Spear forward-upright", "Left foot forward, facing right: the spear held upright in the right hand at arm's length forward, the butt by the right toe, the left hand on the hip.", [POLE], "GBF"),
 ("ID22", "Hand on the sheathed hilt", "Feet apart, relaxed, facing right: the sword sheathed at the left hip, the left hand on the scabbard, the right hand resting on the pommel.", [ONE], "iaido"),
 ("ID23", "Fan tap", "Feet apart, hip cocked, facing right: a closed folding fan or rolled ledger tapping the left palm, the weapon sheathed at the hip.", [TOOL, CAST], "LAH ('Drunken Tiger')"),
 ("ID24", "Tool at the ready", "Feet apart, facing right: the cleaver, pickaxe or mallet held upright at the right side by the handle, the left hand on the belt pouch.", [TOOL], "LAH work heroes"),
 ("ID25", "Holy symbol at the chest", "Feet together, facing right: the holy symbol held at chest height in the left hand, the mace hanging head-down from the right hand.", [CAST, ONE], "FEH clerics"),
]

# ---------------- SERIOUS ----------------
serious = [
 ("SE01", "Stacked hands on the pommel", "Feet apart, facing right: the sword planted point-down in front, both hands stacked on the pommel, chin down, a glare to the right.", [LONG, ONE], "rule"),
 ("SE02", "Ramming the charge", "Feet planted, facing right: the musket upright in front, the right hand driving the ramrod down the barrel, eyes up and narrowed to the right.", [GUN], "musket drill"),
 ("SE03", "Hammer cocked at the cheek", "Feet planted, facing right: the flintlock muzzle-up beside the right cheek, a thumb pulling back the hammer, the left hand at the chest, a sidelong stare.", [GUN], "NIKKE"),
 ("SE04", "Nocked and waiting", "Feet apart, facing right: an arrow nocked, the bow upright at the waist with the string half-drawn, staring hard to the right.", [BOW], "FEH"),
 ("SE05", "Kneeling sight", "Kneeling on the right knee, facing right: the crossbow shouldered and sighted level to the right, the prod close in front, one eye shut.", [BOW, GUN], "rule"),
 ("SE06", "Crossed blades crouch", "Low crouch on the balls of the feet, facing right: both blades in reverse grip crossed before the chest, eyes over them.", [DUAL], "E-0041"),
 ("SE07", "Stare down the snout", "Feet apart, facing right: arms folded, the weapon slung on the back, chin down, a cold stare down the nose or snout.", ALLW, "rule"),
 ("SE08", "Goggles down", "Feet apart, facing right: the goggles pulled down, a glowing flask held up at head height, the other hand on the bandolier.", [THROWN, TOOL], "rule"),
 ("SE09", "Blade by the face", "Side stance, facing right: the sword held upright a hand's width from the face, one eye visible past the blade, narrowed.", [ONE], "FEH"),
 ("SE10", "Over the rim", "Feet braced, facing right: the shield raised to the eyes, facing right, the sword's tip resting on its rim, only the eyes showing above it.", [SHIELD], "E-0041"),
 ("SE11", "Gathered power", "Feet apart, knees bent, facing right: both hands cupped at the chest around a glowing knot of the element, head bowed, eyes up.", [CAST], "Genshin"),
 ("SE12", "Blood oath", "Feet apart, facing right: a fist clenched at chest height glowing red from a cut across the palm, the bone dagger in the other hand, lips pressed thin.", [CAST, ONE], "GBF dark"),
 ("SE13", "Symbol thrust", "Front foot forward, facing right: the holy symbol thrust out at chest height toward the right, the other hand on the mace at the hip.", [CAST], "FEH clerics"),
 ("SE14", "Knuckle crack", "Feet wide, facing right: the clawed hands flexing at chest height, knuckles cracking, a snarl showing the fangs.", [BARE], "Housamo"),
 ("SE15", "Hackles up", "Feet apart, facing right: a hand on the companion's back, its hackles up and teeth bared, both staring to the right.", [COMP], "Arknights"),
 ("SE16", "Thumb on the guard", "Knees bent, facing right: the sword pushed a hand's width out of the sheath with the thumb, the right hand on the grip, eyes narrowed right.", [ONE, DUAL], "iaido"),
 ("SE17", "Spearhead by the face", "Feet apart, facing right: the polearm planted upright, the spearhead beside the face, both hands at head height on the shaft, leaning into it.", [POLE], "GBF"),
 ("SE18", "Pistol and cutlass", "Feet apart, facing right: a pistol and a cutlass crossed at the wrists at chest height, muzzle and blade up, a level stare.", [DUAL, GUN], "pirate films"),
 ("SE19", "Slow match", "Feet planted, facing right: the hand cannon hugged upright against the chest, muzzle up, the smouldering match held by the touch-hole.", [GUN], "hand-cannon history"),
 ("SE20", "Halt", "Feet apart, facing right: one hand raised palm-out at shoulder height, the other on the sword hilt, jaw set.", [ONE, LONG, POLE], "leadership"),
 ("SE21", "Arched brow", "Feet apart, hip cocked, facing right: arms crossed with a ledger or closed fan tucked under one, one eyebrow raised.", [TOOL], "LAH"),
 ("SE22", "Fan of knives", "Feet apart, side-on to the right: three knives fanned between the fingers at chest height, the other hand forward and palm out.", [THROWN], "E-0041"),
 ("SE23", "Axe on guard", "Feet planted wide, facing right: the greataxe held upright in front with both hands, haft vertical, its head beside the face, jaw set.", [LONG], "rule"),
 ("SE24", "Lantern raised", "Feet apart, facing right: a lantern held up at head height, the pickaxe in the other hand head-down by the boot, squinting right.", [TOOL], "mining"),
]

# ---------------- VICTORY ----------------
victory = [
 ("VI01", "V-sign wink", "Feet apart, facing right: a V-sign beside one eye with a wink, the weapon upright in the other hand.", ALLB, "Blue Archive / LAH"),
 ("VI02", "Thumbs-up", "Feet apart, facing right: a thumbs-up at chest height, a big grin, the weapon planted upright beside the boot.", ALLB, "fighting games"),
 ("VI03", "One-arm flex", "Feet wide, facing right: one arm in a biceps flex with the fist at head height, the other hand on the planted weapon.", [H, K], "LAH"),
 ("VI04", "Double biceps", "Feet wide, facing right: both arms flexed with the fists by the ears, chest out, the weapon slung on the back, laughing.", [H, K], "LAH Wrestlers"),
 ("VI05", "Wheel spin", "Feet apart, facing right: the sword spun in a vertical wheel at the right side, a blur ring at hip height, a cocky smile.", [K, L, S, C], "fighting games"),
 ("VI06", "Click of the sheath", "Feet together, facing right: the sword sliding home into the sheath at the hip, eyes closed, a small smirk.", [L, S, K], "iaido"),
 ("VI07", "Hair flip", "Weight on one foot, hip cocked, facing right: the free hand flipping the hair back at head height, the weapon upright in the other hand, chin up.", [S, C, L], "GBF"),
 ("VI08", "Brow salute", "Feet apart, facing right: a two-finger salute off the brow, a crooked grin, the weapon upright at the side.", ALLB, "LAH"),
 ("VI09", "Parade salute", "Heels together, back straight, facing right: a crisp military salute, the weapon at order arms beside the right boot.", [K, H, S], "military"),
 ("VI10", "Courtly bow", "Feet together, facing right: bowing from the waist, one hand on the chest, the other arm out to the side holding the weapon low, eyes up.", [S, C, L, K], "fencing"),
 ("VI11", "Curtsy", "One foot slid behind the other, knees dipped, facing right: one hand lifting the hem or coat tail, the other holding the weapon upright.", [C, S], "Azur Lane"),
 ("VI12", "Hands-on-hips laugh", "Feet wide, facing right: fists on the hips, head thrown back laughing, the weapon slung on the back.", [H, K, C], "LAH"),
 ("VI13", "Blown muzzle", "Feet apart, facing right: blowing the smoke off the pistol held at the lips, the other hand on the hip.", [K, L, S, C], "western"),
 ("VI14", "Coin flick", "Feet apart, facing right: a gold coin flicked up from the thumb at chest height, eyes following it, a greedy grin.", ALLB, "merc payday"),
 ("VI15", "Companion howl", "Feet apart, facing right: a hand on the companion's head as it lifts its muzzle in a howl, the merc grinning down at it.", ALLB, "Arknights"),
 ("VI16", "Kiss the blade", "Feet together, facing right: the sword held upright before the face, kissing its flat, eyes closed.", [S, C, L, K], "FEH"),
 ("VI17", "Shoulder-high fist", "Front foot forward, facing right: a fist pumped up to shoulder height, mouth open in a shout, the weapon low in the other hand.", ALLB, "Blue Archive"),
 ("VI18", "Too easy", "Feet apart, facing right: a shrug with both palms up at chest height, eyebrows raised, a smug half-smile, the weapon slung.", [K, L, S, C], "fighting games"),
 ("VI19", "Finger gun", "Feet apart, facing right: a finger gun pointed to the right with a little recoil flick, a wink.", [K, L, C], "LAH"),
 ("VI20", "Come on", "Side stance, facing right: one hand held out palm-up, fingers beckoning twice, the weapon low in the other hand, a taunting grin.", [K, L, H], "kung-fu films"),
 ("VI21", "Claw grooming", "Weight on one leg, facing right: licking the back of one paw and smoothing an ear, the tail curled, eyes half-shut and smug.", [L, S, K, C], "cat habits", ),
 ("VI22", "Wolf howl", "Feet apart, facing right: the head tipped back with the muzzle up in a howl, fists at the sides, the weapon slung.", [H, K, L], "wolf habits"),
 ("VI23", "Pistol twirl", "Feet apart, facing right: the pistol spinning on the trigger finger at hip height, about to drop into the belt.", [K, L, S, C], "western"),
 ("VI24", "Hands behind the head", "Leaning back a little on the heels, facing right: hands clasped behind the head, an easy grin, the weapon slung.", [K, L, S, C], "Genshin"),
 ("VI25", "Low peace sign", "Leaning forward a touch, feet together, facing right: a cheeky peace sign held low at the hip, a bright smile.", [S, C, L], "Blue Archive"),
 ("VI26", "Little hop", "A small hop with both knees tucked, facing right: a fist pumped at chest height, the weapon held in the other hand.", [L, S, K], "Blue Archive", ),
 ("VI27", "Neck crack", "Feet apart, facing right: tilting the head to crack the neck, eyes closed, one hand on the nape, satisfied.", [H, K], "fighting games"),
 ("VI28", "Blown kiss", "Hip cocked, feet crossed, facing right: blowing a kiss from the fingertips at mouth height with a wink.", [C, S, K, L], "Azur Lane"),
 ("VI29", "Element firework", "Feet apart, facing right: a small burst of fire, frost or light tossed up from the palm and popping at head height.", [S, C, L, K], "E-0041"),
 ("VI30", "Heart hands", "Feet together, facing right: both hands shaping a heart at chest height, a playful smile, the weapon leaning upright by the boot.", [C, S, K], "idol poses"),
 ("VI31", "Akanbe", "Feet apart, facing right: pulling down one lower eyelid with a finger, the tongue out, the weapon slung on the back.", [L, S, C], "anime", ),
 ("VI32", "Thunk and lean", "Ankles crossed, facing right: the weapon just planted upright with a thunk, an elbow leaned on top of it, a satisfied grin.", [H, K, C], "GBF"),
 ("VI33", "Martial bow", "Feet together, facing right: a fist pressed into the open palm with a short bow, eyes up.", [K, H, L], "kung-fu films"),
 ("VI34", "Smug nod", "Feet apart, facing right: arms crossed, eyes closed, a slow smug nod, the weapon leaning upright against the shoulder.", ALLB, "Blue Archive"),
 ("VI35", "Dust off", "Feet apart, facing right: brushing dust off one shoulder with the back of the hand, a bored look, the weapon in the other hand.", [K, L, H, C], "fighting games"),
 ("VI36", "Gourd swig", "Swaying on one leg, facing right: a swig from the belt gourd, the weapon low in the other hand, cheeks flushed.", [H, K, L], "LAH ('Drunken Tiger')"),
]
victory_notes = {
    "VI21": "catkin only",
    "VI22": "wolfkin only",
    "VI26": "not in a short skirt",
    "VI31": "tongue-out: counts as the merc's one tongue pose",
    "VI36": "only if the sheet gives a flask or gourd",
}

# ---------------- LEISURE ----------------
# (id, name, pose, prop, tag(food/drink/none), source)
leisure = [
 ("LE01", "Book in the lap", "Sitting cross-legged facing right, one small book held open in both hands, reading with a faint smile.", "one small book", "", "Azur Lane / Genshin"),
 ("LE02", "Love letter", "Standing feet together, facing right, one sealed letter held open at chest height, reading it with a deep blush.", "one letter", "", "rule example"),
 ("LE03", "Toast", "Standing feet apart, facing right, one tankard raised to head height in a toast, foam slopping, laughing.", "one tankard", "drink", "rule example"),
 ("LE04", "Lute on the knee", "Sitting on the heels, facing right, a small lute on the thigh, strumming, eyes closed, mouth open in song.", "one small lute", "", "bard"),
 ("LE05", "Flute", "Standing, one foot crossed behind the other, facing right, playing a wooden flute held level at the lips.", "one flute", "", "Genshin"),
 ("LE06", "Knitting", "Sitting cross-legged facing right, knitting a long scarf on two needles, the ball of yarn in the lap, brows knit in focus.", "needles and a yarn ball", "", "Housamo"),
 ("LE07", "Card shuffle", "Standing feet apart, facing right, a deck of cards arching from one hand into the other in a riffle at chest height, a sly grin.", "one deck of cards", "", "rogue trope"),
 ("LE08", "Dice shake", "Crouched on the heels facing right, shaking two dice in a cupped fist at the ear, eyes squeezed shut for luck.", "two dice", "", "mercenary camps"),
 ("LE09", "Hand mirror", "Standing with one hip out, facing right, a hand mirror held at face height, the other hand fixing a lock of hair.", "one hand mirror", "", "rule example"),
 ("LE10", "Sketchbook", "Sitting cross-legged facing right, a sketchbook on the knee, a charcoal stick in hand, brows knit in focus.", "one sketchbook and charcoal", "", "rule example"),
 ("LE11", "Whittling", "Sitting with one knee up, facing right, whittling a small wooden figure with a knife, curls of shavings at the boots.", "one block of wood and a knife", "", "survival"),
 ("LE12", "Juggling apples", "Standing feet apart, facing right, juggling three apples in an arc at head height, grinning in concentration.", "three apples", "", "circus"),
 ("LE13", "Long pipe", "Standing with ankles crossed, facing right, a long-stemmed pipe held at the lips, a smoke ring drifting up.", "one pipe", "", "Housamo"),
 ("LE14", "Blade polish", "Sitting on the heels, facing right, the weapon across the thighs, polishing its flat with a cloth, humming.", "one cloth", "", "weapon lovers"),
 ("LE15", "Tail brushing", "Sitting with the tail curled into the lap, facing right, combing it with a wide comb, utterly content.", "one comb", "", "kemonomimi trope; wolfkin and catkin"),
 ("LE16", "Painting nails", "Sitting cross-legged facing right, one hand spread on the knee, painting the nails with a tiny brush, the bottle held between two fingers.", "one bottle of varnish", "", "Blue Archive (Kirara)"),
 ("LE17", "Diary", "Sitting on the heels, facing right, writing in a small diary on the knee with a quill, biting the lip.", "one diary and a quill", "", "Azur Lane"),
 ("LE18", "Fishing", "Sitting with knees drawn up, facing right, a short fishing rod held upright in both hands, the line hanging, half asleep.", "one short rod", "", "Genshin"),
 ("LE19", "Coin walk", "Standing feet apart, facing right, a coin walking across the knuckles of a raised hand at chest height, watching it.", "one coin", "", "rogue trope"),
 ("LE20", "Counting the take", "Crouched on the heels facing right, counting coins from a pouch into an open palm, lips moving.", "one coin pouch", "", "merc payday"),
 ("LE21", "Chess piece", "Sitting cross-legged facing right, turning one carved chess piece in the fingers, deep in thought, chin on the other fist.", "one chess piece", "", "strategist trope"),
 ("LE22", "Spyglass", "Standing with one foot forward, facing right, a brass spyglass held to the eye, the other hand shading the brow.", "one spyglass", "", "pirate trope"),
 ("LE23", "Flower sniff", "Standing feet together, facing right, one flower held under the nose, eyes closed, a soft smile.", "one flower", "", "Azur Lane"),
 ("LE24", "Flower crown", "Sitting on the heels, facing right, weaving a flower crown in the lap, a few stems beside the knee.", "a flower chain", "", "Genshin"),
 ("LE25", "Hand drum", "Sitting cross-legged facing right, a small hand drum on the knee, tapping a beat, head bobbing.", "one hand drum", "", "bard"),
 ("LE26", "Singing", "Standing feet apart, facing right, one hand on the chest, the other open at shoulder height, eyes closed, singing.", "none", "", "LAH idols"),
 ("LE27", "Dance step", "One foot pointed forward, facing right, arms in a dance pose at shoulder height, a twirl of the hem or coat tail.", "none", "", "Blue Archive"),
 ("LE28", "Stone curls", "Standing feet apart, facing right, curling a round stone in one hand, the other fist on the hip, counting reps through the teeth.", "one round stone", "", "LAH (Barrel's gym hobby)"),
 ("LE29", "Meditation", "Sitting cross-legged facing right, hands on the knees, eyes closed, a calm, deep breath, the weapon laid on the ground beside.", "none", "", "Genshin (Nahida)"),
 ("LE30", "Wine swirl", "Standing with one hip out, facing right, one wine glass swirled at chest height, sniffing it with half-lidded eyes.", "one wine glass", "drink", "Azur Lane"),
 ("LE31", "Folding fan cool-off", "Sitting on the heels, facing right, fanning the face with a folding fan, cheeks pink from the heat.", "one folding fan", "", "LAH ('Drunken Tiger')"),
 ("LE32", "Cup and ball", "Standing feet apart, facing right, a cup-and-ball toy at chest height, the ball mid-air, eyes on it.", "one cup-and-ball toy", "", "period toy"),
 ("LE33", "Puzzle box", "Sitting cross-legged facing right, turning a small wooden puzzle box in both hands, frowning, the weapon leaning upright beside.", "one puzzle box", "", "lore"),
 ("LE34", "Embroidery", "Sitting on the heels, facing right, stitching in a small embroidery hoop, a needle held up to the light.", "one hoop and needle", "", "tailoring"),
 ("LE35", "Perfume", "Standing feet together, facing right, dabbing perfume from a small bottle on the wrist, eyes closed.", "one small bottle", "", "Azur Lane"),
 ("LE36", "Paper crane", "Sitting cross-legged facing right, folding a paper crane on the knee, a tiny proud smile.", "one sheet of paper", "", "LAH (Shoen's origami)"),
 ("LE37", "Bonsai", "Sitting on the heels, facing right, a tiny potted tree on one palm, snipping a twig with small shears.", "one small potted tree", "", "LAH (Shoen's bonsai)"),
 ("LE38", "Curry tasting", "Standing feet apart, facing right, a small bowl in one hand, tasting from a spoon, eyes wide at the heat.", "one bowl and spoon", "food", "LAH (Ryekie's curry)"),
 ("LE39", "Ball toss", "Standing feet apart, facing right, tossing one leather ball up at head height and catching it, eyes on it.", "one ball", "", "LAH (Akashi, baseball)"),
 ("LE40", "Toy soldier", "Sitting with one knee up, facing right, admiring a tiny carved soldier held up at eye level, delighted.", "one carved figure", "", "LAH (Barrel's model collecting)"),
 ("LE41", "Wanted poster", "Standing feet apart, facing right, one wanted poster held open in both hands, grinning at the bounty.", "one poster", "", "merc trope"),
 ("LE42", "Wineskin squirt", "Standing feet apart, facing right, a wineskin squeezed at arm's length aiming a stream into the open mouth.", "one wineskin", "drink", "tavern trope"),
 ("LE43", "Petal count", "Sitting on the heels, facing right, pulling petals from one daisy, mouthing 'loves me, loves me not'.", "one daisy", "", "romance trope"),
 ("LE44", "Back scratcher", "Standing feet apart, facing right, a wooden back scratcher reaching over the shoulder, eyes closed in bliss, one leg kicking.", "one back scratcher", "", "comedy"),
 ("LE45", "Grapes", "Sitting cross-legged facing right, a bunch of grapes held up at head height, biting one off the stem.", "one bunch of grapes", "food", "Azur Lane"),
 ("LE46", "Writing a letter", "Sitting on the heels, facing right, writing on a sheet on a small board with a quill, glancing up dreamily.", "one sheet and quill", "", "romance"),
 ("LE47", "String figure", "Sitting cross-legged facing right, a cat's cradle of string stretched between the fingers at chest height, pleased, the weapon laid beside.", "one loop of string", "", "folk game"),
 ("LE48", "Lyre", "Standing feet together, facing right, a small lyre held at the hip, plucking, eyes closed.", "one small lyre", "", "bard"),
 ("LE49", "Companion scratch", "Crouched on the heels facing right, scratching the companion behind the ears as it leans into the hand.", "the sheet's companion", "", "rule example; companion rows only"),
 ("LE50", "Map study", "Standing feet apart, facing right, a folded map held open in both hands, a finger tracing a route.", "one map", "", "lore / survival"),
 ("LE51", "Abacus", "Sitting cross-legged facing right, a small abacus on the knee, flicking the beads with one finger, smug, the weapon laid beside.", "one abacus", "", "negotiation"),
 ("LE52", "Rock candy", "Standing with ankles crossed, facing right, a stick of rock candy in the mouth, hands in the belt, eyes half-lidded.", "one candy stick", "food", "NIKKE (lollipop characters)"),
]

# ---------------- REST ----------------
rest = [
 ("RE01", "Catching breath", "Sitting cross-legged facing right, hands on the knees, panting, the weapon slung on the back.", "head tipped back, mouth open panting", "wiping the brow with a forearm", "FEH damaged art"),
 ("RE02", "Bread roll", "Sitting on the heels facing right, a bread roll in both hands, the weapon laid beside the knees.", "a big bite", "cheeks full, chewing happily", "Genshin"),
 ("RE03", "Knees up doze", "Sitting with knees drawn up, arms around them, facing right, the weapon leaning upright against the shoulder.", "head up, blinking slowly", "head nodded onto the knees", "Blue Archive"),
 ("RE04", "Waterskin", "Sitting with one knee up, facing right, a waterskin in hand, the weapon leaning upright beside the boot.", "drinking with the head tipped back", "lowered, a long satisfied sigh", "survival"),
 ("RE05", "Leaning on the weapon", "Standing, feet apart, facing right, leaning both forearms on the upright planted weapon, eyes closed.", "a deep breath in", "shoulders slumped, breath out", "FEH"),
 ("RE06", "Curled nap", "Curled up on one side, facing right, knees to the chest, the weapon laid along the back, a compact ball.", "asleep, ear twitching", "asleep, a soft snore bubble", "cat habits"),
 ("RE07", "Skewer squat", "Squatting on the heels facing right, one meat skewer in hand, the weapon slung on the back.", "biting a chunk off", "chewing with a grin", "Housamo"),
 ("RE08", "Teacup", "Sitting cross-legged facing right, a teacup held in both hands at the chest, the weapon laid beside.", "a small sip", "eyes closed, a contented sigh", "Azur Lane"),
 ("RE09", "Hugging the haft", "Sitting on the ground facing right, the upright planted weapon hugged with the cheek against the haft, dozing.", "eyes closed, mouth shut", "mouth open, a little drool", "comedy"),
 ("RE10", "Seiza breathing", "Kneeling on the heels facing right, hands on the thighs, back straight, the weapon laid at the side.", "eyes closed, breathing in", "a slow breath out, shoulders drop", "Housamo"),
 ("RE11", "Chin-in-hand yawn", "Sitting cross-legged facing right, an elbow on the knee and the chin in the hand, the weapon leaning upright beside.", "a huge yawn", "mouth shut, eyes half-lidded", "Genshin idle"),
 ("RE12", "Back to the companion", "Sitting with knees drawn up, facing right, back against the companion lying curled behind, the weapon leaning upright beside.", "eyes closed, the companion's ear flicks", "eyes closed, the companion yawns", "Arknights"),
 ("RE13", "Sore shoulder", "Sitting cross-legged facing right, one hand kneading the opposite shoulder, the weapon leaning upright beside.", "pressing in, wincing", "rolling the shoulder, relieved", "athletes"),
 ("RE14", "Hardtack", "Sitting with knees up, facing right, a hard biscuit in one hand, the weapon leaning upright beside.", "tapping it on the knee, clonk", "biting it with a grimace", "comedy"),
 ("RE15", "Stew bowl", "Sitting cross-legged facing right, one bowl in one hand, a spoon in the other, the weapon laid beside.", "spoon to the mouth", "slurping, eyes closed", "camp food"),
 ("RE16", "Cat loaf", "Sitting on the heels facing right, hands tucked into the lap, the tail wrapped round, eyes shut.", "eyes shut, purring", "one eye cracks open", "cat habits; catkin"),
 ("RE17", "Forward stretch", "Sitting with legs folded, facing right, fingers laced and arms stretched forward at chest height.", "stretching forward, eyes squeezed", "arms down, a relaxed sigh", "Genshin idle"),
 ("RE18", "Fanning", "Sitting on the heels facing right, fanning the face with an open hand, the weapon laid beside.", "fanning fast, cheeks puffed", "fanning slow, eyes closed", "summer"),
 ("RE19", "Apple", "Sitting with one knee up, facing right, one apple in hand, the weapon leaning upright against the shoulder.", "a crunchy bite", "chewing, looking at the apple", "camp food"),
]

# ---------------- SHOCKED ----------------
shocked = [
 ("SH01", "White-circle eyes", "The eyes turned to big blank white circles, a wavy squiggle mouth, one huge sweat drop on the temple.", "cartoon", "LAH (the designer's Ryekie reference)", "loud, sunny, dim"),
 ("SH02", "Dot eyes, jaw drop", "Tiny dot eyes, the jaw dropped long and slack, the whole face stiff, a few vertical shock lines beside the head.", "cartoon", "manga", "big lunks, comic relief"),
 ("SH03", "Pinprick pupils", "Eyes bulging wide with pupils shrunk to pinpricks, ears shot straight up, the fur on the cheeks puffed out.", "cartoon", "LAH / Housamo", "furry men"),
 ("SH04", "Steam puffs", "Face bright red, steam puffs from the ears, a wobbly line mouth, eyes squeezed into arcs.", "flustered", "manga", "shy, prim, secretly soft"),
 ("SH05", "Hah?!", "Brows shot up and together, the mouth open mid-shout, a cross-shaped vein mark on the forehead.", "indignant", "manga / Housamo delinquents", "hot-headed, proud"),
 ("SH06", "Drained", "Face drained pale, blue shadow lines down the forehead, beads of sweat, the eyes wide and frozen.", "frozen", "manga", "cowardly, calculating"),
 ("SH07", "Spit-take", "Cheeks puffed, a spray of drink from the lips, the eyes bugging.", "cartoon", "comedy", "drinkers"),
 ("SH08", "Twitching smile", "A forced smile frozen in place, one eye twitching, a sweat drop sliding down.", "frozen", "manga", "polite, two-faced, negotiators"),
 ("SH09", "Hand over the mouth", "Eyes wide and shining, one hand pressed over the mouth, a small gasp.", "flustered", "Azur Lane", "refined, gentle"),
 ("SH10", "Spiral eyes", "Swirling spiral eyes, a blushing face, the mouth a wobbly zigzag.", "cartoon", "manga", "scatterbrained casters"),
 ("SH11", "Hair on end", "Hair and fur standing straight up with static, eyes wide, teeth clenched.", "cartoon", "LAH (Ryekie's static)", "lightning casters"),
 ("SH12", "Bottle-brush tail", "Ears flattened back, the tail puffed into a bottle brush, the eyes huge, a hiss.", "cartoon", "cat habits", "catkin"),
 ("SH13", "Wobbling lip", "Eyes watery and wide, the lower lip wobbling, a stubborn 'tch' held back.", "flustered", "Blue Archive", "proud types who crack"),
 ("SH14", "Deadpan dots", "A flat blink, the eyes going to dots, a small '...' bubble, the mouth a short line.", "frozen", "manga", "stoics"),
 ("SH15", "Nervous grin", "Gritted teeth in a nervous grin, a sweat drop, the eyes darting to the side.", "flustered", "fighting games", "cocky types caught out"),
 ("SH16", "Soul escaping", "A small white ghost puff floating out of the open mouth, the eyes blank.", "cartoon", "manga", "dramatic, lazy"),
 ("SH17", "Nostril smoke", "Eyes wide, the scales round the face flared, two puffs of smoke shooting from the nostrils.", "cartoon", "dragon trope", "dragonkin"),
 ("SH18", "Spectacles pop", "Eyes huge, the spectacles or monocle jumping off the nose, the mouth an O.", "cartoon", "manga", "rows with eyewear"),
]

# ---------------- GUNS ----------------
guns = {
 "principles": [
  "A narrow box is taller than wide, so a gun in it points up or down, not level. Level aim is for the wide attack box; serious may sight a short gun (a pistol, a crossbow) close in.",
  "NIKKE's lobby holds that fit: the long gun near-vertical on the shoulder, diagonally across the hips muzzle-down, or cradled against the chest; the pistol muzzle-up beside the cheek.",
  "Period drill gives readable, upright holds: order arms (butt on the ground beside the right boot), shoulder arms (upright against the shoulder, butt in the palm), ramming the charge (upright in front).",
  "A flintlock fires with a flash in the pan and a puff of white smoke at the muzzle; the gun arm, level to the right, is the attack's line of action, and the game adds the big smoke as particles (D-1103 point 864).",
 ],
 "flintlock pistol": {
  "idle": "Feet apart, facing right: the pistol in the right hand pointing down along the thigh, the left hand on a second pistol or the belt (ID11); or muzzle-up beside the shoulder (ID12).",
  "walk": "The idle carry, muzzle down along the thigh, so the gun arm swings with the stride.",
  "serious": "Muzzle-up beside the cheek, a thumb pulling back the hammer, a sidelong stare (SE03); or crossed at the wrists with a cutlass (SE18).",
  "windup": "Side stance facing right, the gun arm bent with the pistol pulled in by the chest, muzzle angled right.",
  "attack": "Wide box: the arm thrust straight out to the right, a flash at the pan and a short burst of smoke and fire at the muzzle, the back heel lifting in recoil.",
  "splash": "SP01 sheriff's draw, SP02 smoke off the muzzle, SP07 crossed pistols, SP08 pistols both ways.",
 },
 "musket": {
  "idle": "Order arms: the butt beside the right boot, the right hand at the barrel at shoulder height (ID01); or shoulder arms (ID02).",
  "walk": "Shoulder arms: upright against the right shoulder, the butt in the right palm, the left arm swinging.",
  "serious": "Ramming the charge with the musket upright in front (SE02); or kneeling on the right knee and sighting a short carbine (SE05, short guns only).",
  "windup": "Kneeling or standing side-on, the musket coming up from low-ready to the shoulder, the muzzle still angled down-right.",
  "attack": "Wide box: shouldered and fired level to the right, cheek on the stock, a flash at the pan and a puff of smoke at the muzzle; or kneeling, if the wind-up kneels.",
  "splash": "SP03 low-ready, SP04 barrel up on the shoulder, SP06 ramrod kneel, SP41 one knee up.",
 },
 "hand cannon / blunderbuss": {
  "idle": "Feet planted wide, facing right: hugged upright against the chest, muzzle up past the shoulder, both arms around it; or held upright at the right side by the grip.",
  "walk": "Hugged upright against the chest, or slung on the back muzzle-up.",
  "serious": "Hugged upright, the smouldering slow match held by the touch-hole (SE19).",
  "windup": "A wide braced stance facing right, the cannon lowered to the hip with both hands, the muzzle angled right and down.",
  "attack": "Wide box: braced on the hip and fired level to the right, a short flash and a puff of smoke at the flared muzzle, the body rocking back on the rear foot.",
  "splash": "SP05 throne of iron (sitting on it), SP09 hip-braced cannon, SP04 barrel up.",
 },
 "avoid": [
  "A long gun across the shoulders or level in idle, serious, victory, leisure or rest: it breaks the narrow box.",
  "A muzzle pointed at the viewer in the splash: it foreshortens.",
  "NIKKE's rear-view cover stance: it's a back view.",
 ],
}

def L2(rows, keys):
    return [dict(zip(keys, r)) for r in rows]

data = {
 "meta": meta,
 "games": games,
 "sources_caveat": caveat,
 "splash": [dict(id=r[0], name=r[1], pose=r[2], builds=r[3], weapons=r[4], posture=r[5], source=r[6], **({"note": r[7]} if r[7] else {})) for r in splash],
 "idle": L2(idle, ["id", "name", "pose", "weapons", "source"]),
 "serious": L2(serious, ["id", "name", "pose", "weapons", "source"]),
 "victory": [dict(id=r[0], name=r[1], pose=r[2], builds=r[3], source=r[4], **({"note": victory_notes[r[0]]} if r[0] in victory_notes else {})) for r in victory],
 "leisure": [dict(id=r[0], name=r[1], pose=r[2], prop=r[3], source=r[5], **({"clashes_with_rest": r[4]} if r[4] else {})) for r in leisure],
 "rest": L2(rest, ["id", "name", "pose", "a", "b", "source"]),
 "shocked": L2(shocked, ["id", "name", "face", "style", "source", "fits"]),
 "guns": guns,
}

# sanity: no leftover drafting marks
blob = json.dumps(data)
for bad in ["? no", "tongue? no", "tongue-tip"]:
    assert bad not in blob, bad
json.dump(data, open(os.path.join(OUT, "pose-chart.json"), "w"), indent=1, ensure_ascii=False)

def short(bs):
    if bs == ALLB: return "all"
    return ", ".join(bs)
def shortw(ws):
    if ws == ALLW: return "any"
    return ", ".join(ws)

md = []
A = md.append
A("# Pose chart (E-0213 research)\n")
A(meta["purpose"] + " " + meta["not_repeated"] + "\n")
A("The same content, machine-readable: `pose-chart.json`. Hair for furry men: `furry-hair.md`.\n")
A("## Games and what I took from each\n")
for g in games:
    A(f"- **{g['game']}.** {g['took']}")
A("")
A("Sources: " + "; ".join(s for g in games for s in g["sources"] if s.startswith("http")) + ".\n")
A("**On sources:** " + caveat + "\n")
A("## How to use\n")
for h in meta["how_to_use"]:
    A(f"- {h}")
A("")
A("Build tags: " + "; ".join(f"**{k}** = {v}" for k, v in meta["build_tags"].items()) + ".\n")
A("Weapon kinds: " + "; ".join(f"**{k}** = {v}" for k, v in meta["weapon_tags"].items()) + ".\n")
counts = {k: len(data[k]) for k in ["splash", "idle", "serious", "victory", "leisure", "rest", "shocked"]}
A("Counts: " + ", ".join(f"{k} {v}" for k, v in counts.items()) + ".\n")

A(f"## Splash ({len(splash)})\n")
A("The whole body shows, the face is turned to the viewer, and the motion runs across the panel or to the side. No scenery, no back views and no leaps in a short skirt.\n")
A("| id | name | pose | builds | weapons | posture | source |")
A("|---|---|---|---|---|---|---|")
for r in data["splash"]:
    note = f" *({r['note']})*" if "note" in r else ""
    A(f"| {r['id']} | {r['name']} | {r['pose']}{note} | {short(r['builds'])} | {shortw(r['weapons'])} | {r['posture']} | {r['source']} |")
A("")
for slot, title, intro in [("idle", "Idle stances", "The battle stance; the walk copies the carry. One hand on the weapon, the other free to swing."),
                           ("serious", "Serious held poses", "A hard, held pose from the merc's persona and kit (D-0566).")]:
    A(f"## {title} ({len(data[slot])})\n")
    A(intro + "\n")
    A("| id | name | pose | weapons | source |")
    A("|---|---|---|---|---|")
    for r in data[slot]:
        A(f"| {r['id']} | {r['name']} | {r['pose']} | {shortw(r['weapons'])} | {r['source']} |")
    A("")
A(f"## Victory ({len(victory)})\n")
A("In character, on the same footing as idle A (they alternate). Hands stay at head height or below; the weapon stays in the picture.\n")
A("| id | name | pose | builds | source |")
A("|---|---|---|---|---|")
for r in data["victory"]:
    note = f" *({r['note']})*" if "note" in r else ""
    A(f"| {r['id']} | {r['name']} | {r['pose']}{note} | {short(r['builds'])} | {r['source']} |")
A("")
A(f"## Leisure ({len(leisure)})\n")
A("One off-duty moment with one prop (name how many). Add the weapon's place if the line doesn't give it. Moments marked food or drink must not pair with an eating or sipping rest.\n")
A("| id | name | pose | prop | clashes with rest | source |")
A("|---|---|---|---|---|---|")
for r in data["leisure"]:
    A(f"| {r['id']} | {r['name']} | {r['pose']} | {r['prop']} | {r.get('clashes_with_rest','')} | {r['source']} |")
A("")
A(f"## Rest ({len(rest)})\n")
A("One compact cell, about as wide as the merc standing. `a` and `b` are one small change each, so A and B loop.\n")
A("| id | name | pose | a | b | source |")
A("|---|---|---|---|---|---|")
for r in data["rest"]:
    A(f"| {r['id']} | {r['name']} | {r['pose']} | {r['a']} | {r['b']} | {r['source']} |")
A("")
A(f"## Shocked faces ({len(shocked)})\n")
A("For `faces.shocked`: a shocked and flustered mood in the merc's own manner. Mix the styles across a table: about a third cartoon, the rest split between flustered, indignant and frozen.\n")
A("| id | name | face | style | suits | source |")
A("|---|---|---|---|---|---|")
for r in data["shocked"]:
    A(f"| {r['id']} | {r['name']} | {r['face']} | {r['style']} | {r['fits']} | {r['source']} |")
A("")
A("## Guns: flintlock pistol, musket, hand cannon\n")
for p in guns["principles"]:
    A(f"- {p}")
A("")
A("| gun | idle | walk | serious | wind-up | attack (wide box) | splash ids |")
A("|---|---|---|---|---|---|---|")
for g in ["flintlock pistol", "musket", "hand cannon / blunderbuss"]:
    d = guns[g]
    A(f"| {g} | {d['idle']} | {d['walk']} | {d['serious']} | {d['windup']} | {d['attack']} | {d['splash']} |")
A("")
A("Avoid:\n")
for p in guns["avoid"]:
    A(f"- {p}")
A("")
open(os.path.join(OUT, "pose-chart.md"), "w").write("\n".join(md))
print(counts)
