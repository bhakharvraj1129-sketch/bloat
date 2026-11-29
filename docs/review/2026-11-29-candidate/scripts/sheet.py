# Usage: python3 sheet.py out.png img1 img2 ... : side-by-side contact sheet, each scaled to the same width, with file names.
import sys
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
W = int(__import__("os").environ.get("SW", "300"))
ims = []
for f in files:
    im = Image.open(f).convert("RGB")
    h = int(im.height * W / im.width)
    ims.append((f.split("/")[-1], im.resize((W, h))))
H = max(i.height for _, i in ims) + 24
sheet = Image.new("RGB", (len(ims) * (W + 12), H), "white")
d = ImageDraw.Draw(sheet)
for k, (name, im) in enumerate(ims):
    sheet.paste(im, (k * (W + 12), 24))
    d.text((k * (W + 12) + 2, 4), name, fill="black")
sheet.save(out)
