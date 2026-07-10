import re

with open('server.ts', 'r') as f:
    content = f.read()

target_prompt = r""""purchaseUnit": "BOX" \(One of: BOX, STRIP, TABLET\),"""
repl_prompt = """"pack": "10 TAB" (Pack string like 10 GM, 200 ML, 10 TAB, etc),
            "purchaseUnit": "BOX" (One of: BOX, STRIP, TABLET),"""
content = re.sub(target_prompt, repl_prompt, content)

target_schema = r"""                      purchaseUnit: { type: Type.STRING },
                      quantity: { type: Type.INTEGER },"""
repl_schema = """                      pack: { type: Type.STRING },
                      purchaseUnit: { type: Type.STRING },
                      quantity: { type: Type.INTEGER },"""
content = re.sub(target_schema, repl_schema, content)

with open('server.ts', 'w') as f:
    f.write(content)
