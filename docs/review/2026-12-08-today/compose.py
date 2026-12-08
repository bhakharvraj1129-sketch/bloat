# Builds the Today review sheets from the screenshots in before/ and after/ (8 Dec 2026).
# before/: the tested publishing build ce9dca4. after/: the Today pass, build 75e5f91. Same synthetic diary in both.
# Usage, from the repository root: python3 docs/review/2026-12-08-today/compose.py
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
BG, INK, MUTED = (244, 244, 242), (20, 24, 22), (90, 98, 94)
BEFORE, AFTER = "Before: tested publishing build ce9dca4", "After: Today pass, build 75e5f91"


def font(size):
    for f in ("/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def fit(path, width):
    im = Image.open(path).convert("RGB")
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def grid(rows, cols, out, col=520, head=None):
    """rows: [(row title, folder)], cols: [(column title, file stem)]."""
    label_h, col_h, gap = 56, 44, 24
    imgs = [[fit(os.path.join(HERE, d, f"{stem}.png"), col) for _, stem in cols] for _, d in rows]
    h = max(i.height for r in imgs for i in r)
    top = (64 if head else 0) + col_h
    sheet = Image.new("RGB", (col * len(cols) + gap * (len(cols) - 1), top + (label_h + h) * len(rows) + gap * (len(rows) - 1)), BG)
    draw = ImageDraw.Draw(sheet)
    if head:
        draw.text((8, 14), head, fill=INK, font=font(34))
    for i, (title, _) in enumerate(cols):
        draw.text((i * (col + gap) + 8, top - col_h + 6), title, fill=MUTED, font=font(26))
    y = top
    for (title, _), r in zip(rows, imgs):
        draw.text((8, y + 12), title, fill=INK, font=font(28))
        for i, im in enumerate(r):
            sheet.paste(im, (i * (col + gap), y + label_h))
        y += label_h + h + gap
    sheet.save(os.path.join(HERE, out), optimize=True)
    print("sheet", out, sheet.size)


def side_by_side(stem, out, col=640, head=None):
    """The same screen, before and after, next to each other."""
    label_h, gap = 60, 32
    a, b = fit(os.path.join(HERE, "before", f"{stem}.png"), col), fit(os.path.join(HERE, "after", f"{stem}.png"), col)
    top = 64 if head else 0
    sheet = Image.new("RGB", (col * 2 + gap, top + label_h + max(a.height, b.height)), BG)
    draw = ImageDraw.Draw(sheet)
    if head:
        draw.text((8, 14), head, fill=INK, font=font(34))
    draw.text((8, top + 14), BEFORE, fill=INK, font=font(26))
    draw.text((col + gap + 8, top + 14), AFTER, fill=INK, font=font(26))
    sheet.paste(a, (0, top + label_h))
    sheet.paste(b, (col + gap, top + label_h))
    sheet.save(os.path.join(HERE, out), optimize=True)
    print("sheet", out, sheet.size)


side_by_side("ongoing", "compare-today.png", head="Today, phone, light mode: the same diary at 2:35 pm, bloating ongoing")
rows = [(BEFORE, "before"), (AFTER, "after")]
grid(rows, [("Ongoing, 2:35 pm", "ongoing"), ("Ended, 3:40 pm", "ended"), ("Empty day, 9:00 am", "empty")], "compare-states.png",
     head="First screen in three states (390 x 844, light)")
grid(rows, [("Ongoing, scrolled to the end", "ongoing-end"), ("Ended, scrolled to the end", "ended-end"), ("Empty day, scrolled to the end", "empty-end")],
     "compare-states-end.png", head="End of the page in three states: what the bottom bar leaves in view")
grid([(AFTER, "after")], [("200% text, first screen", "ongoing-large-text"), ("200% text, the whole card", "ongoing-large-text-card"),
                          ("Dark, first screen", "ongoing-dark"), ("Dark, end of page", "ongoing-dark-end")],
     "after-checks.png", head="Checks on the after build: larger text and dark mode (ongoing)")
