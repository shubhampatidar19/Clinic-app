import re

with open('server.ts', 'r') as f:
    content = f.read()

target = r"""const PORT = 3000;
app.use\(express.json\(\{ limit: '10mb' \}\)\);"""

replacement = """const PORT = 3000;
app.use(express.json({ limit: '10mb' }));

// Setup Google Gemini AI Client
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;"""

content = re.sub(target, replacement, content)

with open('server.ts', 'w') as f:
    f.write(content)
