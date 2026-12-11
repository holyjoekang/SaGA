# SaGA · 영적 집현전

사랑글로벌아카데미의 배움·사역·사람·기록을 연결하기 위한 설계 및 연구 저장소입니다. 현재는 **설계·공개자료 조사 단계**이며 신규 웹 애플리케이션을 배포한 상태는 아닙니다.

## 먼저 읽기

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

로그인 정보, 세션, 공유 토큰, 비공개 파일·명단·사진은 이 공개 저장소에 넣지 않습니다. 로그인한 브라우저로 확인하는 작업과 향후 서비스의 상시 자동 동기화는 별도입니다. 현재 파일 내용은 미열람 상태입니다.

## 작업·이력 규칙

모든 의미 있는 변경은 같은 변경 묶음에서 **정확한 파일명 `readmd.md`**를 갱신합니다. `README.md`는 안내이고 `readmd.md`는 상세 이력의 기준 파일입니다. 자동화·AI 작업자는 [AGENTS.md](AGENTS.md)를 먼저 읽습니다.

```bash
python3 scripts/check_repository.py
python3 scripts/check_repository.py --base <변경전-커밋-SHA>
```

첫 명령은 CSV·JSON 일치와 출처 관계를, 두 번째는 여기에 이력 갱신까지 검사합니다. GitHub Actions도 push/PR에서 같은 검사를 실행합니다. 검사 실패가 곧 브랜치 변경 금지를 의미하지는 않으며, 브랜치 보호 설정은 별도입니다.
