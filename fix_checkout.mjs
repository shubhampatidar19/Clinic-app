import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const newBillItems = `
    const billItems = cart.map((item) => {
      const lowestUnitQty = getLowestUnitsQuantity(item.medicine, item.soldUnitType, item.quantity);
      const price = getPriceForUnitType(item.medicine, item.soldUnitType);
      const mrp = getMRPForUnitType(item.medicine, item.soldUnitType);
      const itemSubtotal = price * item.quantity;
      const discountAmount = itemSubtotal * (item.discountPercent / 100);
      const finalPrice = itemSubtotal - discountAmount;
      const gstP = item.medicine.gstPercent || 0;
      const taxVal = finalPrice / (1 + (gstP / 100));
      const gstA = finalPrice - taxVal;

      return {
        medicineId: item.medicine.id,
        name: item.medicine.name,
        batchNumber: item.medicine.batchNumber,
        expiryDate: item.medicine.expiryDate,
        soldUnitType: item.soldUnitType,
        quantitySold: item.quantity,
        lowestUnitQuantity: lowestUnitQty,
        pricePerUnit: price,
        mrpPerUnit: mrp,
        discountPercent: item.discountPercent,
        gstPercent: gstP,
        gstAmount: gstA * effectiveRatio,
        total: finalPrice
      };
    });
`;

bs = bs.replace(
  /const billItems = cart\.map\(\(item\) => \{[\s\S]*?total: \(price \* item\.quantity\) - discountAmount\s*\};\s*\}\);/,
  newBillItems.trim()
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
