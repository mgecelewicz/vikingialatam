import asyncio
from playwright.async_api import async_playwright
import json

async def take_screenshot(browser, name, width, height, is_mobile=False):
    page = await browser.new_page(viewport={"width": width, "height": height}, is_mobile=is_mobile, has_touch=is_mobile)
    errors = []
    page.on("console", lambda msg: errors.append(f"[{msg.type}] {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda exc: errors.append(f"[pageerror] {exc}"))
    
    await page.goto("file:///C:/Users/mgece/Documents/VikingIALatam-Gemini-Site/index.html")
    await page.evaluate('sessionStorage.setItem("viking_unlocked", "true"); location.reload();')
    await asyncio.sleep(3)
    await page.screenshot(path=f"{name}.png")
    
    # Scroll slightly for mobile to trigger the giro sequence
    if is_mobile:
        await page.mouse.wheel(0, 500)
        await asyncio.sleep(1)
        await page.screenshot(path=f"{name}_scrolled.png")
    
    await page.close()
    
    with open(f"{name}_errors.json", "w") as f:
        json.dump(errors, f)

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        
        await take_screenshot(browser, "screenshot_final_393x852", 393, 852, True)
        await take_screenshot(browser, "screenshot_final_412x915", 412, 915, True)
        await take_screenshot(browser, "screenshot_final_820x1180", 820, 1180, True)
        await take_screenshot(browser, "screenshot_final_1440x900", 1440, 900, False)
        
        await browser.close()

asyncio.run(main())
