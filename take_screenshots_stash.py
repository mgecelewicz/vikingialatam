import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        
        # Desktop
        page_d = await browser.new_page(viewport={"width": 1920, "height": 1080})
        await page_d.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await asyncio.sleep(2)
        await page_d.screenshot(path="screenshot_desktop_hero_stash.png")
        
        await page_d.evaluate("window.scrollTo(0, 5000)")
        await asyncio.sleep(1)
        await page_d.screenshot(path="screenshot_desktop_portfolio_stash.png")
        await page_d.close()
        
        # Mobile
        page_m = await browser.new_page(viewport={"width": 393, "height": 852}, is_mobile=True, has_touch=True)
        await page_m.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        await asyncio.sleep(2)
        await page_m.screenshot(path="screenshot_mobile_hero_stash.png")
        
        await page_m.evaluate("window.scrollTo(0, 5000)")
        await asyncio.sleep(1)
        await page_m.screenshot(path="screenshot_mobile_portfolio_stash.png")
        await page_m.close()
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
