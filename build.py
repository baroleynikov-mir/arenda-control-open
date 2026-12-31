"""Generate the English UI and static audit bundle. No runtime translation of user data."""
import json
import re
import sys
from pathlib import Path

words = json.loads(Path("english.txt").read_text())
pattern = re.compile(r'[А-Яа-яЁё][А-Яа-яёЁ0-9 ,.…·%₽№/()«»—–:?!³-]*')

def translate(match):
    original = match[0].rstrip()
    return words[original] + match[0][len(original):]

def emit(path, content):
    if "--check" in sys.argv:
        if Path(path).read_text() != content:
            sys.exit(f"Stale generated file: {path}. Run python3 build.py")
    else:
        Path(path).write_text(content)

for name in ['owner.html','owner.js','portfolio.js','local-store.js','calc.html','calculator.js']:
    src = pattern.sub(translate, Path(name).read_text())
    src = src.replace('lang="ru"', 'lang="en"').replace('?lang=ru','?lang=en')
    src = src.replace('ru-RU','en-US').replace(".replace('.',',')","")
    src = src.replace("+' ,'+", "+'.'+").replace("+','+String", "+'.'+String")
    src = re.sub(r'(src|href)="([\w-]+)\.(js|html)"',r'\1="\2.en.\3"',src)
    src = src.replace('.en.html">EN<','.html">RU<')
    for shared in ('ui', 'metrics'):
        src = src.replace(shared+'.en.js', shared+'.js')
    emit(name.replace('.', '.en.'),src)

emit('audit-browser.js',Path('month.cjs').read_text().split('module.exports=')[0])
