import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        
        # Desktop
        page_d = await browser.new_page(viewport={"width": 1440, "height": 900})
        await page_d.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await page_d.evaluate('sessionStorage.setItem("viking_unlocked", "true"); location.reload();')
        await asyncio.sleep(2)
        await page_d.screenshot(path="screenshot_desktop_initial.png")
        await page_d.close()
        
        # Mobile
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        await page_m.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await page_m.evaluate('sessionStorage.setItem("viking_unlocked", "true"); location.reload();')
        await asyncio.sleep(2)
        await page_m.screenshot(path="screenshot_mobile_initial.png")
        await page_m.close()
        
        await browser.close()

asyncio.run(main())
