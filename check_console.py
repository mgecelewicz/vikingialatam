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
        
        # Mobile 393x852
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        
        # Listen to console
        page_m.on("console", lambda msg: print(f"Browser console: {msg.text}"))
        
        await page_m.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await unlock_page(page_m)
        
        await page_m.close()
        await browser.close()

asyncio.run(main())
