"""Build the self-contained installer and bookmark URL using only Python's standard library."""
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parents[1]
code = (ROOT / 'src/bookmarklet.js').read_text().strip()
bookmark = 'javascript:' + code
page = (ROOT / 'src/installer.template.html').read_text()
assert page.count('{{BOOKMARKLET}}') == 2
page = page.replace('{{BOOKMARKLET}}', escape(bookmark, quote=True))
(ROOT / 'index.html').write_text(page)
(ROOT / 'spaces-audio-mixer-installer-v19.html').write_text(page)
(ROOT / 'bookmarklet.txt').write_text(bookmark + '\n')
shortcut_template = (ROOT / 'src/shortcut.template.js').read_text()
assert shortcut_template.count('{{MIXER_CODE}}') == 1
shortcut = shortcut_template.replace('{{MIXER_CODE}}', code)
test = (ROOT / 'src/shortcut-test.js').read_text()
(ROOT / 'shortcuts').mkdir(exist_ok=True)
(ROOT / 'shortcuts/spaces-audio-mixer.js').write_text(shortcut)
(ROOT / 'shortcuts/safari-test.js').write_text(test)
ipad = (ROOT / 'src/ipad.template.html').read_text()
assert ipad.count('{{SHORTCUT_CODE}}') == 1
assert ipad.count('{{TEST_CODE}}') == 1
ipad = ipad.replace('{{SHORTCUT_CODE}}', escape(shortcut, quote=True))
ipad = ipad.replace('{{TEST_CODE}}', escape(test, quote=True))
(ROOT / 'ipad.html').write_text(ipad)
print('Built desktop installer, bookmark URL, iPad setup page, and Shortcuts scripts')
