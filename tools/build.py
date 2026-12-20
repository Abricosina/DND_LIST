"""Build offline editions from the ordered classic scripts and styles in index.html."""
import base64
import io
import json
import os
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

os.chdir(Path(__file__).resolve().parents[1])
OUT = Path('dist')
OUT.mkdir(exist_ok=True)


def portrait(match, lite):
    path = Path(match[0])
    data = path.read_bytes()
    fmt = path.suffix[1:]
    if lite:
        from PIL import Image
        with Image.open(path) as image:
            image.thumbnail((360, 480), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            image.save(buf, 'WEBP', quality=68)
            if buf.tell() < len(data):
                data, fmt = buf.getvalue(), 'webp'
    return f'data:image/{fmt};base64,' + base64.b64encode(data).decode('ascii')


def runtime_style(match):
    css = Path(match[3]).read_text(encoding='utf8')
    return ("createElement('style')" + match[1] + match[2] + '.textContent='
            + json.dumps(css, ensure_ascii=False).replace('</', r'<\/'))


def script(match):
    code = Path(match[2]).read_text(encoding='utf8')
    code = re.sub(r"createElement\('link'\)(.{0,160}?)(\w+)\.rel='stylesheet';\2\.href='(css/[^']+)'",
                  runtime_style, code, flags=re.S)
    if "createElement('link')" in code or '</script' in code.lower():
        raise ValueError(match[2])
    return f'<script{match[1]}>{code}</script>'


def style(match):
    css = Path(match[2]).read_text(encoding='utf8')
    return f'<style{match[1]}>{css}</style>'


html = Path('index.html').read_text(encoding='utf8')
html = re.sub(r'<link([^>]*) rel="stylesheet" href="(css/[^"]+)">', style, html)
html = re.sub(r'<script([^>]*) src="(js/[^"]+)"></script>', script, html)
for edition in ('Full', 'Lite'):
    page = re.sub(r'images/races/[\w.-]+\.(?:webp|jpeg)', lambda m: portrait(m, edition == 'Lite'), html)
    target = OUT / f'DND-{edition}.html'
    target.write_bytes(page.encode())
    print(target, target.stat().st_size)
    if edition == 'Full':
        with ZipFile(OUT / 'DND-Phone.zip', 'w', ZIP_DEFLATED) as archive:
            archive.write(target, target.name)
