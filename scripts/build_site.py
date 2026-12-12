"""Build the public catalogue. Uses only checked-in, public source metadata."""
import json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
items=json.loads((ROOT/'docs/planning/03-source-catalogue.json').read_text())
annotations=json.loads((ROOT/'web/catalogue-annotations.json').read_text())
for item in items:
    item.update(annotations.get(item['id'],{}))
    item['year']=(re.match(r'(20\d{2})',item['published']) or [None,'미표시'])[1]
    item['courses']=item.get('courses',[])
    item['people']=item.get('people',[])
    item['topics']=item.get('topics',[])
    item['excerpt']=item['excerpt'][:420]
(ROOT/'web/dist/data.json').write_text(json.dumps({'updated':'2026-12-12','items':items},ensure_ascii=False,separators=(',',':'))+'\n')
print(f'Built {len(items)} public source records.')

# Reviewed ceremony text is kept separately from the external-publication catalogue.
import shutil
shutil.copyfile(ROOT/"web/ceremony-records.json",ROOT/"web/dist/ceremonies.json")

from build_ceremony_pages import build_ceremony_pages
build_ceremony_pages(ROOT)
print("Built 12 standalone ceremony HTML pages.")

shutil.copyfile(ROOT/"web/education-records.json",ROOT/"web/dist/education.json")

# Public credits combine official-site assets and reviewed SaGA photographs.
photo_sources=json.loads((ROOT/'web/assets-sources.json').read_text())+json.loads((ROOT/'web/ceremony-photo-sources.json').read_text())
(ROOT/'web/dist/assets-sources.json').write_text(json.dumps(photo_sources,ensure_ascii=False,indent=2)+'\n')

# GitHub Pages caches assets for ten minutes. Change their URLs on every content
# release, including JSON-only edits, so an old app cannot hide newly added events.
import hashlib
dist=ROOT/'web/dist'
release_files=['app.js','styles.css','data.json','ceremonies.json','education.json','assets-sources.json']
release=hashlib.sha256(b'\0'.join((dist/name).read_bytes() for name in release_files)).hexdigest()[:16]
css_version=hashlib.sha256((dist/'styles.css').read_bytes()).hexdigest()[:16]
index=(dist/'index.html').read_text()
index=re.sub(r'<script defer src="app\.js(?:\?v=[a-f0-9]+)?"(?: data-version="[a-f0-9]+")?></script>',f'<script defer src="app.js?v={release}" data-version="{release}"></script>',index)
index=re.sub(r'href="styles\.css(?:\?v=[a-f0-9]+)?"',f'href="styles.css?v={css_version}"',index)
(dist/'index.html').write_text(index)
print(f'Versioned public assets: {release}')
