import fs from 'fs';
let app = fs.readFileSync('src/App.tsx', 'utf-8');

app = app.replace(
  'const response = await fetch("/api/sync", {',
  'await new Promise(resolve => setTimeout(resolve, 2000));\n      const response = await fetch("/api/sync", {'
);

fs.writeFileSync('src/App.tsx', app);
