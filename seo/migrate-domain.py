#!/usr/bin/env python3
"""Rewrite lyamii.in URLs to the new domain. Email addresses are left alone.
Usage:  python3 seo/migrate-domain.py https://lyamii.com          (dry run)
        python3 seo/migrate-domain.py https://lyamii.com --apply  (writes files)
"""
import re, sys, pathlib
new = sys.argv[1].rstrip('/'); apply_ = '--apply' in sys.argv
assert re.fullmatch(r'https://[a-z0-9.-]+', new), 'give the new origin, e.g. https://lyamii.com'
root = pathlib.Path(__file__).resolve().parent.parent
pat = re.compile(r'https://(?:www\.)?lyamii\.in(?![A-Za-z0-9.-])')   # URLs only; emails have @ before the domain
exts = {'.html', '.js', '.php', '.xml', '.txt', '.json'}
skip = {'.git', 'images', 'comics', 'seo', 'private'}
total = files = 0
for p in root.rglob('*'):
    if not p.is_file() or p.suffix not in exts or skip & set(p.relative_to(root).parts): continue
    s = p.read_text(encoding='utf-8'); n = len(pat.findall(s))
    if n:
        total += n; files += 1
        if apply_: p.write_text(pat.sub(new, s), encoding='utf-8')
print(f"{'rewrote' if apply_ else 'would rewrite'} {total} URLs in {files} files -> {new}")
