import re

with open("qa_phase1b.py", "r", encoding="utf-8") as f:
    c = f.read()

# Reemplazar la sección Cards
old_cards = """
        # Cards
        print("Capturing Mobile Cards")
        await page_mobile.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.95)")
        await page_mobile.wait_for_timeout(1500)
        await page_mobile.screenshot(path='assets/qa_mobile_cards_1.png')
"""

new_cards = """
        # Cards
        print("Capturing Mobile Cards")
        await page_mobile.evaluate("window.scrollTo(0, document.body.scrollHeight * 0.85)")
        await page_mobile.wait_for_timeout(2000)
        await page_mobile.screenshot(path='assets/qa_mobile_cards_1.png')
        
        # Test class and opacity
        card_class = await page_mobile.evaluate("document.querySelector('#portfolio-cards-wrapper .portfolio-card').className")
        card_opacity = await page_mobile.evaluate("window.getComputedStyle(document.querySelector('#portfolio-cards-wrapper .portfolio-card')).opacity")
        print(f"First Card Classes: {card_class}")
        print(f"First Card Opacity: {card_opacity}")
        
        # Probar tap modal
        await page_mobile.evaluate("document.querySelector('#portfolio-cards-wrapper .portfolio-card').click()")
        await page_mobile.wait_for_timeout(1000)
        await page_mobile.screenshot(path='assets/qa_mobile_modal_open.png')
        
        # Cierre modal
        await page_mobile.evaluate("document.getElementById('modal-close-btn').click()")
        await page_mobile.wait_for_timeout(1000)
        await page_mobile.screenshot(path='assets/qa_mobile_modal_closed.png')
"""

if old_cards in c:
    c = c.replace(old_cards, new_cards)
else:
    # If indentation is different, use regex
    c = re.sub(r'# Cards\n.*?await page_mobile\.screenshot.*?qa_mobile_cards_1\.png\'\)', new_cards.strip(), c, flags=re.DOTALL)

with open("qa_phase1b.py", "w", encoding="utf-8") as f:
    f.write(c)
