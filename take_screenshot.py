import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1920, "height": 1080})
        await page.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
        
        # Wait for the video to load and animations to be ready
        await asyncio.sleep(2)
        
        # Scroll to the portfolio section
        # The portfolio section triggers when we scroll into wrapper.
        # Let's just scroll down 5000px
        await page.evaluate("window.scrollTo(0, 4500)")
        await asyncio.sleep(1)
        
        # Take a screenshot
        await page.screenshot(path="screenshot.png")
        
        await browser.close()

asyncio.run(main())
