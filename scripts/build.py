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
print('Built index.html, spaces-audio-mixer-installer-v19.html, and bookmarklet.txt')
