import sys

def main():
    file_path = r"C:\Users\mgece\Documents\VikingIALatam-Gemini-Site\portfolio-section.js"
    with open(file_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    # We want to extract lines from `function applyMobileTimeline() {`
    # up to `onMobileScroll(); }`
    
    start_mobile_idx = -1
    end_mobile_idx = -1
    
    for i, line in enumerate(lines):
        if "function applyMobileTimeline() {" in line:
            start_mobile_idx = i
        if "onMobileScroll();" in line and "Llamada inicial" in lines[i-1]:
            # the block ends with } on the next line
            end_mobile_idx = i + 1
            break
            
    if start_mobile_idx == -1 or end_mobile_idx == -1:
        print("Could not find mobile block bounds")
        return
        
    mobile_block = lines[start_mobile_idx:end_mobile_idx+1]
    
    # Remove from original location
    del lines[start_mobile_idx:end_mobile_idx+1]
    
    # Find the closing brace of `if (!isMobile) {`
    # We know it was at line 952, but since we removed lines, it shifted up.
    # We can just look for the place where we should insert it.
    # The end of `DOMContentLoaded` try block is:
    # 952:         }
    # 953: 
    # 954:         // --- LOOP PRINCIPAL DE ANIMACIÓN ---
    
    insert_idx = -1
    for i, line in enumerate(lines):
        if "// --- LOOP PRINCIPAL DE ANIMACIÓN ---" in line:
            # Insert right before this, which is after the `if (!isMobile)` block
            insert_idx = i
            break
            
    if insert_idx == -1:
        print("Could not find insert index")
        return
        
    # Insert the block
    lines = lines[:insert_idx] + ["\n"] + mobile_block + ["\n"] + lines[insert_idx:]
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.writelines(lines)
        
    print("Successfully moved mobile block.")

if __name__ == "__main__":
    main()
