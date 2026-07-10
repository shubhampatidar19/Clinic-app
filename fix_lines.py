with open('server.ts', 'r') as f:
    lines = f.readlines()

new_lines = []
skip = False

for line in lines:
    if "const dbProvider = getDatabaseProvider(DEFAULT_STORE);" in line:
        new_lines.append(line)
        skip = True
        continue
    if skip and 'app.get("/api/health"' in line:
        skip = False
    
    if not skip:
        new_lines.append(line)

with open('server.ts', 'w') as f:
    f.writelines(new_lines)
