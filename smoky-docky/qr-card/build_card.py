#!/usr/bin/env python3
"""Smoky Docky QR menu card - print-ready tent card generator."""
import qrcode, qrcode.constants
from PIL import Image, ImageDraw, ImageFont, ImageOps

URL = "https://itprior-smoky-menu.itprior-innovations.workers.dev/"
YEL = (242, 183, 5); BLK = (11, 10, 9); WHT = (255, 255, 255); MUT = (255, 255, 255)
DPI = 300
A6 = (1240, 1748)          # 105 x 148 mm at 300 dpi
A4L = (3508, 2480)         # A4 landscape at 300 dpi

F_PF  = "/tmp/fonts/playfair-display_latest_latin-700-normal.ttf"
F_PFI = "/tmp/fonts/playfair-italic.ttf"
F_IN  = "/tmp/fonts/inter_latest_latin-400-normal.ttf"
F_IN6 = "/tmp/fonts/inter_latest_latin-600-normal.ttf"

_raw = Image.open("/tmp/logo_clean.png")  # webp has broken EXIF/alpha; pre-converted via ffmpeg
_bg = Image.new("RGBA", _raw.size, (0, 0, 0, 255))
logo = Image.alpha_composite(_bg, _raw).convert("RGB")

def font(path, size): return ImageFont.truetype(path, size)

def draw_tracked(draw, xy, text, fnt, fill, tracking=0, anchor_center_x=None):
    """Draw text with letter tracking. Returns total width."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if anchor_center_x is not None:
        x = anchor_center_x - total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking
    return total

def make_qr(payload, px=620):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=4)
    q.add_data(payload); q.make(fit=True)
    img = q.make_image(fill_color="black", back_color="white").convert("RGB")
    return img.resize((px, px), Image.NEAREST)

def rounded(draw, box, r, **kw):
    draw.rounded_rectangle(box, radius=r, **kw)

def front_panel():
    W, H = A6
    im = Image.new("RGB", (W, H), BLK)
    d = ImageDraw.Draw(im)
    # thin yellow frame
    d.rectangle([36, 36, W-37, H-37], outline=YEL, width=3)
    cx = W // 2
    # badge
    bw = 500; bh = int(bw * logo.height / logo.width)
    im.paste(logo.resize((bw, bh), Image.LANCZOS), (cx - bw//2, 100))
    y = 100 + bh + 34
    draw_tracked(d, (0, y), "CHARCOAL SHAWARMA", font(F_IN6, 40), YEL, tracking=10, anchor_center_x=cx)
    y += 78
    # rule with diamond
    d.line([cx-200, y, cx-26, y], fill=YEL, width=2); d.line([cx+26, y, cx+200, y], fill=YEL, width=2)
    d.polygon([(cx-14, y), (cx, y-12), (cx+14, y), (cx, y+12)], fill=YEL)
    y += 40
    draw_tracked(d, (0, y), "SCAN FOR THE MENU", font(F_IN6, 46), WHT, tracking=8, anchor_center_x=cx)
    # QR card
    qcs = 700
    qx, qy = cx - qcs//2, y + 72
    rounded(d, [qx-8, qy-8, qx+qcs+8, qy+qcs+8], 28, outline=YEL, width=4)
    rounded(d, [qx, qy, qx+qcs, qy+qcs], 24, fill=WHT)
    qr = make_qr(URL, 620)
    im.paste(qr, (qx + (qcs-620)//2, qy + (qcs-620)//2))
    # center logo pad: ~26% of QR width, well under 30% damage budget
    pw, ph = 176, 124
    px0, py0 = cx - pw//2, qy + qcs//2 - ph//2
    rounded(d, [px0-4, py0-4, px0+pw+4, py0+ph+4], 20, fill=WHT)
    rounded(d, [px0, py0, px0+pw, py0+ph], 16, fill=BLK)
    lw = pw - 24; lh = int(lw * logo.height / logo.width)
    im.paste(logo.resize((lw, lh), Image.LANCZOS), (cx - lw//2, py0 + (ph-lh)//2))
    y = qy + qcs + 52
    # tagline
    d.text((cx, y), "The way you love it", font=font(F_PFI, 58), fill=YEL, anchor="ma")
    y += 92
    d.text((cx, y), "Order on WhatsApp   +91 70227 12202", font=font(F_IN, 36), fill=(230, 226, 218), anchor="ma")
    y += 56
    d.text((cx, y), "smokydocky.com", font=font(F_IN, 28), fill=(140, 134, 122), anchor="ma")
    return im

def back_panel():
    W, H = A6
    im = Image.new("RGB", (W, H), BLK)
    d = ImageDraw.Draw(im)
    d.rectangle([36, 36, W-37, H-37], outline=YEL, width=3)
    cx = W // 2
    bw = 680; bh = int(bw * logo.height / logo.width)
    im.paste(logo.resize((bw, bh), Image.LANCZOS), (cx - bw//2, 470))
    y = 470 + bh + 70
    d.text((cx, y), "The way you love it", font=font(F_PFI, 66), fill=YEL, anchor="ma")
    y += 120
    draw_tracked(d, (0, y), "FRESH CHARCOAL, EVERY DAY", font(F_IN6, 34), (200, 196, 188), tracking=6, anchor_center_x=cx)
    return im

def print_sheet(front, back):
    im = Image.new("RGB", A4L, (255, 255, 255))
    d = ImageDraw.Draw(im)
    mid = A4L[0] // 2
    # center panels on each half
    im.paste(back.rotate(180),  (mid - A6[0] - 40, (A4L[1] - A6[1]) // 2))  # tent: back reads upright when folded
    im.paste(front, (mid + 40,        (A4L[1] - A6[1]) // 2))
    # dashed fold line
    for yy in range(0, A4L[1], 24):
        d.line([mid, yy, mid, yy + 12], fill=(120, 120, 120), width=2)
    d.text((mid, 30), "FOLD", font=font(F_IN, 26), fill=(120, 120, 120), anchor="ma")
    return im

front = front_panel()
back = back_panel()
front.save("/downloads/smoky/qr_card/card_front.png", dpi=(DPI, DPI))
back.save("/downloads/smoky/qr_card/card_back.png", dpi=(DPI, DPI))
sheet = print_sheet(front, back)
sheet.save("/downloads/smoky/qr_card/print_sheet_a4.png", dpi=(DPI, DPI))
sheet.save("/downloads/smoky/qr_card/print_sheet_a4.pdf", resolution=DPI)
front.save("/downloads/smoky/qr_card/card_front.pdf", resolution=DPI)
print("built")

# --- scan verification ---
import cv2, numpy as np
def scan(img, label):
    arr = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    det = cv2.QRCodeDetector()
    data, pts, _ = det.detectAndDecode(arr)
    print(f"{label}: decoded={data!r} found={pts is not None}")
    return data

scan(front, "full card")
scan(front.resize((front.width//2, front.height//2), Image.LANCZOS), "50% (QR ~28mm)")
scan(front.resize((int(front.width*0.35), int(front.height*0.35)), Image.LANCZOS), "35% (QR ~20mm)")
# 8-degree rotation
rot = front.rotate(8, expand=True, fillcolor=(30, 30, 30))
scan(rot, "rotated 8 deg")
