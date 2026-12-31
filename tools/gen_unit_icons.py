"""简化角色 icon：大色块剪影 + 清晰职业特征，小尺寸可辨"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "assets"
MAGENTA = (255, 0, 255, 255)
OUTLINE = (20, 24, 32, 255)
S = 64


def new_img():
    return Image.new("RGBA", (S, S), MAGENTA)


def save(img, name):
    rgb = Image.new("RGB", img.size, (255, 0, 255))
    rgb.paste(img, mask=img.split()[-1])
    path = OUT / name
    rgb.save(path, "JPEG", quality=92)
    print("wrote", path)


def head(d, cx, cy, r, skin=(240, 210, 180, 255)):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=skin, outline=OUTLINE, width=2)


def body(d, x0, y0, x1, y1, color):
    d.rounded_rectangle([x0, y0, x1, y1], radius=4, fill=color, outline=OUTLINE, width=2)


def gen_warrior():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (196, 163, 90, 255)
    body(d, 20, 28, 44, 52, c)
    head(d, 32, 20, 10)
    # 盾
    d.ellipse([12, 30, 26, 48], fill=(180, 160, 120, 255), outline=OUTLINE, width=2)
    # 剑
    d.rectangle([46, 18, 50, 46], fill=(230, 230, 240, 255), outline=OUTLINE)
    d.rectangle([42, 34, 54, 38], fill=(160, 120, 50, 255))
    save(img, "unit-warrior.jpg")


def gen_archer():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (90, 143, 196, 255)
    body(d, 22, 28, 42, 52, c)
    head(d, 32, 20, 9)
    # 帽檐
    d.ellipse([22, 10, 42, 20], fill=(50, 90, 140, 255), outline=OUTLINE)
    # 弓
    d.arc([40, 18, 58, 50], 270, 90, fill=(120, 80, 40, 255), width=4)
    d.line([44, 20, 44, 48], fill=(230, 220, 190, 255), width=2)
    save(img, "unit-archer.jpg")


def gen_spear():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (122, 184, 122, 255)
    body(d, 22, 30, 42, 52, c)
    head(d, 32, 22, 9)
    # 长枪竖穿
    d.line([48, 8, 48, 56], fill=(140, 100, 50, 255), width=4)
    d.polygon([(48, 4), (42, 16), (54, 16)], fill=(210, 215, 225, 255), outline=OUTLINE)
    save(img, "unit-spear.jpg")


def gen_mage():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (155, 90, 196, 255)
    body(d, 20, 30, 44, 54, c)
    head(d, 32, 24, 8)
    # 尖帽
    d.polygon([(32, 2), (18, 22), (46, 22)], fill=(120, 60, 180, 255), outline=OUTLINE)
    # 杖+球
    d.line([50, 18, 50, 52], fill=(100, 70, 40, 255), width=3)
    d.ellipse([44, 8, 56, 20], fill=(180, 220, 255, 255), outline=OUTLINE, width=2)
    save(img, "unit-mage.jpg")


def gen_knight():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (212, 165, 116, 255)
    body(d, 18, 30, 46, 52, c)
    # 盔（代替头）
    d.ellipse([20, 10, 44, 34], fill=(190, 160, 110, 255), outline=OUTLINE, width=2)
    d.rectangle([28, 20, 36, 34], fill=(40, 50, 60, 255))
    d.polygon([(20, 16), (32, 4), (44, 16)], fill=(170, 140, 90, 255), outline=OUTLINE)
    # 小盾
    d.ellipse([8, 32, 22, 48], fill=(160, 140, 100, 255), outline=OUTLINE, width=2)
    save(img, "unit-knight.jpg")


def gen_golem():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (138, 143, 154, 255)
    # 厚方身体
    d.rounded_rectangle([14, 16, 50, 54], radius=3, fill=c, outline=OUTLINE, width=2)
    # 眼睛
    d.rectangle([22, 26, 28, 32], fill=(255, 220, 80, 255), outline=OUTLINE)
    d.rectangle([36, 26, 42, 32], fill=(255, 220, 80, 255), outline=OUTLINE)
    # 裂纹
    d.line([32, 16, 28, 40], fill=(90, 95, 105, 255), width=2)
    d.line([28, 40, 38, 54], fill=(90, 95, 105, 255), width=2)
    save(img, "unit-golem.jpg")


def gen_grunt():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (106, 154, 74, 255)
    body(d, 20, 28, 44, 52, c)
    head(d, 32, 20, 10, skin=(90, 130, 60, 255))
    # 爪
    for x in (10, 14, 18):
        d.line([x, 36, x - 4, 48], fill=(220, 220, 200, 255), width=3)
    save(img, "enemy-grunt.jpg")


def gen_brute():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (74, 122, 58, 255)
    d.rounded_rectangle([16, 22, 48, 54], radius=4, fill=c, outline=OUTLINE, width=2)
    head(d, 32, 18, 10, skin=(70, 110, 50, 255))
    # 大锤
    d.line([50, 20, 50, 48], fill=(100, 70, 40, 255), width=4)
    d.rounded_rectangle([42, 10, 58, 24], radius=2, fill=(120, 120, 130, 255), outline=OUTLINE, width=2)
    save(img, "enemy-brute.jpg")


def gen_elite():
    img = new_img()
    d = ImageDraw.Draw(img)
    c = (47, 90, 40, 255)
    body(d, 20, 30, 44, 52, c)
    head(d, 32, 20, 9, skin=(60, 100, 50, 255))
    # 角
    d.polygon([(24, 14), (20, 4), (28, 12)], fill=(200, 180, 80, 255), outline=OUTLINE)
    d.polygon([(40, 14), (44, 4), (36, 12)], fill=(200, 180, 80, 255), outline=OUTLINE)
    # 短弓
    d.arc([42, 22, 58, 48], 270, 90, fill=(100, 70, 40, 255), width=3)
    save(img, "enemy-elite.jpg")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    gen_warrior()
    gen_archer()
    gen_spear()
    gen_mage()
    gen_knight()
    gen_golem()
    gen_grunt()
    gen_brute()
    gen_elite()
    print("done")


if __name__ == "__main__":
    main()
