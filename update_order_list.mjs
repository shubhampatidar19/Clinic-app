import fs from 'fs';
let inv = fs.readFileSync('src/components/InventoryPharmacy.tsx', 'utf-8');

inv = inv.replace(
  'const [orderListChecked, setOrderListChecked] = useState<Record<string, boolean>>({});',
  'const [orderListChecked, setOrderListChecked] = useState<Record<string, boolean>>({});\n  const [orderQuantities, setOrderQuantities] = useState<Record<string, number>>({});'
);

inv = inv.replace(
  'const [orderSupplier, setOrderSupplier] = useState("Aman Pharma Distributors");',
  'const [orderSupplier, setOrderSupplier] = useState("ALL");'
);

// handleDispatchOrderList
const newDispatch = `
  const handleDispatchOrderList = () => {
    const selectedMedIds = Object.keys(orderListChecked).filter((id) => orderListChecked[id]);
    if (selectedMedIds.length === 0) {
      alert("Please select at least one medicine to order!");
      return;
    }
    const orderDetails = selectedMedIds
      .map((id) => {
        const med = medicines.find((m) => m.id === id);
        const qty = orderQuantities[id] || (med ? med.minimumStock * 3 : 0);
        return med ? \`- \${med.name} (Qty required: \${qty})\` : "";
      })
      .filter(Boolean)
      .join("\\n");

    const link = \`https://wa.me/?text=\${encodeURIComponent(
      \`Purchase Order\\nSupplier: \${orderSupplier}\\nPlease dispatch the following stock requirements:\\n\\n\${orderDetails}\\n\\nGenerated from Aman ERP Smart Order List.\`
    )}\`;
    window.open(link, "_blank");
    setOrderListChecked({});
    setOrderQuantities({});
    setShowOrderListDrawer(false);
  };
`;

inv = inv.replace(
  /const handleDispatchOrderList = \(\) => \{[\s\S]*?setShowOrderListDrawer\(false\);\n  };/,
  newDispatch.trim()
);

fs.writeFileSync('src/components/InventoryPharmacy.tsx', inv);
