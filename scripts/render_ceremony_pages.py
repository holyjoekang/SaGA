"""Render reviewed public ceremony PDFs faithfully; never read private originals.
Run manually after PDF review: python3 scripts/render_ceremony_pages.py
Optional positional ceremony IDs limit regeneration to those records.
Dependencies: PyMuPDF and Pillow. The normal site build uses the checked-in images.
"""
from pathlib import Path
import argparse,concurrent.futures,hashlib,json
import fitz
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'web/dist'
SOURCE=ROOT/'web/ceremony-records.json'
SCALE=1.8

def render(record):
 pdf=record['pdf'];file=DIST/pdf['file']
 assert hashlib.sha256(file.read_bytes()).hexdigest()==pdf['sha256'],record['id']
 folder=DIST/'ceremonies'/record['id']/'pages';folder.mkdir(parents=True,exist_ok=True)
 pages=[]
 with fitz.open(file) as doc:
  for i,page in enumerate(doc):
   pix=page.get_pixmap(matrix=fitz.Matrix(SCALE,SCALE),alpha=False)
   filename=f'page-{i+1:02}.{pdf["sha256"][:10]}.webp';out=folder/filename
   img=Image.frombytes('RGB',(pix.width,pix.height),pix.samples)
   img.save(out,'WEBP',lossless=True,method=4)
   # Lossless format conversion preserves every rendered RGB pixel.
   assert Image.open(out).convert('RGB').tobytes()==img.tobytes()
   titles=list(dict.fromkeys(s['title'] for s in record['sections'] if s.get('pdfPage')==i+1))
   title=record.get('originalPageTitles',{}).get(str(i+1)) or (' · '.join(titles) if titles else '표지' if i==0 else '비전과 목차')
   pages.append(dict(file=out.relative_to(DIST).as_posix(),page=i+1,sourcePage=pdf['sourcePages'][i],title=title,width=pix.width,height=pix.height,sha256=hashlib.sha256(out.read_bytes()).hexdigest()))
 print(record['id'],len(pages),'pages',flush=True)
 return record['id'],pages

def main():
 data=json.loads(SOURCE.read_text())
 parser=argparse.ArgumentParser(description=__doc__)
 parser.add_argument('ids',nargs='*',help='Ceremony IDs; defaults to all public PDFs')
 args=parser.parse_args()
 unknown=set(args.ids)-{c['id'] for c in data['records']}
 if unknown:parser.error('Unknown ceremony IDs: '+', '.join(sorted(unknown)))
 selected=[c for c in data['records'] if not args.ids or c['id'] in args.ids]
 with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
  rendered=dict(executor.map(render,selected))
 for c in data['records']:
  if c['id'] in rendered:
   c['originalPages']=rendered[c['id']]
   c['originalRendering']={'source':'reviewed public PDF','format':'lossless WebP','scale':SCALE,'sourcePdfSha256':c['pdf']['sha256']}
 SOURCE.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
 print('Rendered',sum(map(len,rendered.values())),'public PDF pages with pixel equality verified.')
if __name__=='__main__':main()
