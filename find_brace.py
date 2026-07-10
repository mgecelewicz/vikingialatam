def find_matching_brace(filename, start_line):
    with open(filename, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    depth = 0
    start_idx = start_line - 1
    
    for i in range(start_idx, len(lines)):
        line = lines[i]
        depth += line.count('{')
        depth -= line.count('}')
        if depth == 0:
            print(f"Matching brace for line {start_line} is at line {i + 1}")
            print(lines[i])
            return i + 1
    
    print("No matching brace found")
    return -1

find_matching_brace(r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\portfolio-section.js", 85)
