# -*- coding: utf-8 -*-
from pathlib import Path
import importlib.util

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("sync", root / "tools" / "sync_balance.py")
sync = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sync)

# 直接写到不被占用的文件
target = root / "data" / "数值表-请用这个.xlsx"
p = sync.create_workbook(target)
sync.XLSX = Path(p)
sync.export_from_xlsx()

from openpyxl import load_workbook
wb = load_workbook(sync.XLSX, data_only=True)
headers = [c.value for c in wb["挡板"][1]]
assert "atkGrow" in headers, headers
print("headers OK", len(headers))

# 确认法师成长
import re
text = (root / "js" / "balance-data.js").read_text(encoding="utf-8")
m = re.search(r'"mage": \{[\s\S]*?"atkGrow": ([0-9.]+)', text)
print("mage atkGrow", m.group(1) if m else "MISSING")
c = re.search(r'"chrono": \{[\s\S]*?"ghostAfterHits": ([0-9.]+)', text)
print("chrono ghostAfterHits", c.group(1) if c else "MISSING")
print("file", sync.XLSX)
