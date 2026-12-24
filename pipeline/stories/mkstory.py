import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
bg, out, top, mid, bot = sys.argv[1:6]
F = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"
im = Image.open(bg).convert("RGB").resize((1080, 1920))
blur = im.filter(ImageFilter.GaussianBlur(18)).point(lambda v: int(v * 0.55))
card = im.resize((760, 1351)); W = Image.new("RGB", (1080, 1920)); W.paste(blur, (0, 0))
d = ImageDraw.Draw(W)
d.rounded_rectangle((152, 372, 948, 1759), 40, fill="#ffffff"); W.paste(card, (160, 380))
def center(y, s, size, fill, stroke=8):
    f = ImageFont.truetype(F, size); w = d.textlength(s, font=f); d.text(((1080 - w) / 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill="#241726")
center(120, top, 92, "#ffd34a"); center(240, mid, 70, "#ffffff")
d.rounded_rectangle((240, 1790, 840, 1880), 45, fill="#e0303a"); center(1797, bot, 54, "#ffffff", 0)
W.save(out)
