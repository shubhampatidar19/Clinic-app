import fs from 'fs';
let code = fs.readFileSync('src/types.ts', 'utf-8');

code = code.replace(
  '  gstPercent?: number;\n  gstAmount?: number;\n  discountPercent: number;\n  gstPercent?: number;\n  gstAmount?: number;',
  '  discountPercent: number;\n  gstPercent?: number;\n  gstAmount?: number;'
);

fs.writeFileSync('src/types.ts', code);
