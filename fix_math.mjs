import fs from 'fs';
let bs = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const newMath = `
  // Cart math
  let rawTotalGst = 0;
  const cartSubtotal = cart.reduce((acc, item) => {
    const price = getPriceForUnitType(item.medicine, item.soldUnitType);
    const itemSubtotal = price * item.quantity;
    const itemDiscount = itemSubtotal * (item.discountPercent / 100);
    const finalItemPrice = itemSubtotal - itemDiscount; // inclusive of GST

    const gstP = item.medicine.gstPercent || 0;
    const taxableValue = finalItemPrice / (1 + (gstP / 100));
    rawTotalGst += (finalItemPrice - taxableValue);

    return acc + finalItemPrice;
  }, 0);

  const flatDiscount = parseFloat(discountAmount) || 0;
  const effectiveRatio = cartSubtotal > 0 ? Math.max(0, (cartSubtotal - flatDiscount) / cartSubtotal) : 1;
  const computedTax = rawTotalGst * effectiveRatio; // This is now extracted GST, not added
  const cartTotal = Math.max(0, cartSubtotal - flatDiscount);
`;

bs = bs.replace(
  /  \/\/ Cart math[\s\S]*?const cartTotal = Math\.max\(0, cartSubtotal - flatDiscount \+ computedTax\);/,
  newMath.trim()
);

// We need to remove the taxPercent state entirely
bs = bs.replace(
  /const \[taxPercent, setTaxPercent\] = useState\("0"\); \/\/ Taxes already included in MRP\n/g,
  ''
);

// Remove the input for GST Tax (%) since it's computed now
bs = bs.replace(
  /<div className="flex justify-between items-center">\s*<span className="text-slate-400">GST Tax \(\%\):<\/span>\s*<input[\s\S]*?<\/div>/,
  `
            <div className="flex justify-between items-center">
              <span className="text-slate-400">Included GST:</span>
              <span className="text-white font-mono text-xs">₹{computedTax.toFixed(2)}</span>
            </div>
  `.trim()
);

fs.writeFileSync('src/components/BillingSystem.tsx', bs);
