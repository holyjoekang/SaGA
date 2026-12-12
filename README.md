# SaGA · 영적 집현전

사랑글로벌아카데미의 배움·사역·사람·기록을 연결하기 위한 설계 및 연구 저장소입니다. **1차 웹사이트를 구현했습니다.** 재단 소개·교육과정·공개 자료 185건에 예배 HTML 기록 12건, AX 교육 예정안과 공익강좌 4개를 연결합니다. 집현전 소개에서 제작 배경과 발전 방향도 안내합니다. 사진 중심 디자인과 한국어/English 전환·글자 크기 메뉴를 제공합니다. 배포 정보는 [웹사이트 운영 안내](web/README.md)와 [배포 기록](web/deployment.json)에 기록합니다.

[공개 사이트 — GitHub Pages](https://holyjoekang.github.io/SaGA/) — 앞으로의 기본 배포 주소입니다. `main` 변경을 GitHub Actions가 검증하고 `web/dist/`를 배포합니다. 예배 12건의 HTML 본문과 AX·공개강좌 자료를 제공하며, 상세 이력은 `readmd.md`에서 확인합니다.

## 먼저 읽기

- [1차 구현·정보 구조](docs/planning/05-first-release.md): 재단형 메뉴, 복합 분류, 실제 구현 범위와 검증 한계.
- [사이트 소스 및 운영](web/README.md): 파일 구성, 자료 등록, 테스트, 배포.

- **[상세 작업 이력 — readmd.md](readmd.md)**: 요청, 변경 내용, 파일, 검증, 미완료 항목과 후속 작업.
- [서비스 설계안](docs/planning/01-service-design.md): 메뉴·홈·기록관·인물·기관·OneDrive 자료 활용 구조.
- [공개 자료 조사 보고서](docs/planning/02-research-findings.md): 공식 비전 근거와 입학·졸업·인물 연결.
- [출처 185건 CSV](docs/planning/03-source-catalogue.csv) / [JSON](docs/planning/03-source-catalogue.json).
- [집현전 등장 문맥 36개 CSV](docs/planning/04-jiphyeonjeon-excerpts.csv) / [JSON](docs/planning/04-jiphyeonjeon-excerpts.json).
- [자료 읽는 법·조사 범위](docs/planning/README.md).

## 기존 프로젝트 자료

- [일터 영적 집현전 기술 구축안](SaGA%20AX/일터_영적_집현전_기술구축안.md)
- [일터선교아카데미 AI 전환 회의록](SaGA%20AX/회의록_일터선교아카데미_AI전환.md)
- [SaGA AX 일정 HTML](SaGA%20AX/saga-ax-schedule.chanjun-park.html)

기존 문서를 보존하고, 새 설계에서는 일터선교 강의·사례 자산화를 인물·행사·기관·기수 탐색과 연결합니다. 공개 영상 게시물 74건과 기존 회의록의 내부 영상 추정치는 다른 범위입니다.

## OneDrive 자료 확인 방식

사용자가 제공한 폴더를 브라우저에서 열고, 사용자가 직접 기관 계정 로그인과 추가 인증을 완료한 뒤 기존 권한으로 자료를 확인합니다. **SharePoint 앱·커넥터 설치나 관리자 동의를 선행 조건으로 요구하지 않습니다.** OneDrive 주소에 `sharepoint.com`이 포함되는 것과 앱 연동 사용 여부는 별개입니다.

로그인 정보, 세션, 공유 토큰, 비공개 파일·명단·사진은 이 공개 저장소에 넣지 않습니다. 로그인한 브라우저로 확인하는 작업과 향후 서비스의 상시 자동 동기화는 별도입니다. 사용자 직접 로그인과 지정 폴더·연도별 하위 분류를 확인했습니다. 2021–2026년 예배 자료의 공개 가능 본문·편집 PDF·선별 사진을 반영했습니다. 전체 원본·개인 정보·영상 파일은 포함하지 않습니다. [공개 범위와 자료 근거](docs/planning/06-ceremony-publication.md)를 확인하세요.

## 작업·이력 규칙

모든 의미 있는 변경은 같은 변경 묶음에서 **정확한 파일명 `readmd.md`**를 갱신합니다. `README.md`는 안내이고 `readmd.md`는 상세 이력의 기준 파일입니다. 자동화·AI 작업자는 [AGENTS.md](AGENTS.md)를 먼저 읽습니다.

```bash
python3 scripts/check_repository.py
python3 scripts/check_repository.py --base <변경전-커밋-SHA>
```

첫 명령은 CSV·JSON 일치와 출처 관계를, 두 번째는 여기에 이력 갱신까지 검사합니다. GitHub Actions도 push/PR에서 같은 검사를 실행합니다. 검사 실패가 곧 브랜치 변경 금지를 의미하지는 않으며, 브랜치 보호 설정은 별도입니다.
