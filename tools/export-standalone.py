#!/usr/bin/env python3
"""Export plus.html (the Royal page) as ONE self-contained HTML file for previewing or sharing.
CSS, JS and images are embedded (images resized to 1200px, JPEG). Run from the site folder:
    python3 tools/export-standalone.py
Writes preview/lyamii-royal-standalone.html. Needs Pillow (pip install pillow). Not for upload to the site."""
import base64, io, os, re, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
html = open('plus.html', encoding='utf-8').read()

cache = {}
def data_uri(path):
    if path in cache:
        return cache[path]
    im = Image.open(path)
    if path.endswith('.png'):
        im.thumbnail((400, 400))
        buf = io.BytesIO(); im.save(buf, 'PNG', optimize=True); mime = 'image/png'
    else:
        im = im.convert('RGB'); im.thumbnail((1200, 1200))
        buf = io.BytesIO(); im.save(buf, 'JPEG', quality=74, optimize=True, progressive=True); mime = 'image/jpeg'
    cache[path] = f'data:{mime};base64,' + base64.b64encode(buf.getvalue()).decode()
    return cache[path]

# 1. drop the live-site scripts and tags that need the server or other pages
for pat in [r'<script src="site-config\.js[^"]*"></script>\n?', r'<script src="js/(motion|site|translate)\.js[^"]*"></script>\n?',
            r'<link rel="stylesheet" href="css/motion\.css[^"]*">\n?', r'<link rel="canonical"[^>]*>\n?',
            r'<link rel="icon"[^>]*>\n?', r'<link rel="apple-touch-icon"[^>]*>\n?', r'<meta property="og:(url|image)"[^>]*>\n?']:
    html = re.sub(pat, '', html)

# 2. inline css and js
for href in re.findall(r'<link rel="stylesheet" href="(css/[^"?]+)[^"]*">', html):
    html = re.sub(r'<link rel="stylesheet" href="' + re.escape(href) + r'[^"]*">', lambda m: '<style>' + open(href, encoding='utf-8').read() + '</style>', html)
js = open('js/royal-min.js', encoding='utf-8').read()
html = re.sub(r'<script src="js/royal-min\.js[^"]*"></script>', lambda m: '<script>' + js + '</script>', html)

# 3. images: embed every local image once; the hover preview reuses the row photo, so data-img is not needed
html = re.sub(r' data-img="[^"]*"', '', html)
html = re.sub(r'((?:src|href)=")(images/[^"]+)(")', lambda m: m.group(1) + data_uri(m.group(2)) + m.group(3), html)

# 4. links to other pages of the live site become absolute so they still work from a loose file
SITE = 'https://lyamii.in/'
html = re.sub(r'href="((?!https?:|mailto:|tel:|#|data:)[a-z0-9\-/]+\.html)"', lambda m: 'href="' + SITE + m.group(1) + '"', html)

os.makedirs('preview', exist_ok=True)
out = 'preview/lyamii-royal-standalone.html'
open(out, 'w', encoding='utf-8').write(html)
print(f'{out}: {len(html)/1024:.0f} KB, {len(cache)} images embedded')
