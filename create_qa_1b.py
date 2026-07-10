import sys

with open('qa_phase1.py', 'r', encoding='utf-8') as f:
    content = f.read()

# Mobile
content = content.replace("await capture_scroll_percent(page_mobile, 16, 'mobile')", "await capture_scroll_percent(page_mobile, 20, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 27, 'mobile')", "await capture_scroll_percent(page_mobile, 37, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 43, 'mobile')", "await capture_scroll_percent(page_mobile, 55, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 58, 'mobile')", "await capture_scroll_percent(page_mobile, 74, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 75, 'mobile')", "await capture_scroll_percent(page_mobile, 90, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 88, 'mobile')", "await capture_scroll_percent(page_mobile, 100, 'mobile')")
content = content.replace("await capture_scroll_percent(page_mobile, 98, 'mobile')", "")

# Tablet
content = content.replace("await capture_scroll_percent(page_tab, 43, 'tablet')", "await capture_scroll_percent(page_tab, 37, 'tablet')")
content = content.replace("await capture_scroll_percent(page_tab, 88, 'tablet')", "await capture_scroll_percent(page_tab, 90, 'tablet')")

# Add cards capturing for mobile
cards_qa = """
        # Cards
        print("Capturing Mobile Cards")
        await page_mobile.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.95)")
        await page_mobile.wait_for_timeout(1500)
        await page_mobile.screenshot(path='assets/qa_mobile_cards_1.png')
"""

content = content.replace("print(\"Mobile Overflow X:\", overflow_x)", "print(\"Mobile Overflow X:\", overflow_x)\n" + cards_qa)

with open('qa_phase1b.py', 'w', encoding='utf-8') as f:
    f.write(content)

print("Created qa_phase1b.py")
