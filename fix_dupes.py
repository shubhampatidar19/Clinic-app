import re

with open('server.ts', 'r') as f:
    content = f.read()

# I messed up the regex for deleting DEFAULT_STORE earlier, let's remove everything up to my insertion
target = r"""// Central Data Store File Path
const DATA_STORE_PATH = path.join\(process.cwd\(\), "central_data_store.json"\);

// Default Database Template
const DEFAULT_STORE = \{
.*?
  \],
  bills: \[\],
  dealers: \[\],
  dealer_payments: \[\],
  purchases: \[\],
  audit_logs: \[\],
  devices: \[\]
\};

function readDatabase\(\) \{
.*?
\}

function writeDatabase\(data: any\) \{
  fs.writeFileSync\(DATA_STORE_PATH, JSON.stringify\(data, null, 2\), "utf-8"\);
\}"""

content = re.sub(target, "", content, flags=re.DOTALL)

with open('server.ts', 'w') as f:
    f.write(content)
