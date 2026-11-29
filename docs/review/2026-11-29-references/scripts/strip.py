import sys
from PIL import Image
out, h = sys.argv[1], int(sys.argv[2]); fs = sys.argv[3:]
ims = [Image.open(f).convert("RGB") for f in fs]
ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]
W = sum(i.width for i in ims) + 8 * (len(ims) - 1)
c = Image.new("RGB", (W, h), "white"); x = 0
for i in ims: c.paste(i, (x, 0)); x += i.width + 8
c.save(out, quality=85)
