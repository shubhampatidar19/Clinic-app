import fs from 'fs';
let code = fs.readFileSync('src/components/PurchaseModule.tsx', 'utf-8');
code = code.replace(/,\s*string\s*}/g, '}');
code = code.replace(/{\s*string\s*,/g, '{');
code = code.replace(/import\s*{\s*string\s*}\s*from\s*"\.\.\/types";/g, '');
code = code.replace(/import\s*{\s*string\s*}\s*from\s*"\.\/types";/g, '');
code = code.replace(/,\s*string,/g, ',');
fs.writeFileSync('src/components/PurchaseModule.tsx', code);
