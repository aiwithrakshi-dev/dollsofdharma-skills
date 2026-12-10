"""Hook 0-6.55 s: the deer clip with the title text placed BEHIND the deer (deer cut out per frame and laid back on top).
Writes hook.mp4 at 1080x1920, 30 fps. Usage: compose.py [test_time]"""
import sys, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS, DUR, SLOW = 1080, 1920, 30, 6.55, 1.30
ANTON = "/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf"
MONT = "/usr/share/fonts/truetype/google-fonts/ofl/montserrat/Montserrat[wght].ttf"
def ease(u): u = min(max(u, 0), 1); return 1 - (1 - u) ** 3
def text_layer(t):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    a = ease(t / 0.55) * (1 - ease((t - 6.15) / 0.4))
    big = ImageFont.truetype(ANTON, 236); sub = ImageFont.truetype(ANTON, 96)
    rise = int(70 * (1 - ease(t / 0.6)))
    for txt, f, y, col, sh in (("A FATAL CURSE", sub, 452, (255, 200, 58), 6), ("ONE ARROW", big, 560, (255, 244, 220), 10)):
        tw = d.textlength(txt, font=f); x = (W - tw) / 2
        sha = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sha).text((x, y + rise + sh), txt, font=f, fill=(20, 8, 4, int(150 * a)))
        L.alpha_composite(sha.filter(ImageFilter.GaussianBlur(8)))
        d.text((x, y + rise), txt, font=f, fill=col + (int(255 * a),))
    return L
def front_layer(t):
    L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    a = ease((t - 0.15) / 0.4) * (1 - ease((t - 6.15) / 0.4))
    f = ImageFont.truetype(MONT, 34); f.set_variation_by_name("Black")
    txt = "DAY 9 OF 400  ·  MAHABHARATA"; tw = d.textlength(txt, font=f)
    d.rounded_rectangle(((W - tw) / 2 - 26, 332, (W + tw) / 2 + 26, 390), 29, fill=(20, 10, 6, int(150 * a)))
    d.text(((W - tw) / 2, 340), txt, font=f, fill=(255, 200, 58, int(255 * a)))
    return L
def frame(t):
    i = min(121, int(round(t / SLOW * 24)) + 1)
    bg = Image.open(f"frames/f{i:03d}.jpg").convert("RGBA").resize((W, H))
    m = Image.open(f"mask/f{i:03d}_u2net.png").convert("L").resize((W, H)).filter(ImageFilter.GaussianBlur(1.2))
    deer = bg.copy(); deer.putalpha(m)
    out = bg.copy(); out.alpha_composite(text_layer(t)); out.alpha_composite(deer); out.alpha_composite(front_layer(t))
    z = 1.0 + 0.05 * (t / DUR)                      # slow push-in
    cw, ch = W / z, H / z
    out = out.crop(((W - cw) / 2, (H - ch) / 2 + 30 * (z - 1), (W + cw) / 2, (H + ch) / 2 + 30 * (z - 1))).resize((W, H), Image.LANCZOS)
    if t < 0.15: out = Image.blend(Image.new("RGBA", (W, H), (0, 0, 0, 255)), out, t / 0.15)
    return out.convert("RGB")
if len(sys.argv) > 1:
    for k, t in enumerate(map(float, sys.argv[1:])): frame(t).save(f"/tmp/hook_test_{k}.jpg", quality=90)
    sys.exit()
p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                      "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "hook.mp4"], stdin=subprocess.PIPE)
for n in range(int(round(DUR * FPS))):
    p.stdin.write(frame(n / FPS).tobytes())
p.stdin.close(); p.wait(); print("hook.mp4 written")
