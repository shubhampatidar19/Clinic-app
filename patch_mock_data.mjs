import fs from 'fs';
let code = fs.readFileSync('src/App.tsx', 'utf-8');

code = code.replace(
  'sellingPrice: 1.8,\n    currentStock: 250,',
  'sellingPrice: 1.8,\n    gstPercent: 12,\n    currentStock: 250,'
);
code = code.replace(
  'sellingPrice: 1.8,\n    currentStock: 250,',
  'sellingPrice: 1.8,\n    gstPercent: 12,\n    currentStock: 250,'
);

// We will just do a global replace for currentStock
code = code.replace(/sellingPrice: ([\d.]+),\n    currentStock/g, 'sellingPrice: $1,\n    gstPercent: 12,\n    currentStock');

fs.writeFileSync('src/App.tsx', code);
