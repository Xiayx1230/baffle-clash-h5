# -*- coding: utf-8 -*-
"""
数值表同步：
  读取 data/数值表.xlsx → 写出 js/balance-data.js
  若 Excel 不存在，或加参数 --reset，则按默认重建 Excel。

用法：
  python tools/sync_balance.py
  python tools/sync_balance.py --reset   # 重建表格结构（会覆盖 Excel）
  或双击 sync-balance.bat
"""
from __future__ import annotations

import json
import math
import sys
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
XLSX = ROOT / "data" / "数值表.xlsx"
OUT_JS = ROOT / "js" / "balance-data.js"

HEADER_FILL = PatternFill("solid", fgColor="2F5496")
HEADER_FONT = Font(color="FFFFFF", bold=True)
DESC_FILL = PatternFill("solid", fgColor="D6EAF8")
DESC_FONT = Font(color="1F4E79", size=9)
NOTE_FILL = PatternFill("solid", fgColor="FFF2CC")


def autosize(ws, min_w=10, max_w=28):
    for i in range(1, ws.max_column + 1):
        letter = get_column_letter(i)
        longest = 0
        for cell in ws[letter]:
            if cell.value is None:
                continue
            longest = max(longest, min(max_w, len(str(cell.value))))
        ws.column_dimensions[letter].width = max(min_w, longest + 2)


def write_kv_sheet(ws, headers, descs, rows):
    """第1行列名，第2行列说明，第3行起数据"""
    for i, title in enumerate(headers, 1):
        cell = ws.cell(1, i, title)
        cell.fill = HEADER_FILL
        cell.font = HEADER_FONT
        cell.alignment = Alignment(horizontal="center", wrap_text=True)
    for i, tip in enumerate(descs, 1):
        cell = ws.cell(2, i, tip)
        cell.fill = DESC_FILL
        cell.font = DESC_FONT
        cell.alignment = Alignment(wrap_text=True, vertical="top")
    ws.row_dimensions[2].height = 48
    for r, row in enumerate(rows, 3):
        for c, key in enumerate(headers, 1):
            ws.cell(r, c, row.get(key, ""))
    ws.freeze_panes = "A3"
    autosize(ws)


# ---------- 默认数据 ----------

GLOBAL_HEADERS = ["键", "值", "说明"]
GLOBAL_DESCS = ["程序识别用，勿改", "可改数字", "含义"]
GLOBAL_ROWS = [
    {"键": "GRID_W", "值": 10, "说明": "网格宽（格）"},
    {"键": "GRID_H", "值": 10, "说明": "网格高（格）"},
    {"键": "TOTAL_WAVES", "值": 30, "说明": "总波数"},
    {"键": "SELF_HP_MAX", "值": 40, "说明": "己方底线血量"},
    {"键": "BALL_FLIGHT_TIME", "值": 5, "说明": "弹射基础时长（秒）"},
    {"键": "BALL_SPEED", "值": 340, "说明": "弹珠速度"},
    {"键": "HIT_COOLDOWN", "值": 0.28, "说明": "同一挡板命中冷却（秒）"},
    {
        "键": "INITIAL_BAFFLES",
        "值": "warrior@3,3,0|mage@6,6,0",
        "说明": "开局挡板：id@列,行,旋转|…  旋转0~3；例 blademaster@4,4,0|hastepad@5,7,0",
    },
]

UNIT_HEADERS = [
    "id", "name", "color", "role",
    "atk", "def", "hp", "moveSpeed", "atkInterval", "atkRange", "atkMul",
    "aoe", "aoeMul", "hitboxKind", "hitboxR", "hitboxW", "hitboxH", "说明",
]
UNIT_DESCS = [
    "唯一ID勿改", "显示名", "颜色#hex", "melee/ranged/aoe/tank",
    "攻击", "防御", "生命", "移速px/s", "攻间隔秒·越大越慢", "射程", "伤害倍率",
    "群体半径·0=单体", "群体伤害倍率", "circle或rect", "圆半径", "矩形宽", "矩形高", "备注",
]

UNIT_ROWS = [
    {"id": "warrior", "name": "战士", "color": "#c4a35a", "role": "melee",
     "atk": 4, "def": 3, "hp": 28, "moveSpeed": 38, "atkInterval": 0.55, "atkRange": 6, "atkMul": 1.0,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 9, "hitboxW": "", "hitboxH": "", "说明": "近战均衡"},
    {"id": "archer", "name": "弓箭", "color": "#5a8fc4", "role": "ranged",
     "atk": 5, "def": 1, "hp": 14, "moveSpeed": 42, "atkInterval": 0.38, "atkRange": 72, "atkMul": 1.1,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 7, "hitboxW": "", "hitboxH": "", "说明": "远程单体"},
    {"id": "spear", "name": "枪兵", "color": "#7ab87a", "role": "melee",
     "atk": 4, "def": 2, "hp": 20, "moveSpeed": 36, "atkInterval": 0.62, "atkRange": 22, "atkMul": 1.45,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "rect", "hitboxR": "", "hitboxW": 8, "hitboxH": 16, "说明": "中距高倍率"},
    {"id": "mage", "name": "法师", "color": "#9b5ac4", "role": "aoe",
     "atk": 5, "def": 1, "hp": 12, "moveSpeed": 30, "atkInterval": 1.45, "atkRange": 64, "atkMul": 1.2,
     "aoe": 36, "aoeMul": 0.7, "hitboxKind": "circle", "hitboxR": 8, "hitboxW": "", "hitboxH": "", "说明": "远程群体"},
    {"id": "knight", "name": "骑士", "color": "#d4a574", "role": "melee",
     "atk": 5, "def": 5, "hp": 34, "moveSpeed": 48, "atkInterval": 0.5, "atkRange": 8, "atkMul": 1.15,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 11, "hitboxW": "", "hitboxH": "", "说明": "近战快突"},
    {"id": "golem", "name": "石像", "color": "#8a8f9a", "role": "tank",
     "atk": 3, "def": 7, "hp": 55, "moveSpeed": 18, "atkInterval": 0.95, "atkRange": 4, "atkMul": 0.95,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "rect", "hitboxR": "", "hitboxW": 18, "hitboxH": 18, "说明": "肉盾"},
    {"id": "blademaster", "name": "剑圣", "color": "#e8d080", "role": "melee",
     "atk": 10, "def": 0, "hp": 100, "moveSpeed": 44, "atkInterval": 0.48, "atkRange": 10, "atkMul": 1.0,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 10, "hitboxW": "", "hitboxH": "", "说明": "次数流派核心英雄"},
]

ENEMY_ROWS = [
    {"id": "grunt", "name": "爪兵", "color": "#6a9a4a", "role": "melee",
     "atk": 2, "def": 1, "hp": 10, "moveSpeed": 34, "atkInterval": 0.6, "atkRange": 5, "atkMul": 1.0,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 8, "hitboxW": "", "hitboxH": "", "说明": "杂兵"},
    {"id": "brute", "name": "蛮锤", "color": "#4a7a3a", "role": "tank",
     "atk": 4, "def": 4, "hp": 28, "moveSpeed": 22, "atkInterval": 0.8, "atkRange": 6, "atkMul": 1.1,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "rect", "hitboxR": "", "hitboxW": 14, "hitboxH": 14, "说明": "坦克"},
    {"id": "elite", "name": "精英", "color": "#2f5a28", "role": "ranged",
     "atk": 5, "def": 3, "hp": 36, "moveSpeed": 28, "atkInterval": 0.7, "atkRange": 40, "atkMul": 1.25,
     "aoe": 0, "aoeMul": 1, "hitboxKind": "circle", "hitboxR": 11, "hitboxW": "", "hitboxH": "", "说明": "远程精英"},
]

# 挡板：虚化/递减/成长都按行配置
BAFFLE_HEADERS = [
    "id", "name", "category", "desc", "color", "hitMode", "perHit",
    "shape", "footprint", "toyEffect", "toyValue",
    "diminishFullHits", "diminishFalloff", "ghostAfterHits", "ghostDuration",
    "atkGrow", "defGrow", "hpGrow", "moveSpeedGrow",
    "atkRangeMeleeGrow", "atkRangeRangedGrow", "aoeGrow",
    "scaleAtkMul", "scaleAtkInterval",
    "uniqueOnce", "padDuration",
    "rogueWeight",
    "faction", "buildTag", "bossHazard", "summoned", "ghostCycle", "immovable",
    "说明",
]

BAFFLE_DESCS = [
    "唯一ID；行首加 # 可暂时禁用本行（如 #warrior）",
    "显示名",
    "unit/mod/trap/hero/skill/pad/enhance",
    "三选一说明文案",
    "颜色#hex",
    "swarm数量 / scale成长 / toy玩具 / hero英雄 / skill技能 / pass穿行地块 / enhance强化(不占格)",
    "碰撞加成：数值|百分比 如 0.4|0.1；数值可小数，累计满1才进面板；|后为每次加的百分比",
    "hbar/vbar/block/wedge下三角/wedgeUp上三角/wedges4菱/round圆",
    "脚印：0,0|1,0 ；下三角 1,0|0,1|1,1 ；上三角 0,0|1,0|0,1；强化可空",
    "效果：speedBoost/flightBoost/scatter/echo/whirlwind/leap/haste/bladeAtk/bladeHp/bladeLifeSteal/bladeDodge/bladeCrit",
    "效果数值（加速倍率/+秒；强化=每次触发加值，百分比用0.05）",
    "有效满额次数；0=不递减；强化=每命中几次触发一次",
    "递减倍率；0=不递减",
    "虚化次数；0=不虚化；强化也可用作触发间隔（同 diminishFullHits）",
    "虚化秒数；0=不虚化",
    "【成长】每层攻比例",
    "【成长】每层防比例",
    "【成长】每层血比例",
    "【成长】每层移速加值",
    "【成长】近战每层射程",
    "【成长】远程/群体每层射程",
    "【成长】群体半径加值",
    "【成长】每层倍率增量；0=不加",
    "【成长】每层攻间隔缩短；0=不加攻速",
    "1=全局限得一次（已有则三选一不再出现）",
    "穿行地块增益持续秒数（如急速2）",
    "三选一权重",
    "human可空；undead / beast",
    "core / burst / sustain / ball",
    "1=Boss灾害挡板，不进三选一",
    "1=召唤物挡板，不进三选一",
    "1=虚化结束后按周期恢复",
    "1=不可拖动",
    "备注",
]


def baffle_row(
    id, name, category, desc, color, hitMode, perHit, shape, footprint,
    toyEffect="", toyValue="",
    diminishFullHits=0, diminishFalloff=0, ghostAfterHits=0, ghostDuration=0,
    atkGrow=0, defGrow=0, hpGrow=0, moveSpeedGrow=0,
    atkRangeMeleeGrow=0, atkRangeRangedGrow=0, aoeGrow=0,
    scaleAtkMul=0, scaleAtkInterval=0,
    uniqueOnce=0, padDuration=0,
    rogueWeight=8, note="",
):
    return {
        "id": id, "name": name, "category": category, "desc": desc, "color": color,
        "hitMode": hitMode, "perHit": perHit, "shape": shape, "footprint": footprint,
        "toyEffect": toyEffect, "toyValue": toyValue,
        "diminishFullHits": diminishFullHits, "diminishFalloff": diminishFalloff,
        "ghostAfterHits": ghostAfterHits, "ghostDuration": ghostDuration,
        "atkGrow": atkGrow, "defGrow": defGrow, "hpGrow": hpGrow, "moveSpeedGrow": moveSpeedGrow,
        "atkRangeMeleeGrow": atkRangeMeleeGrow, "atkRangeRangedGrow": atkRangeRangedGrow, "aoeGrow": aoeGrow,
        "scaleAtkMul": scaleAtkMul, "scaleAtkInterval": scaleAtkInterval,
        "uniqueOnce": uniqueOnce, "padDuration": padDuration,
        "rogueWeight": rogueWeight, "说明": note,
    }


# 成长默认：仅 scale 兵种填成长系数；swarm/toy 为 0
BAFFLE_ROWS = [
    baffle_row("warrior", "战士", "unit", "【数量】占2格填满横条·近战均衡", "#c4a35a",
               "swarm", "1|0", "hbar", "0,0|1,0", rogueWeight=8, note="数量兵"),
    baffle_row("archer", "弓箭", "unit", "【数量】占3格下三角斜楔·远程单体", "#5a8fc4",
               "swarm", "1|0", "wedge", "1,0|0,1|1,1", rogueWeight=8, note="下三角三格"),
    baffle_row("spear", "枪兵", "unit", "【数量】占3格填满竖条·中距高倍率", "#7ab87a",
               "swarm", "1|0", "vbar", "0,0|0,1|0,2", rogueWeight=7),
    baffle_row("mage", "法师", "unit", "【成长】占2×2四楔拼菱·远程群体", "#9b5ac4",
               "scale", "1|0", "wedges4", "0,0|1,0|0,1|1,1",
               atkGrow=0.35, defGrow=0.25, hpGrow=0.4, moveSpeedGrow=2,
               atkRangeMeleeGrow=1, atkRangeRangedGrow=3, aoeGrow=4,
               scaleAtkMul=0, scaleAtkInterval=0, rogueWeight=6, note="成长兵·升级不加攻速倍率"),
    baffle_row("knight", "骑士", "unit", "【成长】占2格圆盾·近战快突", "#d4a574",
               "scale", "1|0", "round", "0,0|1,0",
               atkGrow=0.35, defGrow=0.25, hpGrow=0.4, moveSpeedGrow=2,
               atkRangeMeleeGrow=1, atkRangeRangedGrow=3, aoeGrow=0,
               scaleAtkMul=0, scaleAtkInterval=0, rogueWeight=6, note="成长兵"),
    baffle_row("golem", "石像", "unit", "【成长】占2×2填满厚方·肉盾", "#8a8f9a",
               "scale", "1|0", "block", "0,0|1,0|0,1|1,1",
               atkGrow=0.35, defGrow=0.25, hpGrow=0.4, moveSpeedGrow=2,
               atkRangeMeleeGrow=1, atkRangeRangedGrow=3, aoeGrow=0,
               scaleAtkMul=0, scaleAtkInterval=0, rogueWeight=5, note="成长兵"),
    baffle_row("spring", "弹射簧", "trap", "【玩具】撞到加速弹珠", "#e8a04a",
               "toy", "", "round", "0,0", toyEffect="speedBoost", toyValue=1.35,
               rogueWeight=14, note="toyValue=速度倍率"),
    baffle_row("chrono", "延时钟", "mod", "【玩具】延长飞行·碰一次虚化", "#6ec6ff",
               "toy", "", "block", "0,0|1,0", toyEffect="flightBoost", toyValue=0.8,
               ghostAfterHits=1, ghostDuration=120, rogueWeight=13, note="碰1次虚化120秒"),
    baffle_row("prism", "折光棱", "trap", "【玩具】下三角乱折弹道", "#b8f0ff",
               "toy", "", "wedge", "1,0|0,1|1,1", toyEffect="scatter", toyValue=0.55,
               rogueWeight=14, note="toyValue=散射幅度"),
    baffle_row("echo", "回响铃", "mod", "【玩具】下次兵种命中双倍", "#f0d060",
               "toy", "", "round", "0,0", toyEffect="echo", toyValue=1,
               rogueWeight=12, note="toyValue=充能次数"),
    # —— 次数流派：英雄 / 技能 / 穿行地块（uniqueOnce=1 全局限一）——
    baffle_row("blademaster", "剑圣", "hero", "【英雄】四格菱形·首撞召唤·连撞成长·加快回弹", "#e8d080",
               "scale", "1|0", "wedges4", "0,0|1,0|0,1|1,1",
               atkGrow=0.25, defGrow=0.1, hpGrow=0.2, moveSpeedGrow=2,
               atkRangeMeleeGrow=1, atkRangeRangedGrow=1, aoeGrow=0,
               uniqueOnce=1, rogueWeight=10, note="次数流派核心·限一次"),
    baffle_row("whirlwind", "旋风斩", "skill", "【技能】下三角·触发3次后虚化5秒·使剑圣下次110%圆范围攻击", "#c45a5a",
               "skill", "1|0", "wedge", "1,0|0,1|1,1", toyEffect="whirlwind", toyValue=1.1,
               ghostAfterHits=3, ghostDuration=5,
               uniqueOnce=1, rogueWeight=9, note="需场上有剑圣挡板才有用"),
    baffle_row("leapstrike", "跳斩", "skill", "【技能】上三角·触发2次后虚化30秒·剑圣跳斩（1次120%/2次150%）", "#5ac4a0",
               "skill", "1|0", "wedgeUp", "0,0|1,0|0,1", toyEffect="leap", toyValue=1.2,
               ghostAfterHits=2, ghostDuration=30,
               uniqueOnce=1, rogueWeight=9, note="第二触发跳斩伤害150%"),
    baffle_row("hastepad", "急速", "pad", "【地块】一格·弹珠经过加速50%持续2秒·可刷新", "#f0a060",
               "pass", "", "block", "0,0", toyEffect="haste", toyValue=1.5,
               uniqueOnce=1, padDuration=2, rogueWeight=11, note="不反弹·穿行触发"),
    # —— 剑圣挡板强化（与挡板同池，选后立即生效，不占格）——
    baffle_row("blade_atk", "剑圣加攻", "enhance", "【强化】剑圣挡板每被命中2次，剑圣+1攻击（本波）", "#e8b060",
               "enhance", "", "block", "", toyEffect="bladeAtk", toyValue=1,
               diminishFullHits=2, uniqueOnce=1, rogueWeight=8, note="默认波次清零；要永久在desc写「本局永久生效」"),
    baffle_row("blade_hp", "剑圣加血", "enhance", "【强化】剑圣挡板每被命中1次，剑圣+1生命（本波）", "#e88080",
               "enhance", "", "block", "", toyEffect="bladeHp", toyValue=1,
               diminishFullHits=1, uniqueOnce=1, rogueWeight=8, note="默认波次清零"),
    baffle_row("blade_lifesteal", "剑圣嗜血", "enhance", "【强化】剑圣挡板每被命中3次，剑圣+5%吸血（本波）", "#c45a5a",
               "enhance", "", "block", "", toyEffect="bladeLifeSteal", toyValue=0.05,
               diminishFullHits=3, uniqueOnce=1, rogueWeight=7, note="默认波次清零"),
    baffle_row("blade_dodge", "剑圣闪避", "enhance", "【强化】剑圣挡板每被命中3次，剑圣+5%闪避（本波）", "#8ac4e8",
               "enhance", "", "block", "", toyEffect="bladeDodge", toyValue=0.05,
               diminishFullHits=3, uniqueOnce=1, rogueWeight=7, note="默认波次清零"),
    baffle_row("blade_crit", "剑圣暴击", "enhance", "【强化】剑圣挡板每被命中3次，剑圣+5%暴击（本波）", "#f0d060",
               "enhance", "", "block", "", toyEffect="bladeCrit", toyValue=0.05,
               diminishFullHits=3, uniqueOnce=1, rogueWeight=7, note="默认波次清零"),
]


def create_workbook(path=None):
    path = Path(path) if path else XLSX
    path.parent.mkdir(parents=True, exist_ok=True)
    wb = Workbook()

    ws = wb.active
    ws.title = "说明"
    ws["A1"] = "弹珠编队对冲 · 数值表"
    ws["A1"].font = Font(bold=True, size=14)
    tips = [
        "1. 每张表：第1行=列名，第2行=列说明（浅蓝，勿删），第3行起才是数据。",
        "2. 虚化/有效次数/成长系数都在「挡板」表按行配置，每个挡板可不同。",
        "3. 改完后运行 sync-balance.bat，再刷新浏览器。",
        "4. 勿改 id / 键 列。footprint 用 | 分隔，如 1,0|0,1|1,1。",
        "4b. 开局挡板在「全局」INITIAL_BAFFLES：id@x,y,rot 用 | 连接多块。",
        "5. hitMode：swarm/scale/toy/hero/skill/pass/enhance；强化不占格，diminishFullHits=每命中几次触发。",
        "6. 暂时禁用某挡板：把该行 id 改成 #warrior 这种（行首加 #），同步后不会进游戏。",
        "7. uniqueOnce=1 的英雄/技能全局限得一次，已有则三选一不再出现。",
        "8. 重建整表：python tools/sync_balance.py --reset",
    ]
    for i, t in enumerate(tips, 3):
        ws.cell(i, 1, t).fill = NOTE_FILL
    ws.column_dimensions["A"].width = 92

    ws = wb.create_sheet("全局")
    write_kv_sheet(ws, GLOBAL_HEADERS, GLOBAL_DESCS, GLOBAL_ROWS)

    ws = wb.create_sheet("兵种")
    write_kv_sheet(ws, UNIT_HEADERS, UNIT_DESCS, UNIT_ROWS)

    ws = wb.create_sheet("敌人")
    write_kv_sheet(ws, UNIT_HEADERS, UNIT_DESCS, ENEMY_ROWS)

    ws = wb.create_sheet("挡板")
    write_kv_sheet(ws, BAFFLE_HEADERS, BAFFLE_DESCS, BAFFLE_ROWS)
    ws.column_dimensions["D"].width = 34
    ws.column_dimensions["I"].width = 18

    try:
        wb.save(path)
        print("created/reset", path)
    except PermissionError:
        alt = path.with_name(path.stem + "-新结构.xlsx")
        wb.save(alt)
        print("原文件被占用(请先关闭Excel)，已另存为:", alt)
        return alt
    return path


def sheet_data_rows(ws):
    """跳过第2行列说明，从第3行读；兼容旧表（无说明行则从第2行读）"""
    headers = [c.value for c in ws[1]]
    # 判断第2行是否为说明行：第一列不像 id/键
    second = ws.cell(2, 1).value
    start = 3
    if second in (None, ""):
        start = 3
    elif str(second).strip() in {"id", "键"}:
        start = 2  # 异常
    elif str(headers[0]).strip() in {"id", "键"} and str(second).strip() not in {
        r["id"] for r in BAFFLE_ROWS
    } | {r["id"] for r in UNIT_ROWS} | {r["键"] for r in GLOBAL_ROWS}:
        # 第二行是说明文字
        start = 3
    else:
        # 旧格式：第2行就是数据
        start = 2

    rows = []
    for row in ws.iter_rows(min_row=start, values_only=True):
        if row[0] is None or row[0] == "":
            continue
        rid = str(row[0]).strip()
        # # 注释：禁用本行
        if rid.startswith("#"):
            continue
        # 跳过误当成数据的说明行
        if rid.startswith("唯一") or rid.startswith("程序"):
            continue
        rows.append({headers[i]: row[i] for i in range(len(headers)) if headers[i]})
    return rows


def num(v, default=None):
    if v is None or v == "":
        return default
    if isinstance(v, (int, float)):
        return v
    try:
        s = str(v).strip()
        return float(s) if "." in s else int(s)
    except Exception:
        return default


def parse_footprint(s):
    if not s:
        return [[0, 0]]
    out = []
    for part in str(s).replace("；", "|").split("|"):
        part = part.strip()
        if not part:
            continue
        a, b = part.split(",")
        out.append([int(a.strip()), int(b.strip())])
    return out or [[0, 0]]


def parse_per_hit(v):
    """perHit：数字 或 '固定值|百分比'（百分比用小数，0.1=10%）"""
    if v is None or v == "":
        return None, 0.0
    s = str(v).strip()
    if "|" in s:
        a, b = s.split("|", 1)
        return num(a.strip(), 0) or 0, num(b.strip(), 0) or 0
    return num(s, 1), 0.0


def build_unit(row):
    kind = str(row.get("hitboxKind") or "circle").strip()
    u = {
        "id": str(row["id"]).strip(),
        "name": str(row.get("name") or row["id"]),
        "color": str(row.get("color") or "#888888"),
        "role": str(row.get("role") or "melee"),
        "atk": num(row.get("atk"), 1),
        "def": num(row.get("def"), 0),
        "hp": num(row.get("hp"), 10),
        "moveSpeed": num(row.get("moveSpeed"), 30),
        "atkInterval": num(row.get("atkInterval"), 0.6),
        "atkRange": num(row.get("atkRange"), 6),
        "atkMul": num(row.get("atkMul"), 1),
        "aoe": num(row.get("aoe"), 0),
        "aoeMul": num(row.get("aoeMul"), 1),
    }
    if kind == "rect":
        u["hitbox"] = {"kind": "rect", "w": num(row.get("hitboxW"), 10), "h": num(row.get("hitboxH"), 10)}
    else:
        u["hitbox"] = {"kind": "circle", "r": num(row.get("hitboxR"), 8)}
    return u


def build_baffle(row):
    b = {
        "id": str(row["id"]).strip(),
        "name": str(row.get("name") or row["id"]),
        "category": str(row.get("category") or "unit"),
        "desc": str(row.get("desc") or ""),
        "color": str(row.get("color") or "#888"),
        "hitMode": str(row.get("hitMode") or "swarm"),
        "shape": str(row.get("shape") or "block"),
        "footprint": parse_footprint(row.get("footprint")),
        "diminishFullHits": num(row.get("diminishFullHits"), 0),
        "diminishFalloff": num(row.get("diminishFalloff"), 0),
        "ghostAfterHits": num(row.get("ghostAfterHits"), 0),
        "ghostDuration": num(row.get("ghostDuration"), 0),
        # 成长（按挡板）
        "atkGrow": num(row.get("atkGrow"), 0),
        "defGrow": num(row.get("defGrow"), 0),
        "hpGrow": num(row.get("hpGrow"), 0),
        "moveSpeedGrow": num(row.get("moveSpeedGrow"), 0),
        "atkRangeMeleeGrow": num(row.get("atkRangeMeleeGrow"), 0),
        "atkRangeRangedGrow": num(row.get("atkRangeRangedGrow"), 0),
        "aoeGrow": num(row.get("aoeGrow"), 0),
        "scaleAtkMul": num(row.get("scaleAtkMul"), 0),
        "scaleAtkInterval": num(row.get("scaleAtkInterval"), 0),
        "uniqueOnce": 1 if num(row.get("uniqueOnce"), 0) else 0,
        "padDuration": num(row.get("padDuration"), 0),
    }
    faction = str(row.get("faction") or "").strip()
    if faction:
        b["faction"] = faction
    tag = str(row.get("buildTag") or "").strip()
    if tag:
        b["buildTag"] = tag
    if num(row.get("bossHazard"), 0):
        b["bossHazard"] = 1
    if num(row.get("summoned"), 0):
        b["summoned"] = 1
    if row.get("ghostCycle") not in (None, ""):
        b["ghostCycle"] = 1 if num(row.get("ghostCycle"), 0) else 0
    if num(row.get("immovable"), 0):
        b["immovable"] = 1
    flat, pct = parse_per_hit(row.get("perHit"))
    if flat is not None:
        b["perHit"] = flat
        b["perHitPct"] = pct
    te = row.get("toyEffect")
    if te not in (None, ""):
        b["toyEffect"] = str(te).strip()
        b["toyValue"] = num(row.get("toyValue"), 1)
    return b, num(row.get("rogueWeight"), 5)

WAVE_HEADERS = [
    "wave", "enemyHp", "boss", "scale", "bossScale",
    "grunt", "brute", "elite", "skeleton", "fishman",
    "medusa", "slimeking", "firedragon", "说明",
]
WAVE_DESCS = [
    "波次，从1起",
    "本波敌方底线血",
    "空=普通波；medusa / slime / dragon",
    "普通敌人属性倍率",
    "Boss属性倍率；普通波留空",
    "爪兵数量",
    "蛮锤数量",
    "精英数量",
    "骷髅兵数量",
    "小鱼人数量",
    "美杜莎数量",
    "史莱姆之王数量",
    "火龙数量",
    "备注",
]
WAVE_ENEMY_IDS = ["grunt", "brute", "elite", "skeleton", "fishman", "medusa", "slimeking", "firedragon"]
BOSS_ENEMY = {"medusa": "medusa", "slime": "slimeking", "dragon": "firedragon"}
BOSS_WAVES = {10: "medusa", 20: "slime", 30: "dragon"}


def js_round(value):
    return int(math.floor(float(value) + 0.5))


def build_wave_row(wave, total_waves=30):
    """与当前 config.js 的 buildWave 保持同一套投放。"""
    t = (wave - 1) / max(1, total_waves - 1)
    enemy_hp = js_round(12 + t * 55)
    grunt_count = min(10, 3 + wave // 3)
    brute_count = 0 if wave < 4 else min(6, (wave - 2) // 3)
    elite_count = 0 if wave < 10 else min(3, (wave - 8) // 5)
    skeleton_count = 0 if wave < 5 else min(5, (wave - 3) // 3)
    fishman_count = 0 if wave < 8 else min(4, (wave - 6) // 4)
    scale = 1 + (wave - 1) * 0.08
    boss = BOSS_WAVES.get(wave, "")
    counts = {eid: 0 for eid in WAVE_ENEMY_IDS}
    boss_scale = ""
    if boss:
        enemy_hp = js_round(enemy_hp * 1.35 + 20)
        boss_scale = round(scale * 1.15, 4)
        counts[BOSS_ENEMY[boss]] = 1
        counts["grunt"] = max(2, grunt_count // 2)
        if skeleton_count > 0:
            counts["skeleton"] = max(1, int(skeleton_count * 0.6))
        if fishman_count > 0:
            counts["fishman"] = max(1, int(fishman_count * 0.6))
        if brute_count > 0:
            counts["brute"] = max(1, brute_count // 2)
        note = "Boss波"
    else:
        grunt_n = max(2, grunt_count - skeleton_count // 2 - fishman_count // 2)
        counts["grunt"] = grunt_n
        counts["skeleton"] = skeleton_count
        counts["fishman"] = fishman_count
        counts["brute"] = brute_count
        counts["elite"] = elite_count
        note = ""
    row = {
        "wave": wave,
        "enemyHp": enemy_hp,
        "boss": boss,
        "scale": scale,
        "bossScale": boss_scale,
        "说明": note,
    }
    row.update(counts)
    return row


def current_wave_rows(total_waves=30):
    return [build_wave_row(wave, total_waves) for wave in range(1, total_waves + 1)]


def read_waves(wb):
    if "关卡" not in wb.sheetnames:
        return []
    ws = wb["关卡"]
    headers = [c.value for c in ws[1]]
    waves = []
    for row in ws.iter_rows(min_row=3, values_only=True):
        if row[0] in (None, ""):
            continue
        item = {headers[i]: row[i] for i in range(len(headers)) if headers[i]}
        wave = num(item.get("wave"), None)
        if wave is None:
            continue
        boss = str(item.get("boss") or "").strip()
        scale = num(item.get("scale"), 1) or 1
        boss_scale = num(item.get("bossScale"), None)
        enemies = []
        order = []
        if boss and BOSS_ENEMY.get(boss):
            order.append(BOSS_ENEMY[boss])
        order.extend(["grunt", "skeleton", "fishman", "brute", "elite"])
        for eid in order:
            count = num(item.get(eid), 0) or 0
            if count <= 0:
                continue
            use_scale = boss_scale if boss and eid == BOSS_ENEMY.get(boss) and boss_scale else scale
            enemies.append({"id": eid, "count": int(count), "scale": use_scale})
        waves.append({
            "wave": int(wave),
            "enemyHp": num(item.get("enemyHp"), 1) or 1,
            "boss": boss or None,
            "enemies": enemies,
        })
    waves.sort(key=lambda w: w["wave"])
    return waves


def load_balance_js():
    if not OUT_JS.exists():
        return None
    text = OUT_JS.read_text(encoding="utf-8")
    raw = text.split("=", 1)[1].strip()
    if raw.endswith(";"):
        raw = raw[:-1]
    return json.loads(raw)


def unit_to_row(unit, note=""):
    hb = unit.get("hitbox") or {}
    kind = hb.get("kind") or "circle"
    return {
        "id": unit.get("id"),
        "name": unit.get("name"),
        "color": unit.get("color"),
        "role": unit.get("role"),
        "atk": unit.get("atk"),
        "def": unit.get("def"),
        "hp": unit.get("hp"),
        "moveSpeed": unit.get("moveSpeed"),
        "atkInterval": unit.get("atkInterval"),
        "atkRange": unit.get("atkRange"),
        "atkMul": unit.get("atkMul"),
        "aoe": unit.get("aoe"),
        "aoeMul": unit.get("aoeMul"),
        "hitboxKind": kind,
        "hitboxR": hb.get("r", "") if kind == "circle" else "",
        "hitboxW": hb.get("w", "") if kind == "rect" else "",
        "hitboxH": hb.get("h", "") if kind == "rect" else "",
        "说明": note,
    }


def baffle_to_row(baffle, weight):
    footprint = baffle.get("footprint") or []
    fp = "|".join(f"{int(c[0])},{int(c[1])}" for c in footprint)
    flat = baffle.get("perHit", "")
    pct = baffle.get("perHitPct", 0) or 0
    per_hit = "" if flat in (None, "") else f"{flat}|{pct}"
    return {
        "id": baffle.get("id"),
        "name": baffle.get("name"),
        "category": baffle.get("category"),
        "desc": baffle.get("desc"),
        "color": baffle.get("color"),
        "hitMode": baffle.get("hitMode"),
        "perHit": per_hit,
        "shape": baffle.get("shape"),
        "footprint": fp,
        "toyEffect": baffle.get("toyEffect", ""),
        "toyValue": baffle.get("toyValue", ""),
        "diminishFullHits": baffle.get("diminishFullHits", 0),
        "diminishFalloff": baffle.get("diminishFalloff", 0),
        "ghostAfterHits": baffle.get("ghostAfterHits", 0),
        "ghostDuration": baffle.get("ghostDuration", 0),
        "atkGrow": baffle.get("atkGrow", 0),
        "defGrow": baffle.get("defGrow", 0),
        "hpGrow": baffle.get("hpGrow", 0),
        "moveSpeedGrow": baffle.get("moveSpeedGrow", 0),
        "atkRangeMeleeGrow": baffle.get("atkRangeMeleeGrow", 0),
        "atkRangeRangedGrow": baffle.get("atkRangeRangedGrow", 0),
        "aoeGrow": baffle.get("aoeGrow", 0),
        "scaleAtkMul": baffle.get("scaleAtkMul", 0),
        "scaleAtkInterval": baffle.get("scaleAtkInterval", 0),
        "uniqueOnce": baffle.get("uniqueOnce", 0),
        "padDuration": baffle.get("padDuration", 0),
        "rogueWeight": "" if weight is None else weight,
        "faction": baffle.get("faction", ""),
        "buildTag": baffle.get("buildTag", ""),
        "bossHazard": baffle.get("bossHazard", ""),
        "summoned": baffle.get("summoned", ""),
        "ghostCycle": baffle.get("ghostCycle", ""),
        "immovable": baffle.get("immovable", ""),
        "说明": "",
    }


def wave_rows_from_balance(data):
    waves = data.get("waves") or []
    if not waves:
        total = int((data.get("global") or {}).get("TOTAL_WAVES") or 30)
        return current_wave_rows(total)
    rows = []
    for wave in waves:
        counts = {eid: 0 for eid in WAVE_ENEMY_IDS}
        scale = 1
        boss_scale = ""
        boss = wave.get("boss") or ""
        for enemy in wave.get("enemies") or []:
            eid = enemy.get("id")
            if eid in counts:
                counts[eid] = enemy.get("count") or 0
            if boss and eid == BOSS_ENEMY.get(boss):
                boss_scale = enemy.get("scale") or ""
            else:
                scale = enemy.get("scale") or scale
        row = {
            "wave": wave.get("wave"),
            "enemyHp": wave.get("enemyHp"),
            "boss": boss,
            "scale": scale,
            "bossScale": boss_scale,
            "说明": "Boss波" if boss else "",
        }
        row.update(counts)
        rows.append(row)
    return rows


def write_live_workbook(path=None):
    """按当前 balance-data.js 重写数值表，并补上关卡表。"""
    path = Path(path) if path else XLSX
    data = load_balance_js()
    if not data:
        return create_workbook(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    wb = Workbook()

    ws = wb.active
    ws.title = "说明"
    ws["A1"] = "弹珠编队对冲 · 数值表"
    ws["A1"].font = Font(bold=True, size=14)
    tips = [
        "1. 每张表：第1行=列名，第2行=列说明（浅蓝，勿删），第3行起才是数据。",
        "2. 虚化/有效次数/成长系数都在「挡板」表按行配置，每个挡板可不同。",
        "3. 改完后运行 sync-balance.bat，再刷新浏览器。",
        "4. 勿改 id / 键 列。footprint 用 | 分隔，如 1,0|0,1|1,1。",
        "4b. 开局挡板在「全局」：人类 INITIAL_BAFFLES，亡灵 INITIAL_BAFFLES_UNDEAD，兽人 INITIAL_BAFFLES_BEAST。",
        "5. hitMode：swarm/scale/toy/hero/skill/pass/enhance/token；强化不占格。",
        "6. 暂时禁用某挡板：把该行 id 改成 #warrior 这种（行首加 #），同步后不会进游戏。",
        "7. uniqueOnce=1 的挡板全局限得一次，已有则三选一不再出现。",
        "8. 「关卡」表一行一波：改数量、倍率、敌血或 Boss 后同步即可。",
        "9. 按当前游戏内容重写本表：python tools/sync_balance.py --reset",
    ]
    for i, t in enumerate(tips, 3):
        ws.cell(i, 1, t).fill = NOTE_FILL
    ws.column_dimensions["A"].width = 92

    g = data.get("global") or {}
    global_rows = [
        {"键": "GRID_W", "值": g.get("GRID_W", 10), "说明": "网格宽（格）"},
        {"键": "GRID_H", "值": g.get("GRID_H", 10), "说明": "网格高（格）"},
        {"键": "TOTAL_WAVES", "值": g.get("TOTAL_WAVES", 30), "说明": "总波数"},
        {"键": "SELF_HP_MAX", "值": g.get("SELF_HP_MAX", 40), "说明": "己方底线血量"},
        {"键": "BALL_FLIGHT_TIME", "值": g.get("BALL_FLIGHT_TIME", 5), "说明": "弹射基础时长（秒）"},
        {"键": "BALL_SPEED", "值": g.get("BALL_SPEED", 340), "说明": "弹珠速度"},
        {"键": "HIT_COOLDOWN", "值": g.get("HIT_COOLDOWN", 0.28), "说明": "同一挡板命中冷却（秒）"},
        {"键": "INITIAL_BAFFLES", "值": g.get("INITIAL_BAFFLES") or "blademaster@3,3,0|whirlwind@6,6,0", "说明": "人类开局挡板：id@列,行,旋转，多块用|连接"},
        {"键": "INITIAL_BAFFLES_UNDEAD", "值": g.get("INITIAL_BAFFLES_UNDEAD") or "lich@2,2,0|undead_summon@6,5,0", "说明": "亡灵开局挡板"},
        {"键": "INITIAL_BAFFLES_BEAST", "值": g.get("INITIAL_BAFFLES_BEAST") or "chimera@3,4,0|plus_one@0,6,0", "说明": "兽人开局挡板"},
    ]
    ws = wb.create_sheet("全局")
    write_kv_sheet(ws, GLOBAL_HEADERS, GLOBAL_DESCS, global_rows)

    ws = wb.create_sheet("兵种")
    write_kv_sheet(ws, UNIT_HEADERS, UNIT_DESCS, [unit_to_row(u) for u in (data.get("units") or {}).values()])

    ws = wb.create_sheet("敌人")
    write_kv_sheet(ws, UNIT_HEADERS, UNIT_DESCS, [unit_to_row(u) for u in (data.get("enemies") or {}).values()])

    weights = data.get("rogueWeights") or {}
    baffle_rows = [baffle_to_row(b, weights.get(bid)) for bid, b in (data.get("baffles") or {}).items()]
    ws = wb.create_sheet("挡板")
    write_kv_sheet(ws, BAFFLE_HEADERS, BAFFLE_DESCS, baffle_rows)
    ws.column_dimensions["D"].width = 34
    ws.column_dimensions["I"].width = 18

    ws = wb.create_sheet("关卡")
    write_kv_sheet(ws, WAVE_HEADERS, WAVE_DESCS, wave_rows_from_balance(data))

    try:
        wb.save(path)
        print("wrote workbook", path)
    except PermissionError:
        alt = path.with_name(path.stem + "-请用这个.xlsx")
        wb.save(alt)
        print("原文件被占用(请先关闭Excel)，已另存为:", alt)
        return alt
    return path


# 结构检测：含英雄列
def _headers_ok(headers):
    return "atkGrow" in headers and "uniqueOnce" in headers


def xlsx_is_current(path: Path) -> bool:
    try:
        wb = load_workbook(path, data_only=True)
        if "挡板" not in wb.sheetnames:
            return False
        headers = [c.value for c in wb["挡板"][1]]
        return "atkGrow" in headers and "uniqueOnce" in headers
    except Exception:
        return False


def resolve_xlsx():
    """找到可用的数值表；结构过旧则重建并返回实际路径。"""
    global XLSX
    candidates = [
        XLSX,
        XLSX.with_name("数值表-请用这个.xlsx"),
        XLSX.with_name("数值表-新结构.xlsx"),
    ]
    for c in candidates:
        if c.exists() and xlsx_is_current(c):
            XLSX = c
            print("使用表:", c)
            return c

    print("重建数值表结构…")
    path = create_workbook(XLSX) or XLSX
    XLSX = Path(path)
    print("使用表:", XLSX)
    return XLSX


def export_from_xlsx():
    path = resolve_xlsx()
    wb = load_workbook(path, data_only=True)

    global_map = {}
    for row in sheet_data_rows(wb["全局"]):
        key = str(row.get("键") or "").strip()
        if not key:
            continue
        raw = row.get("值")
        # 字符串配置（如开局挡板）原样保留
        if key in {"INITIAL_BAFFLES", "INITIAL_BAFFLES_UNDEAD", "INITIAL_BAFFLES_BEAST"} or isinstance(raw, str) and ("@" in str(raw) or "|" in str(raw)):
            global_map[key] = str(raw).strip() if raw is not None else ""
        else:
            global_map[key] = num(raw, raw)

    if "INITIAL_BAFFLES" not in global_map or not global_map["INITIAL_BAFFLES"]:
        global_map["INITIAL_BAFFLES"] = "warrior@3,3,0|mage@6,6,0"

    units = {u["id"]: u for u in (build_unit(r) for r in sheet_data_rows(wb["兵种"]))}
    enemies = {u["id"]: u for u in (build_unit(r) for r in sheet_data_rows(wb["敌人"]))}

    baffles = {}
    weights = {}
    for row in sheet_data_rows(wb["挡板"]):
        b, w = build_baffle(row)
        baffles[b["id"]] = b
        weights[b["id"]] = w

    waves = read_waves(wb) if "关卡" in wb.sheetnames else []

    data = {
        "global": global_map,
        "units": units,
        "enemies": enemies,
        "baffles": baffles,
        "rogueWeights": weights,
        "waves": waves,
    }

    js = (
        "/** 由 data/数值表.xlsx 自动生成，请勿手改；改表后运行 sync_balance.py */\n"
        f"export const BALANCE = {json.dumps(data, ensure_ascii=False, indent=2)};\n"
    )
    OUT_JS.write_text(js, encoding="utf-8")
    print("wrote", OUT_JS)


if __name__ == "__main__":
    if "--reset" in sys.argv:
        p = write_live_workbook(XLSX)
        if p:
            XLSX = Path(p)
    export_from_xlsx()
    print("OK — 当前表:", XLSX)
    print("刷新浏览器生效")
