from os import environ

from playwright.sync_api import expect, sync_playwright


BASE_URL = environ.get("APP_URL", "http://localhost:3000").rstrip("/")


def verify_conversion_and_language(page):
    page.goto(f"{BASE_URL}/")
    expect(page).to_have_url(f"{BASE_URL}/code-to-class")
    expect(page.get_by_role("heading", name="Color Converter")).to_be_visible()

    hex_field = page.get_by_role("textbox", name="HEX Code")
    rgb_field = page.get_by_role("textbox", name="RGB Values")
    oklch_field = page.get_by_role("textbox", name="OKLCH")
    hex_field.fill("#F00")
    expect(hex_field).to_have_value("#F00")
    expect(rgb_field).to_have_value("255, 0, 0")
    expect(oklch_field).to_have_value("oklch(62.80% 0.258 29.23)")
    expect(page.get_by_role("heading", name="Input Color")).to_have_count(0)
    expect(page.get_by_text("Closest Matches")).to_be_visible()

    hex_field.fill("#F")
    expect(page.get_by_text("Closest Matches")).to_have_count(0)
    rgb_field.fill("0, 0, 255")
    expect(hex_field).to_have_value("#0000ff")
    expect(page.get_by_text("Closest Matches")).to_be_visible()

    page.get_by_role("link", name="Class to Code").click()
    expect(page).to_have_url(f"{BASE_URL}/class-to-code")
    page.get_by_title("Switch Language").click()
    expect(page.get_by_role("heading", name="色彩轉換器")).to_be_visible()


def search_for_green(page):
    page.goto(f"{BASE_URL}/class-to-code")
    search = page.get_by_role("textbox", name="Enter Tailwind Class")
    search.fill("bg-")
    expect(page.get_by_text("No matching colors found for")).to_be_visible()
    expect(page.get_by_role("heading", name="Suggestions")).to_have_count(0)

    search.fill("  BG-GREEN-500  ")
    expect(page.get_by_role("heading", name="Exact Match")).to_be_visible()
    expect(page.get_by_role("heading", name="green-500")).to_be_visible()
    expect(page.get_by_role("img", name="Color preview: #22c55e")).to_be_visible()


def verify_clipboard_success(page):
    search_for_green(page)
    page.get_by_role("button", name="Copy #22c55e", exact=True).click()
    expect(page.get_by_role("status")).to_have_text("Copied")
    assert page.evaluate("navigator.clipboard.readText()") == "#22c55e"


def verify_repeat_copy(page):
    page.add_init_script("""
        window.pendingCopies = [];
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: (text) => new Promise((resolve, reject) => {
                    window.pendingCopies.push({ text, resolve, reject });
                })
            }
        });
    """)
    search_for_green(page)
    status = page.get_by_role("status")
    page.get_by_role("button", name="Copy #22c55e", exact=True).click()
    page.get_by_role("button", name="Copy green-500", exact=True).click()
    expect(status).to_be_empty()
    assert page.evaluate("window.pendingCopies.map(({ text }) => text)") == [
        "#22c55e", "green-500"
    ]
    page.evaluate("window.pendingCopies[1].resolve()")
    expect(status).to_have_text("Copied")
    page.evaluate("window.pendingCopies[0].reject(new Error('Obsolete write'))")
    expect(status).to_have_text("Copied")
    expect(status).to_be_empty()


def verify_clipboard_denied(page):
    page.add_init_script("""
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError'))
            }
        });
    """)
    search_for_green(page)
    page.get_by_role("button", name="Copy #22c55e", exact=True).click()
    expect(page.get_by_role("status")).to_have_text("Copy failed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            with browser.new_context(locale="en-US") as context:
                verify_conversion_and_language(context.new_page())
            with browser.new_context(
                locale="en-US", permissions=["clipboard-read", "clipboard-write"]
            ) as context:
                verify_clipboard_success(context.new_page())
            with browser.new_context(locale="en-US") as context:
                verify_clipboard_denied(context.new_page())
            with browser.new_context(locale="en-US") as context:
                verify_repeat_copy(context.new_page())
        finally:
            browser.close()
    print("Passed conversion, language, search, and clipboard verification")
