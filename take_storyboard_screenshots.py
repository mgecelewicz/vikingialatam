import asyncio
from playwright.async_api import async_playwright

async def unlock_page(page):
    try:
        await page.wait_for_selector('#viking-lock-input', state='visible', timeout=5000)
        await page.fill('#viking-lock-input', 'VIKINGIA-V1')
        await page.click('#viking-lock-btn')
        await asyncio.sleep(2)
    except Exception as e:
        print(f"Unlock error: {e}")

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        
        # Mobile 393x852
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        await page_m.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded", timeout=60000)
        await unlock_page(page_m)
        
        # Wait a bit for initialization
        await asyncio.sleep(2)
        
        # Check if mobile container is visible
        is_visible = await page_m.evaluate('document.getElementById("mobile-scroll-container").style.display !== "none"')
        print(f"Mobile container visible: {is_visible}")
        
        rect = await page_m.evaluate('document.getElementById("mobile-scroll-container").getBoundingClientRect()')
        if rect:
            scroll_dist = rect['height'] - 852
            percentages = [0, 0.05, 0.25, 0.35, 0.50, 0.65, 0.78, 0.88, 1.0]
            for i, perc in enumerate(percentages):
                scroll_y = int(scroll_dist * perc)
                await page_m.evaluate(f'window.scrollTo(0, {scroll_y})')
                # Force layout and wait
                await page_m.evaluate('() => new Promise(resolve => requestAnimationFrame(resolve))')
                await asyncio.sleep(1.5)
                
                # Check scrollY
                actual_scroll = await page_m.evaluate('window.scrollY')
                print(f"Target scroll: {scroll_y}, Actual scroll: {actual_scroll}")
                
                await page_m.screenshot(path=f"assets/screenshot_mobile_state_{i+1}.png")
        
        await page_m.close()
        await browser.close()

asyncio.run(main())
