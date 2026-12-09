# Builds the two follow-up sheets (remaining design work, 9 Dec 2026) from the pictures follow-up.cjs makes.
# The raw pictures stay outside the repository; only these composed sheets are committed.
# Usage: python3 docs/review/2026-12-09-redesign/compose-follow-up.py <follow-up out dir> <commit>
import os
import sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC, COMMIT = sys.argv[1], sys.argv[2]
BG, INK, MUTED = (244, 244, 242), (20, 24, 22), (90, 98, 94)


def font(size):
    for f in ("/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def load(stem, width, max_h=None):
    p = os.path.join(SRC, f"{stem}.png")
    if not os.path.exists(p):
        im = Image.new("RGB", (width, 160), (230, 230, 228))
        ImageDraw.Draw(im).text((12, 12), f"missing: {stem}", fill=MUTED, font=font(20))
        return im
    im = Image.open(p).convert("RGB")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return im.crop((0, 0, width, min(im.height, max_h))) if max_h else im


def sheet(title, rows, out, gap=24):
    """rows: [(row title, [(caption, image)])]. Each row is laid out left to right."""
    head, label, cap = 70, 44, 40
    widths = [sum(i.width for _, i in r) + gap * (len(r) - 1) for _, r in rows]
    heights = [max(i.height for _, i in r) for _, r in rows]
    W = max(widths) + 2 * gap
    H = head + sum(label + cap + h + gap for h in heights) + gap
    s = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(s)
    d.text((gap, 20), title, fill=INK, font=font(30))
    y = head
    for (name, row), h in zip(rows, heights):
        d.text((gap, y + 8), name, fill=INK, font=font(24))
        x = gap
        for caption, im in row:
            d.text((x, y + label + 6), caption, fill=MUTED, font=font(18))
            s.paste(im, (x, y + label + cap))
            x += im.width + gap
        y += label + cap + h + gap
    s.save(os.path.join(HERE, out), optimize=True)
    print("wrote", out, s.size)


pages = [("Today", "today"), ("History", "history"), ("Patterns", "patterns"), ("Reports", "reports"), ("You", "you")]
sheet(f"Sidebar on a 1280 by 800 computer, build {COMMIT} (made-up diary)", [
    ("Light", [(n, load(f"sidebar-{s}-1280", 520)) for n, s in pages]),
    ("Dark", [(n, load(f"sidebar-{s}-1280-dark", 520)) for n, s in pages]),
    ("Keyboard and Log something", [("Skip to content, the first Tab stop", load("sidebar-skip-link", 520)),
                                     ("Log something opens the choice", load("sidebar-log-chooser", 520))]),
], "follow-up-sidebar.png")

sheet(f"Remaining design work, build {COMMIT} (made-up diary)", [
    ("Patterns: title, then the switch", [("Phone, 390 wide", load("patterns-390", 300)), ("Computer, 1280 wide", load("patterns-1280", 760))]),
    ("Food comparison and date focus", [("Opens on a group with figures", load("food-start-390", 300, 1300)),
                                        ("Calendar button focused (light)", load("date-focus", 390)),
                                        ("Calendar button focused (dark)", load("date-focus-dark", 390))]),
    ("Save button", [("Preferred name: refused, Retry", load("save-name-retry", 390)), ("Preferred name: Saved", load("save-name-saved", 390)),
                     ("Health: Saving until the third save", load("save-health-saving", 390)), ("Setup's last step", load("save-setup-last-step", 300, 1300))]),
    ("Floating bar with emulated phone edges", [("iPhone 15 size", load("bar-393x852", 300)), ("Pixel 8 size", load("bar-412x915", 300)),
                                                ("iPhone 15 size, sideways", load("bar-852x393", 650))]),
], "follow-up-details.png")
