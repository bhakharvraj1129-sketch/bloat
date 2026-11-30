"""Side-by-side review images for the complete prototype.
Usage: python3 -I compose.py <refs dir> <cronometer dir> <refs2 dir> <prototype shots> <current shots> <out dir>
Reference boards include third-party screenshots and stay out of the repository (private review page only);
current-versus-proposed boards are Bloat Buddy only."""
import os, sys
from PIL import Image, ImageDraw, ImageFont
refs, cron, refs2, proto, cur, out = sys.argv[1:7]
os.makedirs(out, exist_ok=True)
F = "/usr/share/fonts/opentype/inter/Inter-SemiBold.otf"
big = ImageFont.truetype(F, 30) if os.path.exists(F) else ImageFont.load_default()
small = ImageFont.truetype(F, 22) if os.path.exists(F) else ImageFont.load_default()
BG, INK, MUTED = (232, 235, 232), (20, 25, 26), (85, 96, 99)
H = 1688

def fit(img, h=H):
    img = img.convert("RGB")
    return img.resize((round(img.width * h / img.height), h), Image.LANCZOS)

def crop(path, box):
    return Image.open(path).convert("RGB").crop(box)

def board(parts, name, h=H):
    gap, pad, lab = 40, 36, 86
    parts = [(t, s, fit(i, h)) for t, s, i in parts]
    w = sum(p[2].width for p in parts) + gap * (len(parts) - 1) + pad * 2
    c = Image.new("RGB", (w, h + lab + pad * 2), BG)
    d = ImageDraw.Draw(c); x = pad
    for t, s, img in parts:
        d.text((x, pad), t, fill=INK, font=big); d.text((x, pad + 40), s, fill=MUTED, font=small)
        c.paste(img, (x, pad + lab)); x += img.width + gap
    c.save(os.path.join(out, name), optimize=True); print(name, c.size)

R = lambda n: Image.open(os.path.join(refs, n)); P = lambda n: Image.open(os.path.join(proto, n)); C = lambda n: Image.open(os.path.join(cur, n))
ref = "Reference. Private review only"; prop = "Proposed (prototype)"
board([("Bevel, Journal", ref, R("m-bevel-cal.jpg")), ("Oura, Today", ref, R("oura-home.jpg")), ("Proposed Today", prop, P("today-changed.png"))], "ref-today.png")
board([("Apple Health, detail", ref, R("ah-heart.jpg")), ("Apple Health, chart", ref, R("m-applehealth-bar.jpg")), ("Proposed History", prop, P("history.png"))], "ref-history.png")
board([("Apple Health, Summary", ref, R("ah-summary.jpg")), ("Proposed Possible triggers", prop, P("patterns.png")), ("Proposed Your journey", prop, P("journey.png"))], "ref-patterns.png")
board([("Ultrahuman, food", ref, R("m-uh-food-05.jpg")), ("stoic., answers", ref, R("m-stoic-mood-03.jpg")), ("Proposed Log bloating", prop, P("log-bloating.png")), ("Proposed Add meal by hand", prop, P("meal-manual.png"))], "ref-logging.png")
board([("Cronometer, matching", ref, Image.open(os.path.join(cron, "c04.img"))), ("Cronometer, matched", ref, Image.open(os.path.join(cron, "c05.img"))), ("Cronometer, also have?", ref, Image.open(os.path.join(cron, "c06.img"))),
       ("Proposed dish check", prop, P("meal-photo-dish.png")), ("Proposed suggestions", prop, P("meal-ai-review.png"))], "ref-ai.png")
board([("shadcn/ui, login blocks", "Reference code (MIT). Private review only", crop(os.path.join(refs2, "shadcn-blocks-login.jpg"), (20, 440, 1060, 1260))), ("Proposed Sign in", prop, P("signin.png")), ("Proposed invitation", prop, P("activate.png")), ("Proposed reset", prop, P("forgot.png"))], "ref-auth.png")
board([("Headspace, library", ref, crop(os.path.join(refs2, "headspace.jpg"), (0, 0, 1280, 2500))), ("Proposed Learn", prop, P("learn.png")), ("Proposed daily card", prop, P("card.png"))], "ref-learn.png")
board([("Apple Health, iPad", ref, R("ah-ipad-summary.jpg")), ("Clearful", ref, R("r-journal-6.jpg")), ("Proposed computer layout", prop, P("today-changed-desk.png"))], "ref-desktop.png", h=1100)
cv = "Current app (tested candidate)"; same = "Same made-up diary, same moment"
board([(cv, same, C("today.png")), ("Proposed", same, P("today-changed.png"))], "cur-today.png")
board([(cv, same, C("history.png")), ("Proposed", same, P("history.png"))], "cur-history.png")
board([(cv, same, C("patterns.png")), ("Proposed", same, P("patterns.png"))], "cur-patterns.png")
board([(cv, same, C("bloat.png")), ("Proposed", same, P("episode.png"))], "cur-bloating.png")
