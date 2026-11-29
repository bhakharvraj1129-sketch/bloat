# Usage: python3 board2.py out.png "Title" W MAXH label=file ... : side by side, each scaled to width W, cropped to MAXH.
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, W, MAXH = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
items = [a.split("=", 1) for a in sys.argv[5:]]
try:
    f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30); f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
except Exception:
    f1 = f2 = ImageFont.load_default()
ims = []
for label, f in items:
    im = Image.open(f).convert("RGB"); h = int(im.height * W / im.width); im = im.resize((W, h), Image.LANCZOS)
    if h > MAXH: im = im.crop((0, 0, W, MAXH))
    ims.append((label, im))
G = 24; top = 90
H = top + max(i.height for _, i in ims) + G
sheet = Image.new("RGB", (G + len(ims) * (W + G), H), (233, 237, 237))
d = ImageDraw.Draw(sheet)
d.text((G, 18), title, fill=(15, 20, 20), font=f1)
for k, (label, im) in enumerate(ims):
    x = G + k * (W + G); d.text((x, 60), label, fill=(60, 70, 70), font=f2); sheet.paste(im, (x, top))
sheet.save(out, optimize=True)
print(out, sheet.size)
