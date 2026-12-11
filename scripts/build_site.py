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
