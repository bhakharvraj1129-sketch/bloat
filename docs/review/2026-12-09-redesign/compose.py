# Builds the full-redesign review sheets (9 Dec 2026) from two screenshot sets made by screens.cjs with the same
# made-up diary: BEFORE is the tested publishing build ce9dca4, AFTER is the redesign build. The raw sets (about
# 13 MB each) stay outside the repository; only these composed sheets are committed.
# Usage: python3 docs/review/2026-12-09-redesign/compose.py <before dir> <after dir> <after commit>
import os
import sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
BEFORE_DIR, AFTER_DIR, COMMIT = sys.argv[1], sys.argv[2], sys.argv[3]
BG, INK, MUTED = (244, 244, 242), (20, 24, 22), (90, 98, 94)
BEFORE, AFTER = "Before: ce9dca4 (published build)", f"After: {COMMIT} (redesign)"


def font(size):
    for f in ("/usr/share/fonts/opentype/inter/Inter-Bold.otf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def load(root, sub, stem, width, max_h):
    p = os.path.join(root, sub, f"{stem}.png")
    if not os.path.exists(p):
        im = Image.new("RGB", (width, 200), (230, 230, 228))
        ImageDraw.Draw(im).text((12, 12), "not shot", fill=MUTED, font=font(22))
        return im
    im = Image.open(p).convert("RGB")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return im.crop((0, 0, width, min(im.height, max_h)))


def grid(rows, cols, out, col=360, max_h=1500, head=None):
    """rows: [(row title, root dir, sub dir)], cols: [(column title, file stem)]. Tall pages are cut at max_h."""
    label_h, col_h, gap = 50, 40, 20
    imgs = [[load(root, sub, stem, col, max_h) for _, stem in cols] for _, root, sub in rows]
    h = max(i.height for r in imgs for i in r)
    top = (60 if head else 0) + col_h
    sheet = Image.new("RGB", (col * len(cols) + gap * (len(cols) - 1), top + (label_h + h) * len(rows) + gap * (len(rows) - 1)), BG)
    draw = ImageDraw.Draw(sheet)
    if head:
        draw.text((8, 12), head, fill=INK, font=font(30))
    for i, (title, _) in enumerate(cols):
        draw.text((i * (col + gap) + 6, top - col_h + 6), title, fill=MUTED, font=font(22))
    y = top
    for (title, _, _), r in zip(rows, imgs):
        draw.text((8, y + 10), title, fill=INK, font=font(26))
        for i, im in enumerate(r):
            sheet.paste(im, (i * (col + gap), y + label_h))
        y += label_h + h + gap
    sheet.save(os.path.join(HERE, out), optimize=True)
    print("sheet", out, sheet.size)


both = lambda sub: [(BEFORE, BEFORE_DIR, sub), (AFTER, AFTER_DIR, sub)]
after = lambda sub, label=AFTER: [(label, AFTER_DIR, sub)]

grid(both("states"), [("Ongoing, 2:35 pm", "today-ongoing-fold"), ("Ended, 3:40 pm", "today-ended-fold"),
                      ("Empty day, 9:00 am", "today-empty-fold"), ("Meals, no bloating", "today-meal-only-fold")],
     "compare-today.png", max_h=1700, head="Today, first screen on a 390 x 844 phone, light: the same diary in four states")
grid(both("phone-light"), [("History: chart", "05-history-chart"), ("History: calendar", "06-history-calendar"),
                           ("History: list", "07-history-list"), ("Day page", "08-day-detail")],
     "compare-history.png", max_h=2200, head="History and the day page, phone, light")
grid(both("phone-light"), [("Possible triggers", "10-patterns-triggers"), ("Your journey", "11-journey"),
                           ("Weekly report", "12-weekly-report"), ("Meal timing", "14-meal-timing")],
     "compare-patterns.png", max_h=2200, head="Patterns, phone, light")
grid(both("phone-light"), [("Log bloating", "03-log-bloating"), ("Add meal", "04-add-meal"),
                           ("Morning review", "09-review"), ("Periods", "20-periods")],
     "compare-logging.png", max_h=1700, head="Logging sheets and the morning review, phone, light")
grid(both("phone-light"), [("You", "15-you"), ("Profile", "16-you-profile"), ("Preferences", "16-you-preferences"),
                           ("Reports", "17-reports"), ("Doctor report", "18-doctor")],
     "compare-you.png", max_h=1800, head="You and reports, phone, light")
grid(both("phone-light"), [("Sign in", "31-sign-in"), ("Setup", "41-setup"), ("Shared report", "34-shared-report"),
                           ("Link no longer works", "35-share-unavailable"), ("Offline", "39-offline")],
     "compare-entry.png", max_h=1700, head="Entry and public pages, phone, light")
grid(after("phone-dark", f"After, dark ({COMMIT})"), [("Today", "01-today"), ("History", "05-history-chart"), ("Possible triggers", "10-patterns-triggers"),
                                                      ("Your journey", "11-journey"), ("You", "15-you")],
     "after-dark.png", max_h=1800, head="Dark mode on the redesign build, phone")
grid(after("desktop", f"After, computer 1280 x 800 ({COMMIT})"), [("Today", "01-today"), ("History", "05-history-chart"), ("Possible triggers", "10-patterns-triggers")],
     "after-desktop.png", col=640, max_h=1600, head="Computer layout on the redesign build")
grid(after("phone-large-text", f"After, 200% text ({COMMIT})"), [("Today", "01-today"), ("History", "05-history-chart"), ("Possible triggers", "10-patterns-triggers"), ("You", "15-you")],
     "after-large-text.png", max_h=2200, head="Text at 200% on the redesign build, phone")
