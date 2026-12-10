import sys, time
from rembg import remove, new_session
from PIL import Image
name = sys.argv[1]; files = sys.argv[2:]
s = new_session(name)
for f in files:
    t = time.time()
    im = Image.open(f"frames/{f}")
    m = remove(im, session=s, only_mask=True)
    m.save(f"mask/{f[:-4]}_{name}.png")
    print(f, name, round(time.time() - t, 1), flush=True)
