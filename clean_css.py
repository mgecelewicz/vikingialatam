import re

def fix_css():
    with open("portfolio-section.css", "r", encoding="utf-8") as f:
        lines = f.readlines()
        
    start_idx = -1
    end_idx = -1
    
    # We want to remove lines starting from the first "        display: none !important;" 
    # immediately after ".mobile-only-block { display: none !important; }"
    # up to the line BEFORE the second "/* Visibility Utilities */" (or Mobile Menu Overrides)
    
    for i, line in enumerate(lines):
        if line.strip() == ".mobile-only-block { display: none !important; }":
            if i + 1 < len(lines) and "display: none !important;" in lines[i+1]:
                start_idx = i + 1
                break
                
    if start_idx != -1:
        # We know from the view_file that the end of the malformed block is just before:
        # /* Mobile Menu Overrides */
        # body.mobile-menu-active #main-nav {
        # ...which is at line 1409.
        # But wait, there are TWO "/* Mobile Menu Overrides */"!
        # One is at line 1223, before the first ".mobile-only-block".
        # The second is at line 1409.
        # We need to find the FIRST "/* Mobile Menu Overrides */" AFTER start_idx.
        for i in range(start_idx, len(lines)):
            if "/* Mobile Menu Overrides */" in lines[i]:
                end_idx = i
                break
                
    if start_idx != -1 and end_idx != -1:
        # Delete from start_idx to end_idx - 1 (keeping the empty line maybe, but let's just delete to end_idx)
        del lines[start_idx:end_idx]
        
        with open("portfolio-section.css", "w", encoding="utf-8") as f:
            f.writelines(lines)
        print("CSS cleaned successfully.")
    else:
        print(f"Could not find indices: start={start_idx}, end={end_idx}")

fix_css()
