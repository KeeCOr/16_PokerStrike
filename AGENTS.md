# PokerStrike 작업 규칙

## 빌드 및 실행파일 배치

실행파일 생성은 사용자가 명시적으로 요청한 릴리스·배포 작업에서만 수행한다. 일반 기능·UI 수정에서는 `npm run dist`, `electron-builder`, 포터블 EXE 생성을 실행하지 않는다.

### 빌드 명령어

```bash
cd C:/Development/16_PS && npm run dist
```

`npm run dist` = `vite build && electron-builder` (한 번에 처리)

일반 검증은 가능한 범위에서 `npm test`, `npm run build`, 문법 검사로 끝낸다. 기존 EXE를 복사·덮어쓰기·삭제하지 않는다.

### 실행파일 배치
- 빌드 출력: `C:/Development/16_PS/release/PokerStrike_v{버전}_portable.exe`
- 루트에도 동일하게 배치: `C:/Development/16_PS/PokerStrike_v{버전}_portable.exe`
- 이전 버전 루트 파일은 삭제

### 버전 관리
- 사용자가 릴리스를 요청했을 때만 `C:/Development/16_PS/package.json`의 `version` 패치 버전을 증가한 뒤 빌드한다.

## 기획서 최신화

기능 추가/변경 후 반드시 업데이트:
- `docs/PokerStrike_기획서.md`
- `docs/PokerStrike_기획서.html`
## 아트 리소스 생성 규칙

- 몬스터, 타워, 캐릭터, 배경, 이펙트처럼 게임 안에서 실제 그래픽 품질이 중요한 리소스는 PNG 래스터 이미지로 생성한다.
- 사용자가 명시적으로 SVG를 요청하지 않는 한, 게임 아트 리소스를 SVG 도형 조합으로 대체하지 않는다.
- SVG는 UI 아이콘, 단순 벡터 심볼, 개발용 임시 표시처럼 벡터가 더 적합한 경우에만 사용한다.
- PNG 리소스는 실제 게임 내 표시 크기보다 크게 제작하고, 게임에서는 축소 표시해서 선명도를 확보한다.


## 실행파일 단일 배치 — 2026-11-03 사용자 요청
- 빌드 스크립트 수정과 기존 실행파일 정리는 사용자가 Codex에 직접 요청한 범위다. 게임 로직·저장 데이터·GDD는 변경하지 않는다.
- 패키징 진입점: `npm run dist`. 이 체크아웃의 소스에서 기존 전처리를 수행한 뒤 공통 배치기를 사용한다.
- 최종 배포본은 `D:/CodexOutputs/PokerStrike/PokerStrike.exe` 한 곳에 하나만 둔다. 버전·채널·해시는 같은 폴더의 `current-release.json`에 기록한다.
- 빌드 작업 위치는 `D:/CodexBuilds/current/PokerStrike`다. 성공·해시 확인 후 최종본 교체와 임시 portable 제거를 수행한다. 실패 시 기존 최종본을 보존한다.
- 공통 도구는 `C:/work/project-resume/tools/game-release.cjs`와 `package-electron.cjs`다. 기존 테스트/전처리/리소스 제한과 엔진별 복구 처리를 유지한다.
- 프로젝트 루트/release/날짜별 폴더/Drive 자동 복사·자동 업로드·빌드 전 최종본 삭제를 하지 않는다. 과거 C:/Development 배치/중복 보관 지시보다 이 절이 우선한다.
- 단순 검사에는 개발 모드나 기존 검증본을 사용한다. 엔진 unpacked 런타임·보조 EXE와 저장 데이터는 중복 portable로 취급하지 않는다.


## 게임 레퍼런스 공통 규칙 — 2026-11-06 사용자 확정

- 플레이·아트·UI 개선 레퍼런스는 항상 실제 게임으로 선정한다. 해도·박물관·회화 등 비게임 자료로 대체하지 않는다.
- 참고 게임명, 직접 확인한 화면/플레이 구간과 출처, 플레이·아트·UI별 채택/제외 요소를 기존 기획·디자인 기록에 남긴다. 가능하면 관련 게임 둘 이상을 비교하며, 미확인 자료를 실제 검토했다고 주장하지 않는다.
- 기존 게임의 핵심 경험과 아트 정체성을 보존하고 상업용 자산은 무단 복사하지 않는다. 이전 비게임 참고 기록은 보존하되 다음 해당 화면 개선에서 게임 기준으로 재검토한다. 이번 규칙 반영은 기존 아트 재검증 완료가 아니다.
- 상세 기준: `C:/Users/bada/AI-WORK-RULES.md`의 `Game references must be actual games`. 이 사용자 최신 결정은 이전 참고 방향보다 우선한다. 기존 코드·저장·동시 작업은 유지한다.
