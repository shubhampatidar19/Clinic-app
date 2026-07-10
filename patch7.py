import re

with open('src/components/PurchaseModule.tsx', 'r') as f:
    content = f.read()

target_map = r"""  const \[mappedColumns, setMappedColumns\] = useState<Record<string, string>>\(\{
    name: "0",
    batch: "1",
    expiry: "2:date",
    qty: "3",
    purchase: "4",
    selling: "5"
  \}\);"""
repl_map = """  const [mappedColumns, setMappedColumns] = useState<Record<string, string>>({
    name: "0",
    batch: "1",
    expiry: "2:date",
    qty: "3",
    purchase: "4",
    selling: "5",
    pack: "6",
    free: "7"
  });"""
content = re.sub(target_map, repl_map, content)

target_mapping = r"""      purchaseUnit: "TABLET",
      quantity: parseInt\(row\[3\]\) \|\| 0,
      freeQuantity: 0,
      purchaseRate: parseFloat\(row\[4\]\) \|\| 0,
      mrp: parseFloat\(row\[5\]\) \|\| 0,
      sellingPrice: parseFloat\(row\[5\]\) \|\| 0,
      gstPercent: 12,
      discountPercent: 0,
      total: \(parseInt\(row\[3\]\) \|\| 0\) \* \(parseFloat\(row\[4\]\) \|\| 0\)"""
repl_mapping = """      purchaseUnit: "TABLET",
      quantity: parseInt(row[3]) || 0,
      freeQuantity: parseInt(row[7]) || 0,
      purchaseRate: parseFloat(row[4]) || 0,
      mrp: parseFloat(row[5]) || 0,
      sellingPrice: parseFloat(row[5]) || 0,
      gstPercent: 12,
      discountPercent: 0,
      total: (parseInt(row[3]) || 0) * (parseFloat(row[4]) || 0)"""
content = re.sub(target_mapping, repl_mapping, content)

with open('src/components/PurchaseModule.tsx', 'w') as f:
    f.write(content)
