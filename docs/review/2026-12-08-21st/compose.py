# Builds the review sheets from the screenshots in before/, after/ and walkthrough/ (8 Dec 2026).
# Usage, from the repository root: python3 docs/review/2026-12-08-21st/compose.py
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
BG, INK = (244, 244, 242), (20, 24, 22)


def font(size):
    for f in ("/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def fit(path, width=None, height=None):
    im = Image.open(path).convert("RGB")
    if width:
        return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


def compare(names, out, col):
    rows = [("Current (before), build 58eee4b", "before"), ("Redesign, first pass, build c1fdf29", "after")]
    label_h, gap = 56, 24
    imgs = [[fit(os.path.join(HERE, d, f"{n}.png"), width=col) for n in names] for _, d in rows]
    h = max(i.height for r in imgs for i in r)
    sheet = Image.new("RGB", (col * len(names), (label_h + h) * 2 + gap), BG)
    draw = ImageDraw.Draw(sheet)
    y = 0
    for (title, _), r in zip(rows, imgs):
        draw.text((8, y + 12), title, fill=INK, font=font(30))
        for i, im in enumerate(r):
            sheet.paste(im, (i * col, y + label_h))
        y += label_h + h + gap
    sheet.save(os.path.join(HERE, out), optimize=True)
    print("sheet", out, sheet.size)


def strip(frames, out, height=1000):
    label_h, pad = 52, 12
    imgs = [fit(os.path.join(HERE, "walkthrough", f"{f}.png"), height=height) for f, _ in frames]
    sheet = Image.new("RGB", (sum(i.width for i in imgs) + pad * (len(imgs) - 1), label_h + height), BG)
    draw = ImageDraw.Draw(sheet)
    x = 0
    for (f, label), im in zip(frames, imgs):
        draw.text((x + 6, 12), label, fill=INK, font=font(24))
        sheet.paste(im, (x, label_h))
        x += im.width + pad
    sheet.save(os.path.join(HERE, out), optimize=True)
    print("strip", out, sheet.size)


compare(["today", "meal", "bloat", "history", "patterns"], "compare-phone-light.png", 520)
compare(["today-dark", "meal-dark", "bloat-dark", "history-dark", "patterns-dark"], "compare-phone-dark.png", 520)
compare(["today-desk", "history-desk", "patterns-desk"], "compare-desktop.png", 866)
strip([("01-today", "1 Today (real)"), ("02-log-bloating-ready", "2 Strength chosen"), ("03-log-bloating-saving-real", "3 Saving (real)"),
       ("04-saved-real", "4 Saved (real)"), ("05-meal-error-simulated", "5 Failure (simulated)"),
       ("06-meal-lost-reply-simulated", "6 Lost reply (simulated)"), ("07-meal-recovered-real", "7 Recovered once (real)")],
      "walkthrough-logging.png")
strip([("h1-today", "1 Today (Alex diary)"), ("h2-history-chosen-day", "2 History: chosen day"), ("h3-history-previous-day", "3 Previous day"),
       ("h4-history-calendar-by-keyboard", "4 Arrow key: Calendar"), ("h5-balloons-first", "5 Balloons"),
       ("h6-balloons-next", "6 Next item"), ("h7-balloons-hide-charts-text", "7 Hide charts: same numbers")],
      "walkthrough-history-balloons.png")
