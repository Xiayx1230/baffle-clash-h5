"""按角色 / 技能 / 强化名称生成挡板 icon（品红底便于抠图）"""
import math
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "assets"
MAGENTA = (255, 0, 255, 255)
OUTLINE = (13, 20, 28, 255)
SIZE = 128


def new_img(w=SIZE, h=SIZE):
    return Image.new("RGBA", (w, h), MAGENTA)


def save(img, name):
    rgb = Image.new("RGB", img.size, (255, 0, 255))
    rgb.paste(img, mask=img.split()[-1])
    path = OUT / name
    rgb.save(path, "JPEG", quality=92)
    print("wrote", path)


def draw_outline_poly(d, pts, fill, width=3):
    d.polygon(pts, fill=fill)
    d.line(pts + [pts[0]], fill=OUTLINE, width=width)


# ---------- 徽记：按名称含义 ----------

def emblem_sword(d, cx, cy, scale=1.0):
    s = int(22 * scale)
    d.rectangle([cx - 4, cy - s, cx + 4, cy + s // 2], fill=(240, 240, 245, 255), outline=OUTLINE)
    d.rectangle([cx - s // 2, cy + s // 2 - 3, cx + s // 2, cy + s // 2 + 4], fill=(180, 140, 60, 255), outline=OUTLINE)
    d.rectangle([cx - 4, cy + s // 2, cx + 4, cy + s], fill=(120, 80, 40, 255))


def emblem_bow(d, cx, cy, scale=1.0):
    s = int(26 * scale)
    d.arc([cx - s, cy - s, cx + s // 4, cy + s], 270, 90, fill=(90, 60, 30, 255), width=5)
    d.line([cx - s // 2, cy - s + 4, cx - s // 2, cy + s - 4], fill=(230, 220, 190, 255), width=3)
    d.line([cx - s // 2, cy, cx + s // 4, cy], fill=(210, 210, 220, 255), width=3)


def emblem_spear(d, cx, cy, scale=1.0):
    s = int(32 * scale)
    d.line([cx, cy + s, cx, cy - s], fill=(160, 120, 60, 255), width=5)
    d.polygon(
        [(cx, cy - s - 8), (cx - 9, cy - s + 14), (cx + 9, cy - s + 14)],
        fill=(200, 210, 220, 255),
        outline=OUTLINE,
    )


def emblem_staff(d, cx, cy, scale=1.0):
    s = int(24 * scale)
    d.line([cx, cy + s, cx, cy - s // 3], fill=(70, 45, 110, 255), width=5)
    d.ellipse(
        [cx - 12, cy - s - 6, cx + 12, cy - s + 18],
        fill=(160, 230, 255, 255),
        outline=OUTLINE,
        width=2,
    )
    d.ellipse([cx - 5, cy - s + 2, cx + 5, cy - s + 12], fill=(240, 250, 255, 255))
    for dx, dy in [(-16, -4), (16, 2), (0, 10), (-10, 8)]:
        d.ellipse([cx + dx - 2, cy + dy - 2, cx + dx + 2, cy + dy + 2], fill=(255, 255, 200, 255))


def emblem_helmet(d, cx, cy, scale=1.0):
    s = int(22 * scale)
    d.ellipse([cx - s, cy - s, cx + s, cy + s // 3], fill=(210, 180, 130, 255), outline=OUTLINE, width=2)
    d.rectangle([cx - s, cy - 2, cx + s, cy + s // 2], fill=(190, 155, 105, 255), outline=OUTLINE)
    d.rectangle([cx - 5, cy - 4, cx + 5, cy + s // 2], fill=(40, 50, 60, 255))
    d.polygon([(cx - s, cy - s // 3), (cx, cy - s - 6), (cx + s, cy - s // 3)], fill=(170, 140, 90, 255))


def emblem_rock(d, cx, cy, scale=1.0):
    s = int(28 * scale)
    pts = [
        (cx - s, cy + s // 2),
        (cx - s // 2, cy - s),
        (cx + s // 2, cy - s + 6),
        (cx + s, cy),
        (cx + s // 3, cy + s),
        (cx - s // 3, cy + s),
    ]
    d.polygon(pts, fill=(120, 125, 135, 255), outline=OUTLINE)
    d.line([cx - s // 3, cy - 4, cx + s // 4, cy + 8], fill=(90, 95, 105, 255), width=2)


def emblem_dual_blade(d, cx, cy, scale=1.0):
    """剑圣：双手大剑"""
    s = int(26 * scale)
    for dx, ang in [(-10, -0.35), (10, 0.35)]:
        # 简化：两把斜剑
        x0, y0 = cx + dx - int(8 * scale), cy + s // 2
        x1, y1 = cx + dx + int(6 * scale), cy - s
        d.line([x0, y0, x1, y1], fill=(232, 208, 128, 255), width=max(3, int(5 * scale)))
        d.line([x0, y0, x1, y1], fill=(250, 250, 255, 255), width=max(2, int(2 * scale)))
    d.ellipse([cx - 6, cy + 4, cx + 6, cy + 16], fill=(180, 140, 60, 255), outline=OUTLINE)


def emblem_whirlwind(d, cx, cy, scale=1.0):
    """旋风斩"""
    s = int(28 * scale)
    for i, r in enumerate([s, int(s * 0.65), int(s * 0.35)]):
        d.arc(
            [cx - r, cy - r, cx + r, cy + r],
            20 + i * 40,
            300 + i * 20,
            fill=(255, 140, 140, 255),
            width=max(3, int(4 * scale)),
        )
    emblem_sword(d, cx, cy, scale * 0.55)


def emblem_leap(d, cx, cy, scale=1.0):
    """跳斩：竖劈+落地冲击"""
    s = int(28 * scale)
    d.line([cx, cy - s, cx, cy + s // 3], fill=(120, 255, 190, 255), width=max(4, int(6 * scale)))
    d.polygon(
        [(cx, cy - s - 4), (cx - 10, cy - s + 16), (cx + 10, cy - s + 16)],
        fill=(230, 255, 245, 255),
        outline=OUTLINE,
    )
    d.arc([cx - s, cy + s // 4, cx + s, cy + s], 200, 340, fill=(126, 200, 255, 255), width=4)


def emblem_haste(d, cx, cy, scale=1.0):
    """急速：速度箭头"""
    s = int(26 * scale)
    d.polygon(
        [(cx + s, cy), (cx - s // 3, cy - s), (cx - s // 3, cy - s // 4), (cx - s, cy - s // 4),
         (cx - s, cy + s // 4), (cx - s // 3, cy + s // 4), (cx - s // 3, cy + s)],
        fill=(240, 160, 80, 255),
        outline=OUTLINE,
    )
    d.line([cx - s + 4, cy, cx + s - 10, cy], fill=(255, 230, 180, 255), width=3)


def emblem_spring(d, cx, cy, scale=1.0):
    s = int(18 * scale)
    for i in range(5):
        y = cy - s + i * 7
        d.arc([cx - s, y, cx + s, y + 10], 0, 180, fill=(255, 230, 140, 255), width=4)


def emblem_clock(d, cx, cy, scale=1.0):
    s = int(22 * scale)
    d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=(230, 245, 255, 255), outline=OUTLINE, width=3)
    d.line([cx, cy, cx, cy - s + 6], fill=OUTLINE, width=3)
    d.line([cx, cy, cx + s // 2 + 2, cy + 4], fill=OUTLINE, width=3)
    d.ellipse([cx - 3, cy - 3, cx + 3, cy + 3], fill=OUTLINE)


def emblem_prism(d, cx, cy, scale=1.0):
    s = int(22 * scale)
    d.polygon(
        [(cx, cy - s), (cx + s, cy + s // 2), (cx - s, cy + s // 2)],
        fill=(200, 245, 255, 255),
        outline=OUTLINE,
    )
    d.line([cx, cy - s, cx, cy + s // 2], fill=(255, 255, 255, 255), width=2)


def emblem_bell(d, cx, cy, scale=1.0):
    s = int(20 * scale)
    d.ellipse([cx - s // 2, cy - s - 2, cx + s // 2, cy - s // 2], fill=(250, 210, 90, 255), outline=OUTLINE)
    d.pieslice([cx - s, cy - s // 2, cx + s, cy + s], 0, 180, fill=(250, 210, 90, 255), outline=OUTLINE)
    d.ellipse([cx - 4, cy + s - 2, cx + 4, cy + s + 6], fill=(180, 140, 40, 255), outline=OUTLINE)


def emblem_slime(d, cx, cy, scale=1.0):
    s = int(28 * scale)
    d.ellipse([cx - s, cy - s // 2, cx + s, cy + s], fill=(94, 207, 138, 255), outline=OUTLINE, width=3)
    d.ellipse([cx - 8, cy - 4, cx - 2, cy + 4], fill=(20, 40, 30, 255))
    d.ellipse([cx + 2, cy - 4, cx + 8, cy + 4], fill=(20, 40, 30, 255))
    d.ellipse([cx - 6, cy + s // 2, cx + 6, cy + s - 2], fill=(180, 255, 210, 255))


def emblem_enhance_base(d, cx, cy, scale=1.0):
    """强化底：小剑圣剑"""
    emblem_dual_blade(d, cx - int(4 * scale), cy + int(2 * scale), scale * 0.7)


def emblem_blade_atk(d, cx, cy, scale=1.0):
    """剑圣加攻"""
    emblem_enhance_base(d, cx - 8, cy + 4, scale)
    s = int(14 * scale)
    d.polygon(
        [(cx + 18, cy - 4), (cx + 8, cy - s), (cx + 8, cy - 2), (cx - 2, cy - 2),
         (cx - 2, cy + 6), (cx + 8, cy + 6), (cx + 8, cy + s)],
        fill=(255, 120, 80, 255),
        outline=OUTLINE,
    )


def emblem_blade_hp(d, cx, cy, scale=1.0):
    """剑圣加血"""
    emblem_enhance_base(d, cx - 10, cy + 4, scale)
    s = int(12 * scale)
    hx, hy = cx + 16, cy
    d.polygon(
        [
            (hx, hy + s),
            (hx - s, hy - 2),
            (hx - s // 2, hy - s),
            (hx, hy - s // 3),
            (hx + s // 2, hy - s),
            (hx + s, hy - 2),
        ],
        fill=(255, 90, 110, 255),
        outline=OUTLINE,
    )


def emblem_blade_lifesteal(d, cx, cy, scale=1.0):
    """剑圣嗜血"""
    emblem_enhance_base(d, cx - 8, cy + 2, scale)
    s = int(14 * scale)
    d.ellipse([cx + 8, cy - s, cx + 8 + s, cy], fill=(180, 30, 50, 255), outline=OUTLINE)
    d.polygon(
        [(cx + 8 + s // 2, cy + s // 2), (cx + 4, cy - 2), (cx + 12 + s, cy - 2)],
        fill=(180, 30, 50, 255),
        outline=OUTLINE,
    )


def emblem_blade_dodge(d, cx, cy, scale=1.0):
    """剑圣闪避"""
    emblem_enhance_base(d, cx - 6, cy + 4, scale)
    s = int(16 * scale)
    for i in range(3):
        y = cy - s + i * 10
        d.arc([cx + 4, y, cx + 4 + s, y + 14], 200, 340, fill=(140, 210, 255, 255), width=3)


def emblem_blade_crit(d, cx, cy, scale=1.0):
    """剑圣暴击"""
    emblem_enhance_base(d, cx - 8, cy + 4, scale)
    s = int(12 * scale)
    sx, sy = cx + 18, cy - 4
    pts = []
    for i in range(8):
        ang = -math.pi / 2 + i * math.pi / 4
        r = s if i % 2 == 0 else s // 2
        pts.append((sx + int(math.cos(ang) * r), sy + int(math.sin(ang) * r)))
    d.polygon(pts, fill=(255, 220, 80, 255), outline=OUTLINE)


# ---------- 外形 ----------

def gen_hbar(name, color, emblem_fn):
    w, h = 160, 80
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    pad = 4
    d.rectangle([pad, pad, w - pad, h - pad], fill=color, outline=OUTLINE, width=3)
    emblem_fn(d, w // 2, h // 2, 1.35)
    save(img, name)


def gen_vbar(name, color, emblem_fn):
    w, h = 64, 160
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    pad = 4
    d.rectangle([pad, pad, w - pad, h - pad], fill=color, outline=OUTLINE, width=3)
    emblem_fn(d, w // 2, h // 2, 1.25)
    save(img, name)


def gen_block(name, color, emblem_fn, aspect=(128, 128)):
    w, h = aspect
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    pad = 4
    d.rectangle([pad, pad, w - pad, h - pad], fill=color, outline=OUTLINE, width=3)
    emblem_fn(d, w // 2, h // 2, 1.45)
    save(img, name)


def gen_wedge(name, color, emblem_fn):
    w = h = 128
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    p = 4
    pts = [(p, h - p), (w - p, h - p), (w - p, p)]
    draw_outline_poly(d, pts, color, 3)
    emblem_fn(d, int(w * 0.70), int(h * 0.68), 1.15)
    save(img, name)


def gen_wedge_up(name, color, emblem_fn):
    """跳斩：上三角"""
    w = h = 128
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    p = 4
    pts = [(p, p), (w - p, p), (p, h - p)]
    draw_outline_poly(d, pts, color, 3)
    emblem_fn(d, int(w * 0.38), int(h * 0.38), 1.1)
    save(img, name)


def gen_diamond(name, color, emblem_fn):
    """完整菱形：可有深浅面，但不画十字黑线"""
    w = h = 128
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    p = 4
    cx, cy = w // 2, h // 2
    top, right, bottom, left = (cx, p), (w - p, cy), (cx, h - p), (p, cy)
    mid = (cx, cy)
    c0 = color
    c1 = tuple(max(0, min(255, int(v * 0.88))) if i < 3 else v for i, v in enumerate(color))
    tris = [
        ([left, mid, top], c0),
        ([top, mid, right], c1),
        ([right, mid, bottom], c0),
        ([bottom, mid, left], c1),
    ]
    for pts, fill in tris:
        d.polygon(pts, fill=fill)  # 无内描边
    d.polygon([top, right, bottom, left], outline=OUTLINE, width=3)
    emblem_fn(d, cx, cy, 1.15)
    save(img, name)


def gen_round(name, color, emblem_fn, aspect=(128, 128)):
    w, h = aspect
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    pad = 4
    d.ellipse([pad, pad, w - pad, h - pad], fill=color, outline=OUTLINE, width=3)
    emblem_fn(d, w // 2, h // 2, 1.2 if w == h else 1.05)
    save(img, name)


def gen_enhance_card(name, color, emblem_fn):
    """强化：圆角卡面 + 名称徽记"""
    w = h = 128
    img = new_img(w, h)
    d = ImageDraw.Draw(img)
    pad = 6
    d.rounded_rectangle([pad, pad, w - pad, h - pad], radius=14, fill=color, outline=OUTLINE, width=3)
    # 顶条金边
    d.rectangle([pad + 8, pad + 8, w - pad - 8, pad + 22], fill=(232, 208, 128, 255), outline=OUTLINE)
    emblem_fn(d, w // 2, h // 2 + 8, 1.35)
    save(img, name)


def main():
    OUT.mkdir(parents=True, exist_ok=True)

    # —— 角色挡板 ——
    gen_hbar("baffle-warrior.jpg", (196, 163, 90, 255), emblem_sword)       # 战士
    gen_wedge("baffle-archer.jpg", (90, 143, 196, 255), emblem_bow)         # 弓箭
    gen_vbar("baffle-spear.jpg", (122, 184, 122, 255), emblem_spear)         # 枪兵
    gen_diamond("baffle-mage.jpg", (120, 70, 175, 255), emblem_staff)        # 法师
    gen_round("baffle-knight.jpg", (212, 165, 116, 255), emblem_helmet, (160, 80))  # 骑士
    gen_block("baffle-golem.jpg", (138, 143, 154, 255), emblem_rock, (128, 128))    # 石像
    gen_diamond("baffle-blademaster.jpg", (232, 208, 128, 255), emblem_dual_blade)  # 剑圣

    # —— 技能 / 地块 ——
    gen_wedge("baffle-whirlwind.jpg", (255, 138, 138, 255), emblem_whirlwind)   # 旋风斩
    gen_wedge_up("baffle-leapstrike.jpg", (125, 255, 196, 255), emblem_leap)  # 跳斩
    gen_block("baffle-hastepad.jpg", (240, 160, 96, 255), emblem_haste, (96, 96))  # 急速
    gen_block("baffle-slime-goo.jpg", (94, 207, 138, 255), emblem_slime, (160, 80))  # 粘液

    # —— 玩具（表内可启用）——
    gen_round("baffle-spring.jpg", (232, 160, 74, 255), emblem_spring, (96, 96))
    gen_block("baffle-chrono.jpg", (110, 198, 255, 255), emblem_clock, (160, 80))
    gen_wedge("baffle-prism.jpg", (184, 240, 255, 255), emblem_prism)
    gen_round("baffle-echo.jpg", (240, 208, 96, 255), emblem_bell, (96, 96))

    # —— 强化（按名称）——
    gen_enhance_card("baffle-blade-atk.jpg", (232, 176, 96, 255), emblem_blade_atk)          # 剑圣加攻
    gen_enhance_card("baffle-blade-hp.jpg", (232, 144, 144, 255), emblem_blade_hp)            # 剑圣加血
    gen_enhance_card("baffle-blade-lifesteal.jpg", (200, 80, 100, 255), emblem_blade_lifesteal)  # 剑圣嗜血
    gen_enhance_card("baffle-blade-dodge.jpg", (140, 200, 230, 255), emblem_blade_dodge)      # 剑圣闪避
    gen_enhance_card("baffle-blade-crit.jpg", (240, 210, 100, 255), emblem_blade_crit)        # 剑圣暴击

    print("done")


if __name__ == "__main__":
    main()
