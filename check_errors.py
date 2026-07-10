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
        browser = await p.chromium.launch()
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        
        page_m.on("pageerror", lambda err: print(f"PAGE ERROR: {err}"))
        page_m.on("console", lambda msg: print(f"LOG [{msg.type}]: {msg.text}"))
        
        await page_m.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await unlock_page(page_m)
        
        scroll_y = 700
        await page_m.evaluate(f'window.scrollTo(0, {scroll_y})')
        await asyncio.sleep(1)
        
        await page_m.close()
        await browser.close()

asyncio.run(main())
