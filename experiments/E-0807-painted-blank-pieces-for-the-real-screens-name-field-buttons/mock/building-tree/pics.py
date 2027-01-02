"""The four pictures of the page: E-0807's two mocks, the game's own picture, the concept art."""
from PIL import Image
P = '/mnt/work/airaider/airaider-data/building-tree-page/'
E = '/mnt/work/airaider/4/experiments/E-0807-painted-blank-pieces-for-the-real-screens-name-field-buttons/raw/final/'
for name, source in (
    ('new-a', E + 'tree-mock-c.png'),
    ('new-b', E + 'tree-mock-d.png'),
    ('new-c', E + 'tree-mock-e.png'),
    ('now', '/tmp/claude-1000/s/747436405137/scratchpad/tree/fort-build-tree.png'),
    ('concept', '/mnt/work/airaider/4/docs/img/concept-art/screens/build-2-building-tree.jpg'),
):
    picture = Image.open(source).convert('RGB')
    picture.save(P + name + '.webp', quality=92)
    print(name, picture.size)
