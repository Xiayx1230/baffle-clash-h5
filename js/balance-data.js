/** 由 data/数值表.xlsx 自动生成，请勿手改；改表后运行 sync_balance.py */
export const BALANCE = {
  "global": {
    "GRID_W": 10,
    "GRID_H": 10,
    "TOTAL_WAVES": 30,
    "SELF_HP_MAX": 40,
    "BALL_FLIGHT_TIME": 5,
    "BALL_SPEED": 340,
    "HIT_COOLDOWN": 0.28,
    "INITIAL_BAFFLES": "blademaster@3,3,0|whirlwind@6,6,0",
    "INITIAL_BAFFLES_UNDEAD": "lich@2,2,0|undead_summon@6,5,0",
    "INITIAL_BAFFLES_BEAST": "chimera@3,4,0|plus_one@0,6,0"
  },
  "units": {
    "warrior": {
      "id": "warrior",
      "name": "战士",
      "color": "#c4a35a",
      "role": "melee",
      "atk": 4,
      "def": 3,
      "hp": 28,
      "moveSpeed": 38,
      "atkInterval": 0.55,
      "atkRange": 6,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 9
      }
    },
    "archer": {
      "id": "archer",
      "name": "弓箭",
      "color": "#5a8fc4",
      "role": "ranged",
      "atk": 5,
      "def": 1,
      "hp": 14,
      "moveSpeed": 42,
      "atkInterval": 0.38,
      "atkRange": 72,
      "atkMul": 1.1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 7
      }
    },
    "spear": {
      "id": "spear",
      "name": "枪兵",
      "color": "#7ab87a",
      "role": "melee",
      "atk": 4,
      "def": 2,
      "hp": 20,
      "moveSpeed": 36,
      "atkInterval": 0.62,
      "atkRange": 22,
      "atkMul": 1.45,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "rect",
        "w": 8,
        "h": 16
      }
    },
    "mage": {
      "id": "mage",
      "name": "法师",
      "color": "#9b5ac4",
      "role": "ranged",
      "atk": 5,
      "def": 0,
      "hp": 20,
      "moveSpeed": 28,
      "atkInterval": 1.2,
      "atkRange": 72,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 8
      }
    },
    "knight": {
      "id": "knight",
      "name": "骑士",
      "color": "#d4a574",
      "role": "melee",
      "atk": 5,
      "def": 5,
      "hp": 34,
      "moveSpeed": 48,
      "atkInterval": 0.5,
      "atkRange": 8,
      "atkMul": 1.15,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "golem": {
      "id": "golem",
      "name": "石像",
      "color": "#8a8f9a",
      "role": "tank",
      "atk": 3,
      "def": 7,
      "hp": 55,
      "moveSpeed": 18,
      "atkInterval": 0.95,
      "atkRange": 4,
      "atkMul": 0.95,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "rect",
        "w": 18,
        "h": 18
      }
    },
    "blademaster": {
      "id": "blademaster",
      "name": "剑圣",
      "color": "#e8d080",
      "role": "melee",
      "atk": 3,
      "def": 0,
      "hp": 30,
      "moveSpeed": 44,
      "atkInterval": 0.48,
      "atkRange": 10,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 10
      }
    },
    "lich": {
      "id": "lich",
      "name": "巫妖",
      "color": "#9fd7ff",
      "role": "ranged",
      "atk": 5,
      "def": 0,
      "hp": 10,
      "moveSpeed": 28,
      "atkInterval": 1.2,
      "atkRange": 72,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 8
      }
    },
    "chimera": {
      "id": "chimera",
      "name": "奇美拉",
      "color": "#c4b49a",
      "role": "melee",
      "atk": 2,
      "def": 0,
      "hp": 50,
      "moveSpeed": 36,
      "atkInterval": 0.7,
      "atkRange": 6,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "skeleton": {
      "id": "skeleton",
      "name": "骷髅兵",
      "color": "#d8d0c0",
      "role": "melee",
      "atk": 1,
      "def": 0,
      "hp": 10,
      "moveSpeed": 30,
      "atkInterval": 0.65,
      "atkRange": 6,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 9
      }
    },
    "bigskeleton": {
      "id": "bigskeleton",
      "name": "大骷髅",
      "color": "#c4b49a",
      "role": "melee",
      "atk": 1,
      "def": 0,
      "hp": 10,
      "moveSpeed": 30,
      "atkInterval": 0.65,
      "atkRange": 6,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 9
      }
    },
    "bonedragon": {
      "id": "bonedragon",
      "name": "骨龙",
      "color": "#e4d8c4",
      "role": "melee",
      "atk": 3,
      "def": 0,
      "hp": 20,
      "moveSpeed": 32,
      "atkInterval": 0.7,
      "atkRange": 10,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "bonedragon2": {
      "id": "bonedragon2",
      "name": "骨龙",
      "color": "#e4d8c4",
      "role": "melee",
      "atk": 4,
      "def": 0,
      "hp": 30,
      "moveSpeed": 32,
      "atkInterval": 0.7,
      "atkRange": 10,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "bonedragon3": {
      "id": "bonedragon3",
      "name": "骨龙",
      "color": "#e4d8c4",
      "role": "melee",
      "atk": 5,
      "def": 0,
      "hp": 50,
      "moveSpeed": 32,
      "atkInterval": 0.7,
      "atkRange": 10,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "bonedragon4": {
      "id": "bonedragon4",
      "name": "骨龙",
      "color": "#e4d8c4",
      "role": "melee",
      "atk": 6,
      "def": 0,
      "hp": 80,
      "moveSpeed": 32,
      "atkInterval": 0.7,
      "atkRange": 10,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    }
  },
  "enemies": {
    "grunt": {
      "id": "grunt",
      "name": "爪兵",
      "color": "#6a9a4a",
      "role": "melee",
      "atk": 2,
      "def": 1,
      "hp": 10,
      "moveSpeed": 34,
      "atkInterval": 0.6,
      "atkRange": 5,
      "atkMul": 1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 8
      }
    },
    "brute": {
      "id": "brute",
      "name": "蛮锤",
      "color": "#4a7a3a",
      "role": "tank",
      "atk": 4,
      "def": 4,
      "hp": 28,
      "moveSpeed": 22,
      "atkInterval": 0.8,
      "atkRange": 6,
      "atkMul": 1.1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "rect",
        "w": 14,
        "h": 14
      }
    },
    "elite": {
      "id": "elite",
      "name": "精英",
      "color": "#2f5a28",
      "role": "ranged",
      "atk": 5,
      "def": 3,
      "hp": 36,
      "moveSpeed": 28,
      "atkInterval": 0.7,
      "atkRange": 40,
      "atkMul": 1.25,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 11
      }
    },
    "skeleton": {
      "id": "skeleton",
      "name": "骷髅兵",
      "color": "#c8b89a",
      "role": "melee",
      "atk": 3,
      "def": 2,
      "hp": 16,
      "moveSpeed": 30,
      "atkInterval": 0.65,
      "atkRange": 6,
      "atkMul": 1.05,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 9
      }
    },
    "fishman": {
      "id": "fishman",
      "name": "小鱼人",
      "color": "#4a9ad8",
      "role": "melee",
      "atk": 4,
      "def": 2,
      "hp": 20,
      "moveSpeed": 32,
      "atkInterval": 0.62,
      "atkRange": 8,
      "atkMul": 1.1,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "circle",
        "r": 9
      }
    },
    "medusa": {
      "id": "medusa",
      "name": "美杜莎",
      "color": "#c070c8",
      "role": "ranged",
      "atk": 7,
      "def": 5,
      "hp": 90,
      "moveSpeed": 24,
      "atkInterval": 0.75,
      "atkRange": 48,
      "atkMul": 1.2,
      "aoe": 0,
      "aoeMul": 1,
      "hitbox": {
        "kind": "rect",
        "w": 18,
        "h": 16
      }
    },
    "slimeking": {
      "id": "slimeking",
      "name": "史莱姆之王",
      "color": "#4aa0e8",
      "role": "tank",
      "atk": 6,
      "def": 8,
      "hp": 120,
      "moveSpeed": 18,
      "atkInterval": 0.85,
      "atkRange": 8,
      "atkMul": 1.15,
      "aoe": 22,
      "aoeMul": 0.7,
      "hitbox": {
        "kind": "circle",
        "r": 14
      }
    },
    "firedragon": {
      "id": "firedragon",
      "name": "火龙",
      "color": "#e05030",
      "role": "melee",
      "atk": 9,
      "def": 6,
      "hp": 150,
      "moveSpeed": 26,
      "atkInterval": 0.7,
      "atkRange": 10,
      "atkMul": 1.3,
      "aoe": 28,
      "aoeMul": 0.75,
      "hitbox": {
        "kind": "rect",
        "w": 20,
        "h": 18
      }
    }
  },
  "baffles": {
    "blademaster": {
      "id": "blademaster",
      "name": "剑圣",
      "category": "hero",
      "desc": "【英雄】四格菱形·首撞召唤·连撞成长·加快回弹",
      "color": "#e8d080",
      "hitMode": "scale",
      "shape": "wedges4",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "core",
      "perHit": 1,
      "perHitPct": 0
    },
    "whirlwind": {
      "id": "whirlwind",
      "name": "旋风斩",
      "category": "skill",
      "desc": "【技能】下三角·触发3次后虚化5秒·使剑圣下次110%圆范围攻击",
      "color": "#c45a5a",
      "hitMode": "skill",
      "shape": "wedge",
      "footprint": [
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 3,
      "ghostDuration": 5,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "burst",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "whirlwind",
      "toyValue": 1.1
    },
    "leapstrike": {
      "id": "leapstrike",
      "name": "跳斩",
      "category": "skill",
      "desc": "【技能】上三角·触发2次后虚化30秒·剑圣跳斩（1次120%/2次150%）",
      "color": "#5ac4a0",
      "hitMode": "skill",
      "shape": "wedgeUp",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          0,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 2,
      "ghostDuration": 30,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "burst",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "leap",
      "toyValue": 1.2
    },
    "hastepad": {
      "id": "hastepad",
      "name": "急速",
      "category": "pad",
      "desc": "【地块】一格·弹珠经过加速50%持续2秒·可刷新",
      "color": "#f0a060",
      "hitMode": "pass",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 2,
      "buildTag": "ball",
      "toyEffect": "haste",
      "toyValue": 1.5
    },
    "slime_goo": {
      "id": "slime_goo",
      "name": "粘液",
      "category": "hazard",
      "desc": "【灾害】2×1·反弹并减速30%持续1秒·不可移动",
      "color": "#5ecf8a",
      "hitMode": "toy",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 1,
      "bossHazard": 1,
      "immovable": 1,
      "toyEffect": "slimeSlow",
      "toyValue": 0.7
    },
    "blade_atk": {
      "id": "blade_atk",
      "name": "剑圣加攻",
      "category": "enhance",
      "desc": "【强化】剑圣挡板每被命中2次，剑圣+1攻击（本波）",
      "color": "#e8b060",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 2,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "burst",
      "toyEffect": "bladeAtk",
      "toyValue": 1
    },
    "blade_hp": {
      "id": "blade_hp",
      "name": "剑圣加血",
      "category": "enhance",
      "desc": "【强化】剑圣挡板每被命中1次，剑圣+1生命（本波）",
      "color": "#e88080",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 1,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "sustain",
      "toyEffect": "bladeHp",
      "toyValue": 1
    },
    "blade_lifesteal": {
      "id": "blade_lifesteal",
      "name": "剑圣嗜血",
      "category": "enhance",
      "desc": "【强化】剑圣挡板每被命中3次，剑圣+5%吸血（本波）",
      "color": "#c45a5a",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 3,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "sustain",
      "toyEffect": "bladeLifeSteal",
      "toyValue": 0.05
    },
    "blade_dodge": {
      "id": "blade_dodge",
      "name": "剑圣闪避",
      "category": "enhance",
      "desc": "【强化】剑圣挡板每被命中3次，剑圣+5%闪避（本波）",
      "color": "#8ac4e8",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 3,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "sustain",
      "toyEffect": "bladeDodge",
      "toyValue": 0.05
    },
    "blade_crit": {
      "id": "blade_crit",
      "name": "剑圣暴击",
      "category": "enhance",
      "desc": "【强化】剑圣挡板每被命中3次，剑圣+5%暴击（本波）",
      "color": "#f0d060",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 3,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "burst",
      "toyEffect": "bladeCrit",
      "toyValue": 0.05
    },
    "blade_cleave": {
      "id": "blade_cleave",
      "name": "顺劈",
      "category": "enhance",
      "desc": "【强化】棋盘上的旋风斩挡板本波被虚化后，剑圣每攻击3次，下次攻击变为110%旋风斩",
      "color": "#d07050",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 3,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "burst",
      "toyEffect": "bladeCleave",
      "toyValue": 1.1
    },
    "blade_combo": {
      "id": "blade_combo",
      "name": "连击",
      "category": "enhance",
      "desc": "【强化】剑圣普攻变为二连击，每次70%攻击倍率",
      "color": "#f0c060",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "burst",
      "toyEffect": "bladeCombo",
      "toyValue": 0.7
    },
    "spring": {
      "id": "spring",
      "name": "弹射簧",
      "category": "toy",
      "desc": "【改装】一格·命中后弹珠瞬间加速25%（弹道线）",
      "color": "#e8a04a",
      "hitMode": "toy",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "ball",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "speedBoost",
      "toyValue": 1.25
    },
    "chrono": {
      "id": "chrono",
      "name": "延时钟",
      "category": "toy",
      "desc": "【改装】一格·命中后弹射时间+1.5秒·触发1次后虚化30秒（弹道线）",
      "color": "#6ec6ff",
      "hitMode": "toy",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 1,
      "ghostDuration": 30,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "ball",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "flightBoost",
      "toyValue": 1.5
    },
    "echo": {
      "id": "echo",
      "name": "回响铃",
      "category": "toy",
      "desc": "【改装】一格·命中获得1次回响：下一次单位结算翻倍（对冲不携带）",
      "color": "#f0d060",
      "hitMode": "toy",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "burst",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "echo",
      "toyValue": 1
    },
    "bladestorm": {
      "id": "bladestorm",
      "name": "剑气余波",
      "category": "skill",
      "desc": "【技能】一格·命中后为下次旋风斩蓄力：范围与倍率小幅提升",
      "color": "#d4a0ff",
      "hitMode": "skill",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 4,
      "ghostDuration": 4,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "burst",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "bladestorm",
      "toyValue": 1
    },
    "mage": {
      "id": "mage",
      "name": "法师",
      "category": "hero",
      "desc": "【英雄】四格十字·首撞召唤·连撞成长·命中时为贴边的火球/冰环充能",
      "color": "#9b5ac4",
      "hitMode": "scale",
      "shape": "cellfill",
      "footprint": [
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ],
        [
          1,
          2
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "buildTag": "core",
      "perHit": 1,
      "perHitPct": 0
    },
    "fireball": {
      "id": "fireball",
      "name": "火球术",
      "category": "skill",
      "desc": "【技能】四格方阵·被击中或被法师贴边充能·满3点进战斗放一次火球：120%攻击圆形范围，并灼烧5秒（每秒10%攻击）",
      "color": "#ff6a2a",
      "hitMode": "skill",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "burst",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "fireball",
      "toyValue": 1.2
    },
    "icering": {
      "id": "icering",
      "name": "冰环术",
      "category": "skill",
      "desc": "【技能】四格方阵·被击中或被法师贴边充能·满3点进战斗放一次冰环：自法师向外100%攻击，冰缓5秒（攻速移速-30%）。与灼烧相遇则双清并蒸发200%攻击",
      "color": "#7ec8ff",
      "hitMode": "skill",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "sustain",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "icering",
      "toyValue": 1
    },
    "split": {
      "id": "split",
      "name": "分裂",
      "category": "toy",
      "desc": "【改装】一格正方形·不反弹·弹珠经过时生成一颗随机朝向、持续2秒的复制弹珠（形象不同于本体）·触发后虚化30秒",
      "color": "#3ec8c0",
      "hitMode": "pass",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 1,
      "ghostDuration": 30,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "buildTag": "ball",
      "perHit": 1,
      "perHitPct": 0,
      "toyEffect": "split",
      "toyValue": 2
    },
    "lich": {
      "id": "lich",
      "name": "巫妖",
      "category": "hero",
      "desc": "【英雄】九宫1358·攻防血5/0/10·击中5次虚化10秒·自身虚化时生成一格骷髅挡板·其他挡板虚化时，自身剩余虚化时间-1秒",
      "color": "#d5dde6",
      "hitMode": "scale",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          2,
          0
        ],
        [
          1,
          1
        ],
        [
          1,
          2
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 5,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "core",
      "ghostCycle": 1,
      "perHit": 1,
      "perHitPct": 0
    },
    "skeleton_baffle": {
      "id": "skeleton_baffle",
      "name": "骷髅挡板",
      "category": "token",
      "desc": "【召唤】一格·击中2次虚化10秒·虚化时召唤攻防血1/0/10的骷髅兵",
      "color": "#e4dcc8",
      "hitMode": "token",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 2,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "summoned": 1,
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "undead_summon": {
      "id": "undead_summon",
      "name": "亡灵召唤",
      "category": "skill",
      "desc": "【技能】竖两格·击中3次虚化10秒·虚化时随机召唤3个仅存在一回合的骷髅挡板",
      "color": "#6a8cff",
      "hitMode": "token",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ],
        [
          0,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 3,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "death_mod": {
      "id": "death_mod",
      "name": "死亡改装",
      "category": "skill",
      "desc": "【技能】五格十字·击中3次虚化·被虚化时，使周围骷髅挡板虚化120秒，并按数量召唤大骷髅：每块加一只骷髅兵的血，攻击加其1/3并向上取整",
      "color": "#6b4a78",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ],
        [
          2,
          1
        ],
        [
          1,
          2
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 3,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "bone_call": {
      "id": "bone_call",
      "name": "骨龙召唤",
      "category": "skill",
      "desc": "【技能】横两格·击中5次虚化·被虚化时，周围骷髅挡板虚化999秒，本回合结束移除，并召唤骨龙3/0/20。累计消除10块进化为L型3格，骨龙4/0/30；40块进化为九宫4589，骨龙5/0/50并20%溅射；100块进化为九宫34589，骨龙6/0/80并50%溅射",
      "color": "#d7c4a2",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 5,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "bone_call_l": {
      "id": "bone_call_l",
      "name": "骨龙召唤",
      "category": "skill",
      "desc": "【技能】L型3格·骨龙召唤进化。召唤骨龙4/0/30",
      "color": "#c8b48a",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 5,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "summoned": 1,
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "bone_call_4": {
      "id": "bone_call_4",
      "name": "骨龙召唤",
      "category": "skill",
      "desc": "【技能】九宫4589·骨龙召唤进化。召唤骨龙5/0/50，主目标周围20%溅射",
      "color": "#b9a078",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          1
        ],
        [
          1,
          1
        ],
        [
          1,
          2
        ],
        [
          2,
          2
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 5,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "summoned": 1,
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "bone_call_5": {
      "id": "bone_call_5",
      "name": "骨龙召唤",
      "category": "skill",
      "desc": "【技能】九宫34589·骨龙召唤进化。召唤骨龙6/0/80，主目标周围50%溅射",
      "color": "#a89068",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          2,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ],
        [
          1,
          2
        ],
        [
          2,
          2
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 5,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "summoned": 1,
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "corpse_blast": {
      "id": "corpse_blast",
      "name": "尸爆术",
      "category": "skill",
      "desc": "【技能】九宫135·击中4次虚化·被虚化时，九宫246上的友方单位被击败时，按其攻击距离造成一次范围伤害，伤害为该单位生命上限的20%",
      "color": "#8fb56a",
      "hitMode": "token",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          2,
          0
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 4,
      "ghostDuration": 10,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "undead",
      "buildTag": "burst",
      "ghostCycle": 1,
      "perHit": 0,
      "perHitPct": 0
    },
    "chimera": {
      "id": "chimera",
      "name": "奇美拉",
      "category": "hero",
      "desc": "【英雄】横四格·攻防血2/0/50·弹珠碰到即吞噬，按已嵌合的挡板获得加成",
      "color": "#d7c4a4",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          2,
          0
        ],
        [
          3,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "core",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "graft_bird": {
      "id": "graft_bird",
      "name": "嵌合·鸟",
      "category": "skill",
      "desc": "【嵌合】九宫135，5为嵌合点。吞噬1颗后，奇美拉受到的近战伤害-10%，此后每吞噬1颗再-2.5%，上限-20%",
      "color": "#7ec8e3",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          2,
          0
        ],
        [
          1,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "sustain",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "graft_mantis": {
      "id": "graft_mantis",
      "name": "嵌合·螳螂",
      "category": "skill",
      "desc": "【嵌合】九宫124，4为嵌合点。吞噬1颗后，攻击距离+25%",
      "color": "#8fce6a",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          0,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "burst",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "graft_wolf": {
      "id": "graft_wolf",
      "name": "嵌合·狼",
      "category": "skill",
      "desc": "【嵌合】九宫2456，2为嵌合点。吞噬1颗后攻击+1，此后每吞噬3颗攻击+1",
      "color": "#8a8f98",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          1,
          0
        ],
        [
          0,
          1
        ],
        [
          1,
          1
        ],
        [
          2,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "burst",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "graft_bear": {
      "id": "graft_bear",
      "name": "嵌合·熊",
      "category": "skill",
      "desc": "【嵌合】十六宫2358，2和3为嵌合点。吞噬1颗后生命+5，此后每吞噬1颗生命+3",
      "color": "#c4895a",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          1,
          0
        ],
        [
          2,
          0
        ],
        [
          0,
          1
        ],
        [
          3,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "sustain",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "plus_one": {
      "id": "plus_one",
      "name": "加一挡板",
      "category": "toy",
      "desc": "【弹道】横三格。弹珠从上往下经过时数量+1，白模出现在这块挡板上。往上经过不生成。落下来再从上往下经过会再生成。新白模带上母弹珠已有的反弹标记",
      "color": "#f2efe6",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          2,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "ball",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "pair": {
      "id": "pair",
      "name": "成双挡板",
      "category": "toy",
      "desc": "【弹道】横两格。弹珠从上往下经过时数量×2，多出的白模出现在这块挡板上。往上经过不生成。落下来再从上往下经过会再生成。新白模带上母弹珠已有的反弹标记",
      "color": "#e7d27a",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "ball",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "graft_hog": {
      "id": "graft_hog",
      "name": "嵌合·刺猬",
      "category": "skill",
      "desc": "【嵌合】九宫1234，4为嵌合点。吞噬5颗后激活，奇美拉获得相当于生命上限10%的反甲",
      "color": "#8d7a62",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          2,
          0
        ],
        [
          0,
          1
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "sustain",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "chimera_grow": {
      "id": "chimera_grow",
      "name": "奇美拉·生长",
      "category": "enhance",
      "desc": "【强化】奇美拉挡板向右侧额外增加一格",
      "color": "#d7c4a4",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "core",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "chimera_double": {
      "id": "chimera_double",
      "name": "奇美拉·倍化",
      "category": "enhance",
      "desc": "【强化】原本的嵌合成长不变。另加一份同样的加成：激活和后续加层颗数是原本的3倍，这份自己的上限与原本相同，总上限因此翻倍。鸟的额外一份：3颗后再-10%，之后每3颗再-2.5%，额外最多-20%",
      "color": "#c4b49a",
      "hitMode": "enhance",
      "shape": "block",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 1,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "core",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "rebound_weak": {
      "id": "rebound_weak",
      "name": "反弹挡板（弱）",
      "category": "skill",
      "desc": "【技能】横三格。小力度向上随机角度反弹，打上弱标记。弱标记不能再被弱挡板反弹，仍可被中、强反弹。经过加一、成双时，新弹珠带上已有标记",
      "color": "#f0d2a4",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ],
        [
          2,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "ball",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "rebound_mid": {
      "id": "rebound_mid",
      "name": "反弹挡板（中）",
      "category": "skill",
      "desc": "【技能】横两格。中等力度向上随机角度反弹，打上中标记。中标记不能再被中挡板反弹，仍可被弱、强反弹。经过加一、成双时，新弹珠带上已有标记",
      "color": "#e0a060",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ],
        [
          1,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "ball",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    },
    "rebound_strong": {
      "id": "rebound_strong",
      "name": "反弹挡板（强）",
      "category": "skill",
      "desc": "【技能】横一格。大力度向上随机角度反弹，打上强标记。强标记不能再被强挡板反弹，仍可被弱、中反弹。经过加一、成双时，新弹珠带上已有标记",
      "color": "#c45c28",
      "hitMode": "pass",
      "shape": "cellfill",
      "footprint": [
        [
          0,
          0
        ]
      ],
      "diminishFullHits": 0,
      "diminishFalloff": 0,
      "ghostAfterHits": 0,
      "ghostDuration": 0,
      "atkGrow": 0,
      "defGrow": 0,
      "hpGrow": 0,
      "moveSpeedGrow": 0,
      "atkRangeMeleeGrow": 0,
      "atkRangeRangedGrow": 0,
      "aoeGrow": 0,
      "scaleAtkMul": 0,
      "scaleAtkInterval": 0,
      "uniqueOnce": 0,
      "padDuration": 0,
      "faction": "beast",
      "buildTag": "ball",
      "ghostCycle": 0,
      "perHit": 0,
      "perHitPct": 0
    }
  },
  "rogueWeights": {
    "blademaster": 10,
    "whirlwind": 9,
    "leapstrike": 9,
    "hastepad": 11,
    "slime_goo": 5,
    "blade_atk": 8,
    "blade_hp": 8,
    "blade_lifesteal": 7,
    "blade_dodge": 7,
    "blade_crit": 7,
    "blade_cleave": 8,
    "blade_combo": 8,
    "spring": 10,
    "chrono": 10,
    "echo": 8,
    "bladestorm": 8,
    "mage": 10,
    "fireball": 9,
    "icering": 9,
    "split": 9,
    "lich": 10,
    "skeleton_baffle": 5,
    "undead_summon": 9,
    "death_mod": 8,
    "bone_call": 9,
    "bone_call_l": 5,
    "bone_call_4": 5,
    "bone_call_5": 5,
    "corpse_blast": 8,
    "chimera": 5,
    "graft_bird": 8,
    "graft_mantis": 8,
    "graft_wolf": 8,
    "graft_bear": 8,
    "plus_one": 8,
    "pair": 9,
    "graft_hog": 8,
    "chimera_grow": 7,
    "chimera_double": 7,
    "rebound_weak": 8,
    "rebound_mid": 8,
    "rebound_strong": 8
  },
  "waves": [
    {
      "wave": 1,
      "enemyHp": 12,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 3,
          "scale": 1
        }
      ]
    },
    {
      "wave": 2,
      "enemyHp": 14,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 3,
          "scale": 1.08
        }
      ]
    },
    {
      "wave": 3,
      "enemyHp": 16,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 4,
          "scale": 1.16
        }
      ]
    },
    {
      "wave": 4,
      "enemyHp": 18,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 4,
          "scale": 1.24
        }
      ]
    },
    {
      "wave": 5,
      "enemyHp": 20,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 4,
          "scale": 1.32
        },
        {
          "id": "brute",
          "count": 1,
          "scale": 1.32
        }
      ]
    },
    {
      "wave": 6,
      "enemyHp": 21,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 1.4
        },
        {
          "id": "skeleton",
          "count": 1,
          "scale": 1.4
        },
        {
          "id": "brute",
          "count": 1,
          "scale": 1.4
        }
      ]
    },
    {
      "wave": 7,
      "enemyHp": 23,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 1.48
        },
        {
          "id": "skeleton",
          "count": 1,
          "scale": 1.48
        },
        {
          "id": "brute",
          "count": 1,
          "scale": 1.48
        }
      ]
    },
    {
      "wave": 8,
      "enemyHp": 25,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 1.56
        },
        {
          "id": "skeleton",
          "count": 1,
          "scale": 1.56
        },
        {
          "id": "brute",
          "count": 2,
          "scale": 1.56
        }
      ]
    },
    {
      "wave": 9,
      "enemyHp": 27,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 1.64
        },
        {
          "id": "skeleton",
          "count": 2,
          "scale": 1.64
        },
        {
          "id": "brute",
          "count": 2,
          "scale": 1.64
        }
      ]
    },
    {
      "wave": 10,
      "enemyHp": 59,
      "boss": "medusa",
      "enemies": [
        {
          "id": "medusa",
          "count": 1,
          "scale": 1.978
        },
        {
          "id": "grunt",
          "count": 3,
          "scale": 1.72
        },
        {
          "id": "skeleton",
          "count": 1,
          "scale": 1.72
        },
        {
          "id": "fishman",
          "count": 1,
          "scale": 1.72
        },
        {
          "id": "brute",
          "count": 1,
          "scale": 1.72
        }
      ]
    },
    {
      "wave": 11,
      "enemyHp": 31,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 1.8
        },
        {
          "id": "skeleton",
          "count": 2,
          "scale": 1.8
        },
        {
          "id": "fishman",
          "count": 1,
          "scale": 1.8
        },
        {
          "id": "brute",
          "count": 3,
          "scale": 1.8
        }
      ]
    },
    {
      "wave": 12,
      "enemyHp": 33,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 1.88
        },
        {
          "id": "skeleton",
          "count": 3,
          "scale": 1.88
        },
        {
          "id": "fishman",
          "count": 1,
          "scale": 1.88
        },
        {
          "id": "brute",
          "count": 3,
          "scale": 1.88
        }
      ]
    },
    {
      "wave": 13,
      "enemyHp": 35,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 1.96
        },
        {
          "id": "skeleton",
          "count": 3,
          "scale": 1.96
        },
        {
          "id": "fishman",
          "count": 1,
          "scale": 1.96
        },
        {
          "id": "brute",
          "count": 3,
          "scale": 1.96
        },
        {
          "id": "elite",
          "count": 1,
          "scale": 1.96
        }
      ]
    },
    {
      "wave": 14,
      "enemyHp": 37,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 2.04
        },
        {
          "id": "skeleton",
          "count": 3,
          "scale": 2.04
        },
        {
          "id": "fishman",
          "count": 2,
          "scale": 2.04
        },
        {
          "id": "brute",
          "count": 4,
          "scale": 2.04
        },
        {
          "id": "elite",
          "count": 1,
          "scale": 2.04
        }
      ]
    },
    {
      "wave": 15,
      "enemyHp": 39,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 2.12
        },
        {
          "id": "skeleton",
          "count": 4,
          "scale": 2.12
        },
        {
          "id": "fishman",
          "count": 2,
          "scale": 2.12
        },
        {
          "id": "brute",
          "count": 4,
          "scale": 2.12
        },
        {
          "id": "elite",
          "count": 1,
          "scale": 2.12
        }
      ]
    },
    {
      "wave": 16,
      "enemyHp": 40,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 2.2
        },
        {
          "id": "skeleton",
          "count": 4,
          "scale": 2.2
        },
        {
          "id": "fishman",
          "count": 2,
          "scale": 2.2
        },
        {
          "id": "brute",
          "count": 4,
          "scale": 2.2
        },
        {
          "id": "elite",
          "count": 1,
          "scale": 2.2
        }
      ]
    },
    {
      "wave": 17,
      "enemyHp": 42,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 5,
          "scale": 2.28
        },
        {
          "id": "skeleton",
          "count": 4,
          "scale": 2.28
        },
        {
          "id": "fishman",
          "count": 2,
          "scale": 2.28
        },
        {
          "id": "brute",
          "count": 5,
          "scale": 2.28
        },
        {
          "id": "elite",
          "count": 1,
          "scale": 2.28
        }
      ]
    },
    {
      "wave": 18,
      "enemyHp": 44,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.36
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.36
        },
        {
          "id": "fishman",
          "count": 3,
          "scale": 2.36
        },
        {
          "id": "brute",
          "count": 5,
          "scale": 2.36
        },
        {
          "id": "elite",
          "count": 2,
          "scale": 2.36
        }
      ]
    },
    {
      "wave": 19,
      "enemyHp": 46,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.44
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.44
        },
        {
          "id": "fishman",
          "count": 3,
          "scale": 2.44
        },
        {
          "id": "brute",
          "count": 5,
          "scale": 2.44
        },
        {
          "id": "elite",
          "count": 2,
          "scale": 2.44
        }
      ]
    },
    {
      "wave": 20,
      "enemyHp": 85,
      "boss": "slime",
      "enemies": [
        {
          "id": "slimeking",
          "count": 1,
          "scale": 2.898
        },
        {
          "id": "grunt",
          "count": 4,
          "scale": 2.52
        },
        {
          "id": "skeleton",
          "count": 3,
          "scale": 2.52
        },
        {
          "id": "fishman",
          "count": 1,
          "scale": 2.52
        },
        {
          "id": "brute",
          "count": 3,
          "scale": 2.52
        }
      ]
    },
    {
      "wave": 21,
      "enemyHp": 50,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 7,
          "scale": 2.6
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.6
        },
        {
          "id": "fishman",
          "count": 3,
          "scale": 2.6
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 2.6
        },
        {
          "id": "elite",
          "count": 2,
          "scale": 2.6
        }
      ]
    },
    {
      "wave": 22,
      "enemyHp": 52,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.68
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.68
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 2.68
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 2.68
        },
        {
          "id": "elite",
          "count": 2,
          "scale": 2.68
        }
      ]
    },
    {
      "wave": 23,
      "enemyHp": 54,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.76
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.76
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 2.76
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 2.76
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 2.76
        }
      ]
    },
    {
      "wave": 24,
      "enemyHp": 56,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.84
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.84
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 2.84
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 2.84
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 2.84
        }
      ]
    },
    {
      "wave": 25,
      "enemyHp": 58,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 2.92
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 2.92
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 2.92
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 2.92
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 2.92
        }
      ]
    },
    {
      "wave": 26,
      "enemyHp": 59,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 3
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 3
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 3
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 3
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 3
        }
      ]
    },
    {
      "wave": 27,
      "enemyHp": 61,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 3.08
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 3.08
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 3.08
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 3.08
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 3.08
        }
      ]
    },
    {
      "wave": 28,
      "enemyHp": 63,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 3.16
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 3.16
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 3.16
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 3.16
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 3.16
        }
      ]
    },
    {
      "wave": 29,
      "enemyHp": 65,
      "boss": null,
      "enemies": [
        {
          "id": "grunt",
          "count": 6,
          "scale": 3.24
        },
        {
          "id": "skeleton",
          "count": 5,
          "scale": 3.24
        },
        {
          "id": "fishman",
          "count": 4,
          "scale": 3.24
        },
        {
          "id": "brute",
          "count": 6,
          "scale": 3.24
        },
        {
          "id": "elite",
          "count": 3,
          "scale": 3.24
        }
      ]
    },
    {
      "wave": 30,
      "enemyHp": 110,
      "boss": "dragon",
      "enemies": [
        {
          "id": "firedragon",
          "count": 1,
          "scale": 3.818
        },
        {
          "id": "grunt",
          "count": 5,
          "scale": 3.32
        },
        {
          "id": "skeleton",
          "count": 3,
          "scale": 3.32
        },
        {
          "id": "fishman",
          "count": 2,
          "scale": 3.32
        },
        {
          "id": "brute",
          "count": 3,
          "scale": 3.32
        }
      ]
    }
  ]
};
