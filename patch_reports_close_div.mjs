import fs from 'fs';
let code = fs.readFileSync('src/components/ReportsModule.tsx', 'utf-8');

code = code.replace(
  '<div className="grid grid-cols-2 gap-4">',
  '<div className="grid grid-cols-3 gap-4">'
);

code = code.replace(
  '              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">',
  '              </div>\n              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800 mt-2">'
);

fs.writeFileSync('src/components/ReportsModule.tsx', code);
