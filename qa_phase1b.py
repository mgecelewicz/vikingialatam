import asyncio
from playwright.async_api import async_playwright
import json

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        
        print("=== 1. MOBILE (390x844) ===")
        context_mobile = await browser.new_context(viewport={'width': 390, 'height': 844}, user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)")
        page_mobile = await context_mobile.new_page()
        
        errors_mobile = []
        page_mobile.on("console", lambda msg: errors_mobile.append(msg.text) if msg.type == "error" else None)
        
        await page_mobile.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        await page_mobile.evaluate("document.getElementById('viking-lock-screen').style.display = 'none'")
        await page_mobile.evaluate("document.getElementById('loader').style.display = 'none'")
        await page_mobile.wait_for_timeout(500)
        
        scroll_container = await page_mobile.query_selector("#mobile-scroll-container")
        box = await scroll_container.bounding_box()
        h = await page_mobile.evaluate("document.getElementById('mobile-scroll-container').offsetHeight")
        win_h = await page_mobile.evaluate("window.innerHeight")
        scrollable_height = h - win_h
        
        progress_points = [0, 0.16, 0.27, 0.43, 0.58, 0.75, 0.88, 0.98]
        for p_val in progress_points:
            target_y = int(box['y'] + (scrollable_height * p_val))
            await page_mobile.evaluate(f"window.scrollTo(0, {target_y})")
            await page_mobile.wait_for_timeout(300)
            await page_mobile.screenshot(path=f"assets/qa_mobile_{int(p_val*100)}.png")
            print(f"Mobile {int(p_val*100)}% captured.")
            
        overflow_w = await page_mobile.evaluate("document.documentElement.scrollWidth > window.innerWidth")
        print(f"Mobile Overflow X: {overflow_w}")
        
        # Cards
        # Asset size check
        import os
        size_kb = os.path.getsize('assets/mobile-hero-viking-hq.webp') / 1024
        print(f"Asset size: {size_kb:.1f} KB")
        await page_mobile.wait_for_timeout(1000)
        width = await page_mobile.evaluate("document.getElementById('mobile-layer-digi').naturalWidth")
        print(f"Asset width: {width}px")
        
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
        
        await context_mobile.close()
        
        print("\n=== 2. TABLET (768x1024) ===")
        context_tab = await browser.new_context(viewport={'width': 768, 'height': 1024}, user_agent="Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X)")
        page_tab = await context_tab.new_page()
        await page_tab.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        await page_tab.evaluate("document.getElementById('viking-lock-screen').style.display = 'none'")
        await page_tab.evaluate("document.getElementById('loader').style.display = 'none'")
        await page_tab.wait_for_timeout(500)
        
        scroll_container = await page_tab.query_selector("#mobile-scroll-container")
        box = await scroll_container.bounding_box()
        h = await page_tab.evaluate("document.getElementById('mobile-scroll-container').offsetHeight")
        win_h = await page_tab.evaluate("window.innerHeight")
        scrollable_height = h - win_h
        
        for p_val in [0, 0.43, 0.88]:
            target_y = int(box['y'] + (scrollable_height * p_val))
            await page_tab.evaluate(f"window.scrollTo(0, {target_y})")
            await page_tab.wait_for_timeout(300)
            await page_tab.screenshot(path=f"assets/qa_tablet_{int(p_val*100)}.png")
            print(f"Tablet {int(p_val*100)}% captured.")
            
        await context_tab.close()
        
        print("\n=== 3. DESKTOP (1440x900) ===")
        context_desk = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page_desk = await context_desk.new_page()
        await page_desk.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        await page_desk.evaluate("document.getElementById('viking-lock-screen').style.display = 'none'")
        await page_desk.evaluate("document.getElementById('loader').style.display = 'none'")
        await page_desk.wait_for_timeout(500)
        
        await page_desk.screenshot(path="assets/qa_desktop_0.png")
        print("Desktop 0px captured.")
        
        await page_desk.evaluate("window.scrollTo(0, 1100)")
        await page_desk.wait_for_timeout(500)
        await page_desk.screenshot(path="assets/qa_desktop_1100.png")
        print("Desktop 1100px captured.")
        
        mobile_display = await page_desk.evaluate("window.getComputedStyle(document.getElementById('mobile-scroll-container')).display")
        post_ui_display = await page_desk.evaluate("window.getComputedStyle(document.getElementById('post-hero-ui')).display")
        video_ready = await page_desk.evaluate("document.getElementById('hero-video').readyState")
        
        print(f"Desktop mobile-container display: {mobile_display}")
        print(f"Desktop post-hero-ui display: {post_ui_display}")
        print(f"Desktop video readyState: {video_ready}")
        
        await context_desk.close()
        await browser.close()
        
        print("\n=== ERRORS ===")
        print(errors_mobile)

if __name__ == "__main__":
    asyncio.run(main())
