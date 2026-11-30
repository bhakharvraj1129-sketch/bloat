"""Side-by-side images for the review page: current candidate (left) and the prototype (right).
Usage: python3 compose.py <current dir> <add-meal current png> <prototype shots dir> <out dir>
The current dir holds the candidate's screenshots (today-390-light.png, history-390-light.png,
insights-390-light.png, today-1280-light.png) made by docs/review/2026-11-29-candidate/scripts/cand-shots.cjs."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

cur, meal, shots, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
FONT = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
font = ImageFont.truetype(FONT, 34) if os.path.exists(FONT) else ImageFont.load_default()
small = ImageFont.truetype(FONT, 26) if os.path.exists(FONT) else ImageFont.load_default()
BG, INK, MUTED = (233, 237, 237), (20, 25, 26), (74, 84, 86)


def fit_w(img, w):
    return img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)


def top(img, h):
    return img.crop((0, 0, img.width, min(h, img.height)))


def labelled(parts, gap=48, pad=40):
    """parts: list of (label, sublabel, image). Images side by side under their labels."""
    lab_h = 96
    w = sum(p[2].width for p in parts) + gap * (len(parts) - 1) + pad * 2
    h = max(p[2].height for p in parts) + lab_h + pad * 2
    c = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(c)
    x = pad
    for label, sub, img in parts:
        d.text((x, pad), label, fill=INK, font=font)
        d.text((x, pad + 44), sub, fill=MUTED, font=small)
        c.paste(img, (x, pad + lab_h))
        x += img.width + gap
    return c


def save(img, name):
    img.save(os.path.join(out, name), optimize=True)
    print(name, img.size)


P = lambda n: Image.open(os.path.join(shots, n)).convert("RGB")
C = lambda n: Image.open(os.path.join(cur, n)).convert("RGB")
CUR, NEW = "Current", "Proposed"
csub, nsub = "Tested candidate, local build", "Summary first prototype"

for key, curfile in [("today", "today-390-light.png"), ("history", "history-390-light.png"), ("patterns", "insights-390-light.png")]:
    a = top(fit_w(C(curfile), 780), 1600)
    b = P(f"{key}-phone.png")
    save(labelled([(CUR, csub, a), (NEW, nsub, b)]), f"compare-{key}-phone.png")

m = Image.open(meal).convert("RGB")
save(labelled([(CUR, csub + " (mock AI on)", top(fit_w(m, 780), 1600)), (NEW, nsub + " (AI check off)", P("meal-phone.png"))]), "compare-meal-phone.png")

a = fit_w(C("today-1280-light.png"), 1600)
b = fit_w(P("today-desk.png"), 1600)
hist = fit_w(P("history-desk.png"), 1600)
row1 = labelled([(CUR + ": Today", csub, a), (NEW + ": Today", nsub, b)])
row2 = labelled([(NEW + ": History with a chosen day", nsub, hist)])
desk = Image.new("RGB", (row1.width, row1.height + row2.height), BG)
desk.paste(row1, (0, 0))
desk.paste(row2, (0, row1.height))
save(desk, "compare-desktop.png")

for src, name in [("today-new.png", "state-today-new.png"), ("patterns-two.png", "state-patterns-two.png"), ("history-new.png", "state-history-new.png"),
                  ("meal-lost.png", "state-meal-lost.png"), ("meal-guard.png", "state-meal-guard.png"), ("patterns-hidden.png", "state-patterns-hidden.png")]:
    save(fit_w(P(src), 780), name)
