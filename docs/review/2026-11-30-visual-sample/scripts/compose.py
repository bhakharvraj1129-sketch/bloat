"""Side-by-side review images for the visual sample.
Usage: python3 compose.py <ref dir> <sample shots dir> <rejected prototype shots dir> <out dir>
<ref dir> holds the reference crops (390 x 844, third-party, kept out of the repository);
<sample shots dir> comes from shots.cjs; <rejected prototype shots dir> from ../2026-11-30-prototype/scripts/frames.cjs."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

refs, sample, old, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
FONT = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
big = ImageFont.truetype(FONT, 30) if os.path.exists(FONT) else ImageFont.load_default()
small = ImageFont.truetype(FONT, 22) if os.path.exists(FONT) else ImageFont.load_default()
BG, INK, MUTED = (232, 235, 238), (22, 24, 29), (93, 100, 110)
H = 1688  # 844 css px at 2x


def load(path):
    i = Image.open(path).convert("RGB")
    return i.resize((round(i.width * H / i.height), H), Image.LANCZOS)


def board(parts, name, gap=40, pad=36):
    lab = 86
    w = sum(p[2].width for p in parts) + gap * (len(parts) - 1) + pad * 2
    c = Image.new("RGB", (w, H + lab + pad * 2), BG)
    d = ImageDraw.Draw(c)
    x = pad
    for title, sub, img in parts:
        d.text((x, pad), title, fill=INK, font=big)
        d.text((x, pad + 40), sub, fill=MUTED, font=small)
        c.paste(img, (x, pad + lab))
        x += img.width + gap
    c.save(os.path.join(out, name), optimize=True)
    print(name, c.size)


R = lambda n: load(os.path.join(refs, n))
S = lambda n: load(os.path.join(sample, n))
O = lambda n: load(os.path.join(old, n))
ref_sub = "Reference, via Mobbin. Private review only"

board([("Bevel Journal", ref_sub, R("bevel-journal.jpg")), ("Proposed Today", "Bloat Buddy visual sample", S("today.png"))], "ref-today.png")
board([("Bevel Journal", ref_sub, R("bevel-journal.jpg")), ("Apple Health, Steps", ref_sub, R("applehealth-steps.jpg")),
       ("Proposed Possible triggers", "Bloat Buddy visual sample", S("patterns.png"))], "ref-patterns.png")
board([("Ultrahuman, Logging food", ref_sub, R("uh-food-search.jpg")), ("Ultrahuman, chosen items", ref_sub, R("uh-food-chips.jpg")),
       ("stoic., check-in", ref_sub, R("stoic-chips.jpg")), ("Proposed Add meal", "Opened", S("meal.png")), ("Proposed Add meal", "Answers chosen", S("meal-filled.png"))], "ref-meal.png")
for key, oldf, newf in [("today", "today-phone.png", "today.png"), ("patterns", "patterns-phone.png", "patterns.png"), ("meal", "meal-phone.png", "meal.png")]:
    board([("Rejected prototype", "Same made-up diary", O(oldf)), ("This sample", "Same made-up diary", S(newf))], f"old-new-{key}.png")
for n in ["today-saved", "today-new", "patterns-two", "patterns-hidden", "meal-lost", "meal-guard"]:
    Image.open(os.path.join(sample, f"{n}.png")).convert("RGB").save(os.path.join(out, f"state-{n}.png"), optimize=True)
