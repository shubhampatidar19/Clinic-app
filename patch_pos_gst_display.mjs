import fs from 'fs';
let code = fs.readFileSync('src/components/BillingSystem.tsx', 'utf-8');

const target1 = `                    <span className="text-[10px] text-indigo-400 block uppercase font-bold tracking-wide">
                      {item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)} | GST: {item.medicine.gstPercent || 0}%)
                    </span>`;

const replacement1 = `                    <span className="text-[10px] text-indigo-400 block uppercase font-bold tracking-wide">
                      {item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)} | GST: {item.medicine.gstPercent || 0}% - ₹{((finalTotal) - (finalTotal / (1 + ((item.medicine.gstPercent || 0) / 100)))).toFixed(2)})
                    </span>`;

code = code.replace(target1, replacement1);

const target2 = `                    <span className="text-[10px] text-indigo-400 block uppercase font-bold tracking-wide">
                      {item.soldUnitType} PACKING (Rate: ₹{price.toFixed(2)} | GST: {item.medicine.gstPercent || 0}%)
                    </span>`;

if (code.includes(target2)) {
    code = code.replace(target2, replacement1);
}

fs.writeFileSync('src/components/BillingSystem.tsx', code);
