from pathlib import Path
import json,html,re,hashlib,posixpath
R=Path(__file__).resolve().parents[1]
def build_ceremony_pages(root):
 data=json.loads((root/'web/ceremony-records.json').read_text())
 css_version=hashlib.sha256((root/'web/dist/styles.css').read_bytes()).hexdigest()[:16]
 esc=lambda x:html.escape(str(x),quote=True)
 groups=[('program','예배 순서'),('messages','축하 메시지'),('declaration','선포와 격려'),('commitment','헌약과 기도'),('faculty','교수진 소개'),('network','연간 보고·네트워크')]
 for c in data['records']:
  sections=''
  for key,title in groups:
   selected=[s for s in c['sections'] if s['category']==key]
   if not selected:continue
   sections+=f'<section class="ceremony-group" id="{key}"><h2>{title}</h2>'
   for s in selected:
    source=esc(s.get('sourceDocument',c['sourceName']))+(' · 원본 PDF '+str(s['sourcePage'])+'쪽 '+s.get('side','') if s.get('sourcePage') else '')
    sections+=f'<article class="ceremony-text"><h3 style="padding:20px">{esc(s["title"])}</h3><div class="ceremony-prose">'+''.join('<p>'+esc(p)+'</p>' for p in s['paragraphs'])+f'<p class="ceremony-citation">출처: {source}</p></div></article>'
   sections+='</section>'
  toc=' · '.join(f'<a href="#{k}">{t}</a>' for k,t in groups if any(s['category']==k for s in c['sections']))
  sections=f'<nav aria-label="본문 목차" class="notice">{toc}</nav>'+sections
  if c.get('originalPages'):
   original='<section class="original-intro"><h2>사진과 글꼴을 그대로 보는 원본 순서지</h2><p>개인정보를 제외한 공개용 순서지입니다. 이미지를 누르면 크게 볼 수 있습니다.</p></section><div class="original-pages original-pages-static">'
   for page in c['originalPages']:
    image_path=page['file'].removeprefix('ceremonies/')
    original+=f'<figure class="program-page"><figcaption><div><span class="program-number">{page["page"]:02}</span><strong>{esc(page["title"])}</strong></div><a href="{c["id"]}.pdf#page={page["page"]}">PDF로 보기</a></figcaption><a class="program-image" href="{image_path}" target="_blank" rel="noopener noreferrer"><img src="{image_path}" width="{page["width"]}" height="{page["height"]}" loading="lazy" alt="{esc(c["title"])} 순서지 {page["page"]}: {esc(page["title"])}"></a></figure>'
   original+='</div>'
   sections=original+'<details class="original-text-fallback"><summary>검색·복사를 위한 텍스트 본문 읽기</summary>'+sections+'</details>'
  if c['photos']:
   gallery='<section class="ceremony-photos"><h2>예배 현장</h2><p class="results-note">사진을 누르면 전체 크기로 볼 수 있습니다.</p><div class="gallery photo-gallery">'
   for p in c['photos']:
    src=esc(posixpath.relpath(p['file'],'ceremonies'))
    note='<small>'+esc(p['note'])+'</small>' if p.get('note') else ''
    gallery+=f'<figure><a href="{src}" target="_blank" rel="noopener noreferrer" aria-label="{esc(p["caption"])} · 사진 크게 보기"><img loading="lazy" src="{src}" alt="{esc(p["caption"])}"></a><figcaption>{esc(p["caption"])} · SaGA 제공{note}</figcaption></figure>'
   sections=gallery+'</div></section>'+sections
  body=f'<p><a href="../#/events">← 입학·졸업 기록관</a> · <a href="../#/event/{c["id"]}">연결 자료와 인물 보기</a></p><div class="eyebrow">SARANG GLOBAL ACADEMY</div><h1>{esc(c["title"])}</h1><p>{c["date"]} {c["time"]} · {esc(c["venue"])} · {c["countLabel"]} {c["count"]}명</p><p>말씀: {esc(c["sermon"])} · {esc(c["scripture"])}</p><p>설교 제목과 성경 본문은 순서지 기준이며, 설교 전문은 포함하지 않습니다.</p>'+sections
  body+=f'<section class="ceremony-group"><h2>공개용 자료</h2><p><a class="btn primary" href="{c["id"]}.pdf">공개용 순서지 PDF</a></p><p>개인 연락처·차량번호·내부 운영명단, 학생 전체 명단·사진 및 후원 명단은 제외했습니다. 직함과 소속은 행사 당시 기준입니다.</p>'

  if c['videos']:body+='<h2>외부 공개 영상</h2>'+''.join(f'<p><a href="{esc(v["url"])}" target="_blank" rel="noopener noreferrer">{esc(v["title"])}</a></p>' for v in c['videos'])
  body+='</section>'
  doc=f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(c["title"])} | 사랑글로벌아카데미</title><meta name="description" content="{esc(c["desc"])}"><link rel="stylesheet" href="../styles.css?v={css_version}"></head><body><main class="wrap section article-content" style="max-width:{1200 if c.get('originalPages') else 900}px">{body}</main></body></html>\n'
  (root/'web/dist/ceremonies'/f'{c["id"]}.html').write_text(doc)
if __name__=='__main__':build_ceremony_pages(R)
