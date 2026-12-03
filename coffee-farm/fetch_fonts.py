# fetch the three self-hosted OFL fonts (Google Fonts), the Thai ones cut to the characters used in film.js
import re, subprocess, urllib.parse, pathlib, sys
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'
src = pathlib.Path('film.js').read_text(encoding='utf8')
thai = ''.join(sorted({c for c in src if 0x0E00 <= ord(c) <= 0x0E7F})) + ' 0123456789/.,()·…?'
fams = [f'family=Noto+Serif+Thai:wght@400&text={urllib.parse.quote(thai)}', f'family=Mali:wght@500&text={urllib.parse.quote(thai)}', 'family=IBM+Plex+Mono:wght@400']
pathlib.Path('fonts').mkdir(exist_ok=True)
css_all, n = '', 0
def get(url, out=None):
    r = subprocess.run(['curl', '-sS', '-f', '-L', '-m', '60', '-A', UA, url] + (['-o', out] if out else []), capture_output=True)
    if r.returncode: sys.exit(f'{url}: {r.stderr.decode()}')
    return r.stdout.decode() if not out else None
for f in fams:
    css = get(f'https://fonts.googleapis.com/css2?{f}&display=block')
    for u in dict.fromkeys(re.findall(r'https://[^)]+', css)):
        name = f'fonts/f{n}.woff2'; n += 1; get(u, name); css = css.replace(u, name)
    css_all += css
pathlib.Path('fonts.css').write_text(css_all)
print('font files', n, 'thai chars', len(thai))
