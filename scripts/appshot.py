# Dev-only: screenshot real app pages via app-harness.html. Usage: python3 scripts/appshot.py <path> <width> <out.png> [scheme] [extra-query] [fullpage 1/0]
import sys, urllib.parse
from playwright.sync_api import sync_playwright
path, width, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
scheme = sys.argv[4] if len(sys.argv) > 4 else 'light'
extra = sys.argv[5] if len(sys.argv) > 5 else ''
full = (sys.argv[6] if len(sys.argv) > 6 else '1') == '1'
click = sys.argv[7] if len(sys.argv) > 7 else ''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': width, 'height': 844 if width < 600 else 900}, color_scheme=scheme, device_scale_factor=2 if width < 600 else 1)
    errs = []
    pg.on('console', lambda m: errs.append(m.text[:160]) if m.type == 'error' else None)
    pg.goto(f'http://localhost:5199/src/dev/app-harness.html?path={urllib.parse.quote(path)}{extra}')
    pg.wait_for_timeout(1200)
    if click:
        pg.locator(click).first.click(); pg.wait_for_timeout(700)
    pg.screenshot(path=out, full_page=full)
    print('errors:', [e for e in errs if 'Supabase' not in e][:4])
    b.close()
