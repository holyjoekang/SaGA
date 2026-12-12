# SaGA 1차 웹사이트

공식적인 재단형 정보 구조로 공개 자료 185건, 행사 9개, 인물 3명과 기관 3곳을 연결하는 정적 사이트다. 실제 내부 원본·회원 세션·신청 정보는 포함하지 않는다.

## 소스

- `dist/index.html`: 공통 헤더, 탐색 메뉴, 본문, 푸터.
- `dist/styles.css`: 교육기관형 디자인, 반응형 레이아웃, 접근성 포커스.
- `dist/app.js`: 홈·자료목록·상세·행사·인물·기관·소개·교육과정·출처 페이지와 URL 기반 탐색.
- `catalogue-annotations.json`: 공개 자료 ID별 과정·인물·주제 연결. 본문 언급이 곧 강사·저자 관계는 아니다.
- `dist/data.json`: 공개 자료 원본 목록과 주석을 병합한 배포 데이터.
- `assets-sources.json` 및 `dist/assets-sources.json`: 사용한 공식 사이트 자산의 URL·출처·확인일. 후자는 배포 복사본이다.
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

## 연도 × 교육과정 현황표

홈과 `#/overview`에서 게시연도별·교육과정별 등록 건수를 확인한다. 자료유형을 선택할 수 있으며, 숫자를 누르면 동일한 유형·연도·과정 필터가 적용된 자료목록으로 이동한다. 0건은 링크로 만들지 않는다.

게시연도 미표시 자료와 공통·미분류 자료를 별도로 포함한다. 한 자료가 여러 과정에 연결될 수 있으므로 과정별 합계와 중복을 제거한 전체 자료 수는 다를 수 있다. ‘전체 자료’는 자료 ID 기준 중복 제거 수량이다. 표는 모바일에서 가로 스크롤하며 첫 열은 고정한다.

## 지원 기능과 한계

유형·교육과정·연도·주제 필터, AND 검색, 게시일·제목 정렬, 12건 단위 페이지 이동, 자료 상세, 원문 링크, 관련 인물·행사·기관 연결, 모바일 메뉴를 제공한다. 해시 URL은 하위 경로 호스팅에도 동작한다.

브라우저 계정 로그인·원서 접수·등록금·관리자 CMS·영상 자막 검색·OneDrive 자동 동기화는 구현하지 않았다. 공식 서비스는 외부 링크로 연결한다. 정적 사이트에 비공개 자료를 넣으면 방문자가 내려받을 수 있으므로 기관 내부 원본은 별도 권한 시스템 없이 추가하지 않는다.
