import re

with open('src/components/PurchaseModule.tsx', 'r') as f:
    content = f.read()

target_excel = r"""    setExcelPreviewRows\(\[
      \["Atorvastatin 10mg", "BAT-STAT8", "2027-06-30", "200", "4.2", "8.5"\],
      \["Vomikind Syrup", "BAT-VOM99", "2026-12-31", "15", "18.0", "35.0"\],
      \["Betadine Ointment", "BAT-BET02", "2027-04-30", "45", "35.0", "65.0"\]
    \]\);"""
repl_excel = """    setExcelPreviewRows([
      ["Atorvastatin 10mg", "BAT-STAT8", "2027-06-30", "200", "4.2", "8.5", "10 TAB", "20"],
      ["Vomikind Syrup", "BAT-VOM99", "2026-12-31", "15", "18.0", "35.0", "30 ML", "0"],
      ["Betadine Ointment", "BAT-BET02", "2027-04-30", "45", "35.0", "65.0", "15 GM", "5"]
    ]);"""
content = re.sub(target_excel, repl_excel, content)

with open('src/components/PurchaseModule.tsx', 'w') as f:
    f.write(content)
