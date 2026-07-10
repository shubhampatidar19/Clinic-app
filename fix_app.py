import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

target = r"""        batchNumber: "B-PAR882",
        expiryDate: "2027-08-31",
        boxToStrips: 10,
        stripToTablets: 15,
        purchaseUnit: "BOX","""

replacement = """        batchNumber: "B-PAR882",
        expiryDate: "2027-08-31",
        boxToStrips: 10,
        stripToTablets: 15,
        pack: "15 TAB",
        purchaseUnit: "BOX","""

content = re.sub(target, replacement, content)

with open('src/App.tsx', 'w') as f:
    f.write(content)
