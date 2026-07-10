import re

with open('server.ts', 'r') as f:
    content = f.read()

target = r"""// Central Data Store File Path
const DATA_STORE_PATH = path.join\(process.cwd\(\), "central_data_store.json"\);

// Default Database Template
const DEFAULT_STORE = \{
.*?
  \]
\};

function readDatabase\(\) \{
.*?
\}

function writeDatabase\(data: any\) \{
.*?
\}"""

content = re.sub(target, "", content, flags=re.DOTALL)

with open('server.ts', 'w') as f:
    f.write(content)
