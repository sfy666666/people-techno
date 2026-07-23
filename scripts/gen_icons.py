"""
生成 UniApp 微信小程序 TabBar 图标
尺寸 81x81 像素（推荐）
"""
from PIL import Image, ImageDraw
import os

# 输出目录
OUT_DIR = r"G:\UniappWorkSpace\people-techno\static\tabbar"
os.makedirs(OUT_DIR, exist_ok=True)

# 颜色
GRAY = (150, 150, 150, 255)      # 未选中 - 灰色
GREEN = (74, 222, 128, 255)      # 选中 - 主题绿

SIZE = 81


def draw_home(draw, color):
    """首页 - 房子图标"""
    # 屋顶（三角形）
    draw.polygon([
        (SIZE * 0.5, SIZE * 0.15),   # 顶点
        (SIZE * 0.15, SIZE * 0.45),  # 左下
        (SIZE * 0.85, SIZE * 0.45)   # 右下
    ], fill=color)
    # 房子主体
    draw.rectangle([SIZE * 0.25, SIZE * 0.40, SIZE * 0.75, SIZE * 0.80], fill=color)
    # 门
    draw.rectangle([SIZE * 0.42, SIZE * 0.58, SIZE * 0.58, SIZE * 0.80], fill=(0, 0, 0, 0))


def draw_news(draw, color):
    """最新动态 - 喇叭/广播图标"""
    # 喇叭主体
    draw.polygon([
        (SIZE * 0.20, SIZE * 0.40),
        (SIZE * 0.50, SIZE * 0.25),
        (SIZE * 0.50, SIZE * 0.75),
        (SIZE * 0.20, SIZE * 0.60)
    ], fill=color)
    # 喇叭口
    draw.rectangle([SIZE * 0.50, SIZE * 0.35, SIZE * 0.75, SIZE * 0.65], fill=color)
    # 声波
    for i, r in enumerate([3, 5, 7]):
        x = SIZE * 0.78 + i * 3
        draw.arc([x - r, SIZE * 0.5 - r, x + r, SIZE * 0.5 + r], 270, 90, fill=color, width=2)


def draw_about(draw, color):
    """关于 - 信息/个人图标"""
    # 头部圆
    draw.ellipse([SIZE * 0.32, SIZE * 0.18, SIZE * 0.68, SIZE * 0.48], fill=color)
    # 身体半圆
    draw.pieslice([SIZE * 0.18, SIZE * 0.42, SIZE * 0.82, SIZE * 0.95], 180, 360, fill=color)


def make_icon(name, drawer, color):
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    drawer(draw, color)
    out = os.path.join(OUT_DIR, f"{name}.png")
    img.save(out, 'PNG')
    print(f"✅ {out}")


# 生成未选中（灰色）图标
make_icon("home", draw_home, GRAY)
make_icon("news", draw_news, GRAY)
make_icon("about", draw_about, GRAY)

# 生成选中（绿色）图标
make_icon("home-active", draw_home, GREEN)
make_icon("news-active", draw_news, GREEN)
make_icon("about-active", draw_about, GREEN)

print("\n🎉 6 个 tabbar 图标已生成")
