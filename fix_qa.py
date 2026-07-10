with open('qa_phase1b.py', 'r', encoding='utf-8') as f:
    c = f.read()
c = c.replace('wait_until="domcontentloaded"', 'wait_until="commit"')
with open('qa_phase1b.py', 'w', encoding='utf-8') as f:
    f.write(c)
