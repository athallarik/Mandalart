# Dev-only: screenshot harness screens. Usage: python3 scripts/shot.py <screen> <width> <out.png> [query] [scheme]
import sys
from playwright.sync_api import sync_playwright
screen, width, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
query = sys.argv[4] if len(sys.argv) > 4 else ''
scheme = sys.argv[5] if len(sys.argv) > 5 else 'light'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    pg = b.new_page(viewport={'width': width, 'height': 900}, color_scheme=scheme, device_scale_factor=2 if width < 600 else 1)
    errs = []
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    pg.goto(f'http://localhost:5199/harness.html?s={screen}{query}')
    pg.wait_for_timeout(900)
    pg.screenshot(path=out, full_page=True)
    print('console errors:', errs[:5])
    b.close()
