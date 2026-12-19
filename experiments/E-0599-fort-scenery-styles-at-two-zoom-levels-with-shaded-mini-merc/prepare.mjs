import fs from 'node:fs'
import assert from 'node:assert/strict'
const source = '../E-0598-eleven-storeys-of-the-hold-and-a-three-room-zoom/prompts/'
const approved = JSON.parse(fs.readFileSync('../../v5/src/unitart/illustration-style.json'))
const styles = {
  A: approved.rendering,
  B: 'Scenery style: Bold anime cel illustration. Chunky rounded shapes, thick dark contours, two tiers of shadow and bright bevel highlights. Broad, simple shapes in the distance.',
  C: 'Scenery style: Hand-painted gouache animation backgrounds. Soft-edged masses of opaque colour, dry-brush texture, fine sunlit edges and luminous atmospheric distance. Forms defined by colour without outlines.',
  D: 'Scenery style: Graphic fantasy woodblock print. Tapered black brush contours, carved hatching, bold silhouettes and large interlocking shapes in a limited palette on warm paper.',
  E: 'Scenery style: A handcrafted tabletop diorama photographed straight on in deep focus. Hand-painted wooden forms, bevelled edges, visible paint grain, tangible relief and soft contact shadows. Sharp detail throughout.'
}
for (const [view,old] of [['1','A'],['2','B']]) {
  const base = fs.readFileSync(source+old+'.txt','utf8')
  assert.equal(base.split(approved.rendering).length,2)
  for (const [id,style] of Object.entries(styles)) {
    const prompt = base.replace(approved.rendering,style)
    assert.equal(prompt.replace(style,approved.rendering),base)
    fs.writeFileSync('prompts/'+id+view+'.txt',prompt)
  }
}
