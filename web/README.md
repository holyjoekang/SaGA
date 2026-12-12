# SaGA 1차 웹사이트

공식적인 재단형 정보 구조로 공개 출처 185건, 행사 13개(예배 본문 12개), 인물 3명과 기관 3곳을 연결하는 정적 사이트다. 검토한 예배 자료의 공개용 파생 본문·PDF·사진을 제공한다. 내부 원본 전체·회원 세션·신청 정보는 포함하지 않는다.

## 소스

- `dist/index.html`: 공통 헤더, 탐색 메뉴, 본문, 푸터.
- `dist/styles.css`: 교육기관형 디자인, 반응형 레이아웃, 접근성 포커스.
- `dist/app.js`: 홈·자료목록·상세·행사·인물·기관·소개·교육과정·출처 페이지와 URL 기반 탐색.
- `catalogue-annotations.json`: 공개 자료 ID별 과정·인물·주제 연결. 본문 언급이 곧 강사·저자 관계는 아니다.
- `dist/data.json`: 공개 자료 원본 목록과 주석을 병합한 배포 데이터.
- `assets-sources.json` 및 `dist/assets-sources.json`: 사용한 공식 사이트 자산의 URL·출처·확인일. 후자는 공식 사이트 자산과 `ceremony-photo-sources.json`을 빌드 시 병합한 공개 출처 목록이다.
- `dist/assets/`: 기존 SaGA·사랑의교회 사이트 사진 및 로고. 사진 권리는 원권리자에게 있다.
- `deployment.json`: 확인된 호스팅 배포 정보. 인증 토큰이나 접근 비밀은 저장하지 않는다.

## 수정과 검증

자료 출처를 추가할 때 CSV·JSON을 함께 갱신하고, 주석에 교육과정·인물·주제를 지정한다. 모든 의미 있는 변경은 루트 `readmd.md`에 추가한다.

```bash
python3 scripts/build_site.py
node --check web/dist/app.js
node scripts/check_site.mjs
python3 scripts/check_repository.py
python3 scripts/check_repository.py --base <변경전-SHA>
```

Node 검사에는 실제 브라우저 엔진이 없다. 화면·키보드·모바일 검증을 대체하지 않는다. GitHub Actions는 데이터·이력과 사이트 검사를 실행한다.

호스팅 디렉터리는 `dist/`다.

**GitHub Pages**: `.github/workflows/pages.yml`이 `main`의 `web/**` 등 사이트 관련 변경 시(또는 수동 실행 시) 데이터 재생성 일치·문법·사이트 검사를 통과한 `web/dist/`만 업로드하여 https://holyjoekang.github.io/SaGA/ 에 배포한다. 저장소 Settings → Pages → Build and deployment의 Source가 **GitHub Actions**여야 한다. 모든 경로가 상대 경로·해시 URL이므로 `/SaGA/` 하위 경로에서 동작한다. 저장소 루트나 `docs/`·`SaGA AX/` 등 다른 폴더는 Pages에 올리지 않는다.

Sites 배포에서는 이 폴더와 해당 Site ID를 선언하는 `.openai/hosting.json`을 사용한다. GitHub 저장소를 프로젝트의 소스 기준으로 유지하며, 별도 Sites 소스 저장소는 배포용이다.

## 디자인과 읽기 설정 (SAGA-011)

- 미국 대형 교회·신학교 사이트의 공통 트렌드(전면 사진 히어로, 세리프 헤드라인, 절제된 색, 둥근 사진 카드, 알약형 버튼)를 참고한 디자인 레이어가 `dist/styles.css` 끝에 있다. 특정 사이트를 복제하지 않는다.
- 상단 바의 **글자 크기**(보통·크게·아주 크게)는 루트 글자 크기를 100%·112.5%·125%로 바꾼다. **한국어/EN**은 화면 안내 문구를 영어로 바꾸며, 자료 제목·발췌·예배 본문은 원문 한국어로 둔다. 두 설정은 localStorage(`saga-lang`, `saga-font`)에 저장된다.
- 영어 문구는 `dist/app.js`의 `EN`(정확한 문구)과 `EN_PATTERNS`(숫자가 들어간 문구)에 있다. 화면에 새 한국어 안내 문구를 추가하면 여기에 영어를 함께 추가한다. 사전에 없는 문구는 한국어로 표시된다.
- 페이지 머리 사진은 `headImages`, 홈 사진 카드·모자이크·과정 사진은 `homeSteps`·`homeMoments`·`courseImages`에서 바꾼다. 새 사진은 출처를 `assets-sources.json` 또는 `ceremony-photo-sources.json`에 먼저 기록한다.

## 연도 × 교육과정 현황표

홈과 `#/overview`에서 게시연도별·교육과정별 등록 건수를 확인한다. 자료유형을 선택할 수 있으며, 숫자를 누르면 동일한 유형·연도·과정 필터가 적용된 자료목록으로 이동한다. 0건은 링크로 만들지 않는다.

게시연도 미표시 자료와 공통·미분류 자료를 별도로 포함한다. 한 자료가 여러 과정에 연결될 수 있으므로 과정별 합계와 중복을 제거한 전체 자료 수는 다를 수 있다. ‘전체 자료’는 자료 ID 기준 중복 제거 수량이다. 표는 모바일에서 가로 스크롤하며 첫 열은 고정한다.

## 지원 기능과 한계

유형·교육과정·연도·주제 필터, AND 검색, 게시일·제목 정렬, 12건 단위 페이지 이동, 자료 상세, 원문 링크, 관련 인물·행사·기관 연결, 모바일 메뉴를 제공한다. 해시 URL은 하위 경로 호스팅에도 동작한다.

브라우저 계정 로그인·원서 접수·등록금·관리자 CMS·영상 자막 검색·OneDrive 자동 동기화는 구현하지 않았다. 공식 서비스는 외부 링크로 연결한다. 정적 사이트에 비공개 자료를 넣으면 방문자가 내려받을 수 있으므로 기관 내부 원본은 별도 권한 시스템 없이 추가하지 않는다.

## 예배 HTML과 교육 자료

- `ceremony-records.json`: 12개 예배의 공개 본문, 행사일, 원문 파일명·페이지, PDF 해시와 편집 범위.
- `dist/ceremonies/`: 독립 HTML 12개, 공개용 PDF 12개, 2026 입학 사진 2개 및 표시용 파생본. 원본 명단·영상 파일은 넣지 않는다.
- `dist/ceremonies/*/pages/`: 2021–2026년 개교·입학·졸업 순서지의 공개 면 124개(입학·개교 29개, 졸업 95개). 사진·글꼴·지면 배치를 보존한 무손실 WebP이며, 12개 예배 상세의 기본 화면에 표시한다. 이미지 클릭으로 확대하고 ‘검색용 텍스트’ 버튼으로 본문을 전환한다.
- `scripts/build_ceremony_pages.py`: JavaScript 없이 읽을 수 있는 HTML 생성. 메인 사이트는 `#/event/<id>`에서 목차·펼치기·검색·인물 연결을 제공한다.
- `ceremony-photo-sources.json`: 사진 출처 및 메타데이터 제거 기록. 사용자 지정 사진 17개의 원본 파일명·보관 폴더·행사/과정 연결·해시를 포함한다.
- `dist/assets/photos/2024/`, `2025/`: 지정 사진 17개의 웹 공개용 파생본(최대 2400px, 총 약 9.5 MiB). 입학·졸업 11장은 행사 갤러리, 교육과정 6장은 각 아카데미에 연결한다.
- 2024년 입학식 폴더의 KakaoTalk 사진 2장은 실제 현수막에 2023년 행사가 표시되어 있어 `admission-2023`에 연결한다. 폴더 연도를 행사 연도로 간주하지 않는다.
- 행사 갤러리는 원본 순서지/검색용 텍스트 선택과 관계없이 먼저 표시한다. 독립 HTML에서도 동일하게 제공하며, 사진을 누르면 전체 이미지를 연다.
- `education-records.json`: AX 예정안과 공식 공익강좌 4개. `#/education`에서 확인.
- 외부 공개 게시물의 연도×과정 현황표(185건)와 새 예배 본문(12건)은 집계 범위를 구분한다. 통합검색은 예배 본문 검색 결과를 별도 표시한다.

자세한 공개 면 목록·제약은 `docs/planning/06-ceremony-publication.md`를 확인한다. EXIF GPS를 포함한 사진 메타데이터, 공유 토큰, 학생 전체 명단은 배포하지 않는다.

## 원본 순서지 화면과 캐시 갱신

공개 검토가 끝난 PDF를 바꿀 때만 PyMuPDF와 Pillow가 설치된 환경에서 `python3 scripts/render_ceremony_pages.py`를 실행한다. `python3 scripts/render_ceremony_pages.py admission-2022 admission-2026`처럼 행사 ID를 지정하면 해당 자료만 다시 생성한다. 입력 PDF 해시를 확인하고, 렌더링 이미지와 WebP의 RGB 픽셀이 같은지 검사한다. 페이지 번호·원문 면·크기·SHA-256을 자료 JSON에 저장한다. 비공개 원본을 직접 읽지 않으며 제거된 면과 개인정보를 복구하지 않는다. 변환 뒤 `python3 scripts/build_site.py`와 사이트 검사를 실행한다. 일반 CI 빌드는 이미 검토하여 커밋한 이미지로 HTML을 생성하므로 PDF 변환 패키지가 필요 없다.

빌드는 JS·CSS·공개 JSON 내용으로 버전을 계산한다. `index.html`의 실행 파일과 실행 파일이 요청하는 JSON에 같은 버전을 붙이고, CSS에는 CSS 내용 해시를 붙인다. 따라서 JSON만 바뀌어도 이전 캐시 주소를 재사용하지 않는다. 배포 직후 이전 index를 보고 있는 방문자에게는 `?v=<배포 버전>#/event/graduation-2026` 주소를 안내할 수 있다. 새 이미지 이름에는 원본 PDF 해시가 포함된다.

선택적 실제 브라우저 검사: Playwright와 Chromium이 있는 환경에서 `node scripts/check_browser_cache.cjs`. 예전 실행 파일을 반환하는 로컬 HTTP 서버로 오류를 재현한 뒤 버전 URL, 원본/텍스트 전환, 페이지 이동과 데스크톱·모바일 동작을 검사한다. `CHROMIUM_EXECUTABLE`로 Chromium 경로를 지정할 수 있다. TLS 검증을 끄거나 인증서 경고를 우회하지 않는다. 이 검사는 공개 호스트에 대한 직접 브라우저 검증과 구분한다.

## 기본 배포 정책

사용자 지정 기본 주소는 https://holyjoekang.github.io/SaGA/ 이다. 이후 작업은 GitHub Pages로 배포하고 Sites에는 추가 게시하지 않는다. 기존 Sites 배포 정보는 `deployment.json`의 `legacy_sites`에 보존한다. Pages 성공 상태는 실제 Actions와 공개 응답 확인 후 갱신한다.
