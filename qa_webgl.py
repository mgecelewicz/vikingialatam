import asyncio
from playwright.async_api import async_playwright
import time
import os

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        context = await browser.new_context(viewport={'width': 390, 'height': 844}, user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)")
        page = await context.new_page()
        
        errors = []
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        
        await page.goto("http://127.0.0.1:8000/index.html", wait_until="domcontentloaded")
        
        # Bypass locks
        await page.evaluate("document.getElementById('viking-lock-screen').style.display = 'none'")
        await page.evaluate("document.getElementById('loader').style.display = 'none'")
        await page.wait_for_timeout(1000)
        
        scrollable_height = await page.evaluate("document.getElementById('mobile-scroll-container').offsetHeight - window.innerHeight")
        
        # Helper to set progress
        async def set_prog(prog, name):
            await page.evaluate(f"window.scrollTo(0, {prog * scrollable_height})")
            await page.wait_for_timeout(500)
            await page.screenshot(path=f"assets/qa_webgl_{name}.png")
            
        print("Taking screenshots...")
        await set_prog(0, "0_inicio")
        await set_prog(0.10, "10_glitch")
        await set_prog(0.20, "20_ojos")
        await set_prog(0.35, "35_desintegracion")
        await set_prog(0.40, "40_desintegracion")
        await set_prog(0.50, "50_desintegracion")
        await set_prog(0.60, "60_logo")
        await set_prog(0.85, "85_linea")
        await set_prog(0.95, "95_card1")
        
        print("Console Errors:", errors)
        
        # Overflow check
        overflow = await page.evaluate("document.body.scrollWidth > window.innerWidth")
        print("Overflow detected:", overflow)
        
        await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
