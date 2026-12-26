#!/usr/bin/env python3
"""Builds the homepage "Stories of India" section from data/comics.js.

Run from the site folder after adding a comic:  python3 tools/build-stories.py
Needs: node, pdftoppm (poppler-utils), Pillow.
Makes images/comic-pages/<id>-1..5.webp (pages readers can flip through),
<id>-s.webp (small cover), and rewrites the covers row and counts in index.html.
"""
import glob, html, json, os, re, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageEnhance, ImageFilter

OUT, W, PREVIEW = "images/comic-pages", 640, 5
# Panel colour for each comic, picked by eye from its cover. Dark enough for white text.
COLOUR = {
    "birds-of-india": "#07413f", "swami-vivekananda": "#163a5c",
    "wild-kingdom": "#12382f", "bapu": "#5a1c12", "rani-lakshmibai": "#1f2f6b", "festivals-traveller": "#5a0f1e",
    "shivaji": "#5b2609", "sardar-patel": "#0f3f5e", "aryabhata": "#16224f", "chanakya": "#1b4552",
    "charaka": "#24401a", "sushruta": "#3b2a52", "hanuman": "#123a6e", "maa-durga": "#5c1030",
    "life-of-buddha": "#2c3f14", "mauryas": "#4a3210", "guptas": "#2f3b2a", "krishna": "#0b4350",
    "ganesha": "#1c3f66", "vishnu": "#2a2a6a", "diwali": "#3c1650", "mahabharata": "#1b2c44",
    "festivals-of-india": "#4a1c4e", "kashi": "#261c56",
}


def fit(im, w, h):
    r = im.width / im.height
    if r > w / h * 1.12:  # a much wider cover: keep it whole and extend it with its own blurred art
        bg = im.resize((round(h * r), h))
        x = (bg.width - w) // 2
        bg = ImageEnhance.Brightness(bg.crop((x, 0, x + w, h)).filter(ImageFilter.GaussianBlur(28))).enhance(.7)
        top = im.resize((w, round(w / r)), Image.LANCZOS)
        bg.paste(top, (0, (h - top.height) // 2))
        return bg
    k = max(w / im.width, h / im.height)
    im = im.resize((max(w, round(im.width * k)), max(h, round(im.height * k))), Image.LANCZOS)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def pages(c):
    i = c["id"]
    n = min(PREVIEW, c["pages"])
    n -= 1 - n % 2  # an odd number, so the book always opens to full spreads
    have = [f"{OUT}/{i}-{k}.webp" for k in range(1, n + 1)] + [f"{OUT}/{i}-s.webp"]
    if not all(os.path.exists(f) and os.path.getmtime(f) >= os.path.getmtime(c["pdf"]) for f in have):
        with tempfile.TemporaryDirectory() as t:
            subprocess.run(["pdftoppm", "-l", str(n), "-scale-to-x", str(W), "-scale-to-y", "-1", "-png", c["pdf"], t + "/p"],
                           check=True, stderr=subprocess.DEVNULL)
            ims = [Image.open(f).convert("RGB") for f in sorted(glob.glob(t + "/p-*.png"))]
            h = round(W * ims[1].height / ims[1].width)
            for k, im in enumerate(ims, 1):
                im = fit(im, W, h)
                im.save(f"{OUT}/{i}-{k}.webp", quality=58, method=6)
                if k == 1:
                    im.resize((132, round(132 * h / W)), Image.LANCZOS).save(f"{OUT}/{i}-s.webp", quality=74, method=6)
    w, h = Image.open(f"{OUT}/{i}-1.webp").size
    return n, round(h / w, 4)


def main():
    os.makedirs(OUT, exist_ok=True)
    js = 'global.window={};require("./data/comics.js");console.log(JSON.stringify(window.LYAMII_COMICS))'
    comics = json.loads(subprocess.check_output(["node", "-e", js]))
    with ProcessPoolExecutor() as ex:
        info = list(ex.map(pages, comics))
    e = lambda s: html.escape(s, quote=True).replace("&#x27;", "'")
    rows = []
    for c, (n, r) in zip(comics, info):
        rows.append(
            f'<li><a href="{c["pdf"]}" target="_blank" rel="noopener" data-id="{c["id"]}" data-t="{e(c["title"])}" data-c="{e(c["cat"])}" '
            f'data-p="{c["pages"]}" data-n="{n}" data-r="{r}" data-k="{COLOUR.get(c["id"], "#1b2c44")}">'
            f'<img src="{OUT}/{c["id"]}-s.webp" alt="{e(c["title"])}" width="132" height="{round(132 * r)}" loading="lazy" decoding="async" draggable="false"></a></li>')
    s = open("index.html", encoding="utf-8", newline="").read()
    s, a = re.subn(r'(<ul class="st-rail"[^>]*>).*?(</ul>)', lambda m: m[1] + "".join(rows) + m[2], s, flags=re.S)
    s, b = re.subn(r"\d+ illustrated comics, \d+ pages in all", f"{len(comics)} illustrated comics, {sum(c['pages'] for c in comics)} pages in all", s)
    s, d = re.subn(r"Browse all \d+ comics", f"Browse all {len(comics)} comics", s)
    # the first comic is also written into the page itself, so it shows before the script runs
    c, (n, r) = comics[0], info[0]
    name, _, rest = c["title"].partition(":")
    s, f = re.subn(r'aria-label="[^"]*"><img src="[^"]*" alt="" width="640" height="\d+"',
                   lambda m: f'aria-label="{e(c["title"])} comic, Cover"><img src="{OUT}/{c["id"]}-1.webp" alt="" width="640" height="{round(640 * r)}"', s)
    s, g = re.subn(r'(<div class="st-name"[^>]*>).*?</div>',
                   lambda m: f'{m[1]}<b>{e(name)}</b><span>{e(rest.strip())}</span><small>{e(c["cat"])}, {c["pages"]} pages</small></div>', s, flags=re.S)
    s, h = re.subn(r'(st-read" href=")[^"]*', lambda m: m[1] + c["pdf"], s)
    s, k = re.subn(r'<div class="st"[^>]*id="stories"[^>]*>', f'<div class="st" id="stories" style="background-color:{COLOUR.get(c["id"], "#1b2c44")}">', s)
    assert a == b == d == f == g == h == k == 1, (a, b, d, f, g, h, k)
    open("index.html", "w", encoding="utf-8", newline="").write(s)
    print(len(comics), "comics written")


if __name__ == "__main__":
    main()
