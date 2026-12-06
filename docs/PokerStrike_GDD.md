# PokerStrike

- 문서 유형: 게임
- 문서 버전: 1.1
- 프로젝트 버전: 0.4.1
- 근거 신뢰도: medium

## 1. 문서 메타데이터와 근거 범례

- 프로젝트: PokerStrike(패키지명 card-defense), 버전 0.4.0, Phaser 3.60 기반 웹/Electron 게임.
- 근거 표기: [사실] = package.json·파일 목록에서 직접 확인, [제안] = 파일명·구조 기반 추론(내용 미열람).
- 이번 문서는 파일 읽기 권한 제한으로 기획서 본문을 직접 인용하지 못해, 대부분의 세부 규칙/수치는 [제안]으로 표기함.

## 2. 문제 정의

- [사실] `docs/next_improvement_instruction.md`, `docs/persona_playtest_feedback.md` 파일이 존재해 사용자 피드백 기반 개선 작업이 진행 중임을 시사.
- [제안] 카드 뽑기와 방어 로직을 결합한 '카드 디펜스' 장르 특성상, 초심자가 포커 족보와 디펜스 타이밍 판단을 동시에 학습해야 하는 진입장벽이 문제로 추정됨.

## 3. 한 줄 피치와 제품 포지셔닝

- [제안] "포커 족보로 적을 막아내는 카드 디펜스" — 포커 핸드 평가(HandEvaluator)와 전투(CombatManager) 모듈이 결합된 구조에서 유추.
- 포지셔닝: 캐주얼 카드 배틀 + 타워디펜스 하이브리드, PC(Electron) 단일 실행 파일 배포.

## 4. 주 페르소나

- [제안] 이름: 김도현, 32세, 회사원(IT 업계 사무직), 퇴근 후 20~30분 짧은 세션으로 캐주얼 게임을 즐기는 라이트 게이머.
- 포커 룰은 어느 정도 알지만 복잡한 전략 게임에는 시간을 쓰기 부담스러워하며, 짧고 반복 가능한 판을 선호함(파일 목록상 근거 부족으로 페르소나 상세는 가설).

## 5. 디자인 기둥과 핵심 재미

- [제안] 족보 조합의 손맛: 카드 조합을 완성했을 때의 타격감(콤보 피드백 관련 스펙 문서 `2026-06-26-combo-impact-feedback-design.md` 존재로 뒷받침).
- [제안] 경제/성장 관리: `EconomyManager.test.js` 존재로 자원 관리 시스템이 핵심 루프의 일부임을 시사.

## 6. 핵심 루프

유저가 선택을 하면 결과가 되고, 그 결과 때문에 다시 선택을 한다.

카드를 뽑는다 → 포커 족보를 조합한다 → 조합된 핸드로 적을 공격/방어한다 → 자원을 획득해 덱/능력을 강화한다 → 다시 카드를 뽑는다.
- [사실] Deck, HandEvaluator, CombatManager, EconomyManager 각 모듈의 테스트 파일 존재가 이 순환 구조를 뒷받침함.

## 7. 최초 30초 플레이 흐름

- [제안] 실행 → 스플래시 화면(`docs/splash.png` 존재) → 메인 메뉴 → 첫 판 시작, 초기 카드 5장 배분 → 첫 족보 조합 시도.
- 세부 타이밍·튜토리얼 텍스트는 미확인이라 구체 수치 제시 불가.

## 8. 게임 규칙과 승패 조건

- [제안] 포커 족보(원페어~로열스트레이트플러시 등급)를 조합해 적 유닛에 대응, HandEvaluator 모듈이 족보 판정 담당.
- [제안] CombatManager가 전투 결과(승/패, 데미지) 처리, 자원이 고갈되거나 방어선이 뚫리면 패배로 추정됨(세부 승패 수치는 문서 미열람으로 확정 불가).

## 9. 콘텐츠, 진행, 성장, 경제 구조

- [사실] EconomyManager 테스트 존재로 재화/자원 관리 시스템이 구현되어 있음.
- [제안] 아트 리소스 목록(`PokerStrike_아트_리소스_목록.md`)과 UI 리소스 목록 문서가 존재해 카드/유닛 비주얼 콘텐츠가 체계적으로 관리되고 있으나, 진행 단계 수·성장 트리 구조는 본문 미열람으로 특정할 수 없음.

## 10. MVP 가설과 검증 방법

- 가설1: 포커 족보 조합 자체가 별도 학습 없이도 직관적으로 재미있을 것이다 → 플레이테스트 피드백 문서(`persona_playtest_feedback.md`)를 통한 정성 검증.
- 가설2: 경제(EconomyManager) 성장 루프가 반복 플레이 동기를 유지시킬 것이다 → 재플레이 의향 설문으로 검증 제안.
- 검증 방법은 기존 persona_playtest_feedback.md 문서 활용을 전제로 하되, 본문 미열람으로 실제 수행 여부는 확인하지 못함.

## 11. 레퍼런스별 핵심 행동 단계 수와 적용 교훈

- [사실] `docs/PokerStrike_레퍼런스_플레이예시_구버전2.png`, `docs/assets/PokerStrike_레퍼런스_ui-kit-v1.png` 레퍼런스 이미지 파일 존재.
- [제안] 레퍼런스 핵심 행동 단계(예: 카드 선택→조합 확인→공격 실행 3단계)는 이미지 내용 미열람으로 구체화 불가하며, UI 킷 레퍼런스는 카드 배치/HUD 레이아웃 참고용으로 추정됨.

[제안] 적용 교훈은 카드 선택 → 조합 확인 → 공격 실행의 3단계마다 현재 족보와 실행 후 기대 효과를 끊김 없이 갱신하는 것이다.

## 12. 수치 KPI와 측정 방법

- 제안 KPI1: 첫 세션 완료율 70% 이상 — 측정: 첫 판 시작 후 종료(승/패)까지 도달한 세션 비율 로깅.
- 제안 KPI2: 재플레이율(D1) 30% 이상 — 측정: 실행 파일 재실행 또는 신규 게임 시작 이벤트 카운트.
- 실제 계측 로직 존재 여부는 이번 세션에서 코드 미열람으로 확인 불가하여 목표치는 검증 대상 가설로 표기함.

## 13. UI, HUD, 컨트롤

1) 로딩/스플래시 상태 — `docs/splash.png` 참고.
2) 메인 메뉴 상태.
3) 인게임 플레이 상태(카드 핸드, HUD 자원 표시).
4) 결과(승/패) 상태.
5) 설정/일시정지 상태.
- 구체 레이아웃은 `PokerStrike_UI_리소스_목록.md`에 정리되어 있으나 본문 미열람으로 세부 좌표·요소는 명시 불가.

## 14. 로딩·빈 상태·에러·100개 이상 데이터·3배 긴 텍스트 대응

- [제안] 덱에 카드가 100장 이상 누적되는 경우 UI 리소스 목록 문서 기준 스크롤/페이지네이션 대응이 필요할 것으로 추정되나, 실제 처리 로직은 코드 미열람으로 확인되지 않음.
- 긴 텍스트(카드 이름, 족보명) 다국어 대응 여부도 문서 미열람으로 확인 불가.

## 15. 접근성

- [제안] 카드 게임 특성상 색맹 사용자를 위한 카드 무늬(스페이드/하트/다이아/클로버) 식별 보조가 필요할 것으로 추정되나, 현재 구현 여부는 코드 미열람으로 확인되지 않음.

## 16. 시각·청각·햅틱 피드백

- [사실] `docs/sfx-vfx-candidates-20260808.md`, `2026-06-26-combo-impact-feedback-design.md`, `AudioCuePlayer.test.js`, `AudioIntegration.test.js` 파일 존재로 사운드/비주얼 콤보 피드백 시스템이 설계·구현되고 있음이 확인됨.
- 햅틱 피드백 관련 근거는 파일 목록에서 확인되지 않음.

## 17. 구현 상태 매트릭스

- [사실] 구현 확인: Deck, HandEvaluator, CombatManager, EconomyManager, AssetKeys, AudioAssetKeys, AudioCuePlayer, AudioIntegration — 각 대응 테스트 파일 존재.
- [미확인] 진행/성장 시스템, UI 화면 전체, 접근성 기능의 실제 구현 여부는 코드 본문 미열람으로 상태 판정 불가.

## 18. 빌드·테스트 근거

- [사실] package.json에 `vitest run` 테스트 스크립트와 `electron-builder` 기반 portable exe 빌드 설정 존재, 루트에 `PokerStrike_v0.4.0_portable.exe` 산출물 파일 존재.
- [사실] tests 폴더 내 8개 이상 테스트 파일(cards/audio/combat/economy/assets 영역) 존재 확인. 단, 이번 세션에서 테스트 실행 결과(통과/실패)는 관측하지 못함.

## 19. 알려진 리스크와 실패 시나리오

- [제안] 포커 족보 학습 곡선으로 인한 초반 이탈 리스크.
- [제안] Electron 단일 exe 배포 특성상 자동 업데이트 부재 시 구버전 사용 지속 리스크(업데이트 내역서가 수동 문서화 형태로 존재하는 점에서 추정).

## 20. 다음 우선순위

- [제안] persona_playtest_feedback.md 및 next_improvement_instruction.md 문서 내용을 반영한 후속 개선 작업 우선순위화가 다음 단계로 추정됨.
- 문서 본문 미열람으로 구체적 우선순위 항목은 특정하지 못하며, 다음 세션에서 파일 열람 권한 확보 후 재작성 필요.

## 21. 2026-09-28 소환 미리보기 단순화

- 안정성: 캔버스 밖에서 끝난 타워 드래그를 정리하고, 씬 재시작 뒤 이벤트 구독이 누적되지 않게 한다. 투사체 VFX는 96개 상한을 둔다.
- 전장은 자연 초원 배경으로 표시하고, 막힌 칸은 이끼 바위 또는 뿌리·수풀 장애물로 구분한다. 전투·경로 판정은 변경하지 않는다.
- 카드 5장이 완성되면 소환 직전에 `속성 타워 미니어처 + 족보명 + 지배 속성 아이콘`을 표시한다.
- 속성 이름과 효과 문구는 표시하지 않고 카드 문양 아이콘으로만 구분한다.
- 전장 위험을 설명하는 추가 문구와 전장 데이터 재조회는 표시하지 않는다.
- 속성은 카드와 같은 문양 아이콘과 색을 사용한다. 카드 5장이 완성되지 않으면 미리보기 띠를 숨긴다.
- 소환·카드 교체 비용은 골드 아이콘과 숫자로 표시한다. 카드 교체 행동은 두 장의 카드 교체 아이콘도 함께 표시한다.
- 소환·전투·웨이브 종료 기록 로직은 변경하지 않는다.
- 검증: 2026-09-22 `npm test` 31개 파일·130개 테스트 통과, `npm run build` 통과, `npm run dist` 통과. `release/PokerStrike_v0.4.1_portable.exe`와 루트 사본 생성 확인. 실제 플레이 육안 검수는 미실행이다.
- 알려진 문제: 번들 청크가 500 kB를 초과한다는 Vite 경고가 남아 있다. 기존 루트 v0.4.0 실행 파일은 삭제 승인 부재로 보존했다.

## 22. 2026-09-23 웨이브 회고와 강화 선택 연결

### 기준점 주의

- 현재 복원 로컬 소스의 패키지 버전은 `v0.4.1`이며, Drive 배포본은 `16_PokerStrike_v1.0.2_portable.exe`다.
- 따라서 로컬 소스는 Drive 배포 버전보다 오래된 기준점이다. 실행파일만으로 상위 버전 소스를 복원할 수 없으므로 이번 변경은 복원 로컬 분기에만 적용했으며 Drive 배포본을 덮어쓰지 않았다.

### 문제와 개선 흐름

- 문제: 소환 전 판단 정보는 존재했지만, 웨이브 종료 뒤 강화 선택 화면은 방금 사용한 패와 현재 본진 상태를 회고하지 않아 결과와 다음 선택이 끊겼다.
- 개선 흐름: 실제 소환 성공 → 웨이브 동안 패·문양·첫 타격 기록 → 웨이브 종료 → 가장 강한 실제 소환과 본진 HP 회고 → 강화 3개 선택.
- 회고 문구는 정답 카드를 자동 추천하지 않는다. 핵심 패 시너지, 낮은 첫 타격의 공격 보강, 낮은 본진 HP의 생존·제어 보강처럼 판단 기준만 제공한다.
- 소환 공간 부족으로 유닛 배치가 실패한 경우에는 실제 전투에 투입되지 않았으므로 회고 기록에 포함하지 않는다.
- 소환 기록이 없는 웨이브는 범용 경제 또는 소환 기반 검토라는 빈 상태를 표시한다.

### UI 구조

- 기존 `WAVE REWARD / 강화 선택` 제목과 이미지 기반 강화 카드 사이에 2줄 회고 영역을 배치한다.
- 첫 줄: `핵심 패 · 문양 · 실제 첫 타격`.
- 둘째 줄: `다음 선택 기준 · 현재 본진 상태 또는 핵심 패 시너지`.
- 기존 카드 텍스처·색·호버 동작·3개 선택 구조는 유지하고 카드 시작 위치만 아래로 조정했다.

### 검증

- 변경 집중 테스트: 2개 파일, 14개 테스트 통과.
- 전체 테스트: 31개 파일, 134개 테스트 통과(2026-09-23).
- `npm run build`: 통과. `impeccable detect`: 지적 0건.
- 미검증: 실제 웨이브 완주 후 회고 2줄과 세 강화 카드가 동시에 보이는 화면의 수동 육안 확인.
- 미실행: `npm run dist`, 포터블 실행파일 생성·복사, Drive 배포.
- 알려진 경고: Vite 번들 청크가 500 kB를 초과한다.

## 23. 2026-10-06 구현·검증 기준점 동기화

이 절은 이전의 “코드 미열람” 표기를 대체하지 않고, 2026-10-06 복원 로컬 소스에서 다시 확인한 사실만 추가한다.

- 구현 확인: `UIScene`은 소환·공격·전투 피드백 이벤트를 구독하며, `HandOutcomePreview`는 카드 확정 전 예상 결과를 계산한다. 웨이브 보상 화면은 실제 소환 기록과 본진 HP를 회고한 뒤 기존 3개 강화 선택지를 표시한다.
- 구현 확인: 덱·족보 판정·전투·경제·적 경로·스테이지·그리드·마법·오디오·UI 레이아웃을 각각 단위 테스트로 보호한다. 카드 선택 → 예상 전투 효과 → 실제 전투 피드백 → 웨이브 보상 선택의 흐름이 코드와 테스트에 존재한다.
- 검증: `npm test` 31개 파일·135개 테스트 통과, `npm run build` 통과(2026-10-06).
- 남은 수동 QA: 첫 스테이지의 튜토리얼 완료부터 웨이브 보상 회고·3개 강화 카드가 한 화면에 함께 보이는 실제 플레이 흐름, 긴 한글 문구와 작은 해상도에서의 HUD 가독성.
- 알려진 빌드 경고: Vite 단일 JavaScript 청크가 500 kB를 초과한다. 기능 실패는 아니지만, 출시 전 코드 분할 또는 청크 전략을 검토한다.


## 2026-11-07 확정 피해·효과음 정리 (v0.4.3)
기존 원곡/8 Kenney 효과음/아트·투사체를 보존했다. 계산 전 rawdamage 대신 실제 Enemy.takeDamage 전후HP 감소와 방패 흡수를 구분하여 방패 완전흡수에 가짜 HP감소·타격음을 내지 않는다. 상태표시는 별도무음, KO는 실제 잔여HP만 표기한다. scene-owned sound6voice/2.5초 상한과 mute·volume0·hidden·blur·shutdown·destroy·재시작 정리를 추가하고 음악/효과음 개별 버튼을 제공했다. 규칙/경제/RNG/저장 계산은 변경하지 않았다.
기준135/135,새10회귀 RED→GREEN,최종145/145(35files)와Vitebuild 통과. 실제3크기 메뉴→튜토리얼→소환, 격리된 actual damage event pipeline의 shield-only SFX0/partial HP감소 SFX1, mute·focus와결과→재시작 확인. 자연전체경기·저장복구 전수검사는 아니다. 공식 Slay the Spire/Balatro 화면의 숫자·설정구분을 참고했으며 상업자산 복사0. 상세범위/출처/ASAR·EXE해시는 AUDIO_FEEDBACK_20261107.md/.html 및 AUDIO_RESOURCE_INVENTORY_20261107.json 참조.

## 2026-11-18 족보별 교체 할인

웨이브 성장 선택에 원페어 교체 비용 -2G, 투페어 교체 비용 -3G 효과를 추가했다. 선택한 효과는 같은 런의 후속 웨이브·스테이지에 이어지고 현재 족보가 맞을 때 적용한다. 버튼에 실제 지불액과 카드 패널에 실제 할인량을 표시하며 최저 비용은 1G다. Vitest 146개 및 Vite 빌드 통과.


## 2026-11-21 그래픽 톤 점검 — A그룹

Reused existing gold action PNG with a matching panel border and full-frame pointer target; label, hover and tutorial-completion wiring preserved.

직접 확인: Title, Tutorial steps1–3, Live first wave, Natural game-over panel. 146/146 Vitest; Vite build. All three tutorial steps/click transitions observed;640x960/800x1200/1280x960 visual review. Natural idle game-over inspected.

제한: EXE deliberately unchanged under explicit project rule reserving portable builds for release requests. Existing audio controls overlap top resource HUD at narrow640px canvas; outside edited tutorial surface and not corrected here. No active full-run balance/late-wave/save test.

웹 빌드 C:\work\project-resume\games-latest\16_PS/dist;68-file manifest SHA256 7925387aaa6cf162e5eb5272f6aa358dead0910bceff21672a23c09c830d523a. 기존 EXE 유지.

검수는 실제 무음 격리 브라우저 화면이며 native IPC/전체 게임 완료 검증이 아니다. 상세 기록: C:/Users/bada/Documents/Codex/2026-10-20/new-chat/graphic-tone-A-results.json.


## 2026-11-29 카드 마법사 행동 안내

기존 3장 설명 슬라이드를 역할 이름표 + 말풍선 + 현재 목표로 교체했다. 첫 손패를 읽고 시작한 뒤 실제 타워 배치 성공 → 비용을 낼 수 있을 때 카드 한 장 교체 → 손패 3장 이상일 때 마법을 안내한다. 행동하지 않으면 목표가 완료되지 않는다. 소환 실패는 완료로 기록하지 않는다. 미충족 자원은 대기 안내를 표시한다. 먼저 실행한 실제 행동도 기록한다.

말풍선은 캔버스 아래 별도 영역을 사용해 전장·카드·행동 버튼을 덮지 않는다. 접기/펼치기·건너뛰기·도움말 다시 보기는 키보드 초점 가능한 HTML 버튼이다. 건너뛰기는 최초 카운트다운 대기만 해제하고 안내 종료/재보기는 GameScene 입력·다른 모달의 정지를 변경하지 않는다. 재보기는 안내 기록만 초기화하며 재시작·자원 지급을 하지 않는다. 매 런 첫 스테이지 안내라는 기존 정책 유지: 영속 튜토리얼 필드나 저장 포맷 추가 없음. 후속 스테이지의 업그레이드 안내는 기존 그대로다.

기존 UI 금색/청색 팔레트와 카드 문양을 역할 표시로 재사용했다. 새 고유 인물 설정/상업 게임 아트 복사 없음. 승인된 적용안은 기존 게임의 단계별 설명→실제 소환 핵심 경험을 유지하는 표현 변경이다. 기존 문서의 Balatro/Slay the Spire 참고 이력을 새로 실사했다고 주장하지 않는다. 새 레퍼런스 조사는 이번 구현 범위에 포함하지 않았다.

공통 원본은 사용자 승인 공유 UI의 CC0 speech-tail.svg. 각 빌드에 src/assets/ui/tutorial-speech-tail.svg로 포함하며 중앙 런타임 의존성 없이 로컬 import한다. SHA256: eec181b6f075b7fd2b7eb789cf15de3a731566ff42de15ff7002835d59a21d92. 게임 고유 초상화 추가 대신 ♠ 카드 마법사 역할 이름표를 사용한다.

검증: Vitest 149/149 (37 files), Vite build 통과 (기존 500kB chunk 경고). 무음 격리 headless Edge에서 실제 캔버스 포인터 소환→교체 선택→카드 선택·마법, 안내 완료, 접기/펼치기, 건너뛰기·재보기 확인. 재보기/종료의 tutorialDone 추가 발행 0회, GameScene 입력 true 유지, 씬 종료시 말풍선 제거 확인. 1000×1000, 640×960, 390×844, 1280×720의 실제 화면/geometry 확인: 캔버스와 안내 겹침 및 body overflow 없음. 그림은 메모리로만 검수하고 스크린샷 파일 생성 없음. 음악 mute=true 및 브라우저 --mute-audio 적용. 네이티브 EXE/전체 런/성능·사용자 플레이테스트·손상 저장 복구는 미실행. 코드에 게임 진행 영속 저장 자체가 없으므로 이전 튜토리얼 완료 세이브 마이그레이션 대상 없음. 새 배포본·커밋·푸시 없음.


## 2026-11-29 사용자 요청 실행파일 갱신 · 0.4.4

사용자의 명시적 실행파일 갱신·실행 요청으로 package/package-lock 버전을 0.4.4로 올리고 기존 npm run dist 단일 배치 파이프라인을 실행했다. D:/CodexOutputs/PokerStrike/PokerStrike.exe (106258642 bytes), SHA256 d37c547682c68f68fd5aff811ce4d587f9cdb6f01e40b22712ab9beb70a8851b. current-release.json의 버전/해시 일치. 빌더/해시 확인 후 기존 최종본 교체. 새 코드151/151 tests (38 files), Vite/build/package 통과; 기존 큰 chunk·description/author·unsigned 경고 유지.

사용자 PC 사용 중인 검증을 위해 명시적 --start-hidden만 show:false, 초기 hidden paint/backgroundThrottling:false와 load 전 webContents mute를 적용한다. --user-data-dir=<절대경로>는 ready 전에 userData로 지정하며 빈 값/상대경로/값 없는 플래그는 거절한다. 보통 실행의 표시·프로필·오디오 동작은 유지한다. startup-options.cjs를 배포 파일에 포함했고 resolver 회귀 테스트는 assertion RED→GREEN으로 확인했다.

최종 배치된 portable EXE 자체를 fresh 전용 profile + --start-hidden/--mute-audio + localhost CDP9236으로 실행했다. OS 입력/전경 창/스크린샷 파일 없음. native EnumWindows/IsWindowVisible/GetForegroundWindow: 게임 Card Defense 창 visible=False,focused=False (제목은 기존 HTML 제목). 숨은 renderer의 Phaser blur pause는 CDP focus emulation 및 DOM focus 이벤트로 재개했으며 실제 OS 창을 보이거나 초점을 주지 않았다. 무음은 네이티브 load 전 mute + --mute-audio, 렌더러 BGM muted=true까지 확인. portable wrapper가 console stdout을 전달하지 않아 native 값은 Win32 읽기전용 probe로 검증했다.

실제 최종 EXE UI: 게임 시작→손패 확인→유료 소환 실제 배치→교체 버튼과 카드 선택→마법→안내 완료 확인. 숨은 앱의 느린 frame cadence 때문에 입력 사이 충분한 대기 후 확인했다. 접기/펼치기·건너뛰기·키보드 Enter 도움말 재보기→첫 소환 안내 확인. 624×961 실제 client geometry: canvas bottom829=guide top829, body overflow 없음. 메모리 screenshot 실제 검수. pageerror0. runtime extracted app.asar의 dist68파일 및 main/startup helper는 소스와 해시 차이0, MageSpeech 코드/공통 SVG inline geometry 포함, 버전0.4.4 확인. app.asar SHA256 8edfa6a801ca21913e107f8b6db1289012441c7004aaa2e662518e63679530b1.

검증 후 페이지를 정상 닫아 portable59748/runtime13584 모두 종료 및 CDP listener0,release lock없음 확인. 전체 런/후반/정상 표시 모드 플레이/손상 저장 복구는 이번 실행 검증 범위 밖이다. 기존 광범위한 dirty edits는 그대로 포함·보존했으며 커밋/푸시 없음. 상세 UI/해시/제한 기록은 main workspace work/npc16-release-20261129.md와 npc16-final-ui-evidence.json, npc16-native-hidden.log 참조.

## 2026-12-04 P2 마법 소각과 덱 보충 미리보기 · 0.4.5

마법을 누르기 전에 소각될 손패·공용패, 공용패를 먼저 채운 뒤 받을 손패와 부족 수, 남는 덱·버림패 수를 표시한다. 소각패는 재순환되지 않는다. 손패가 3장 미만이면 필요한 장수를 표시한다.

탑의 공용패 교체 효과는 지금 보이는 공용패를 교체한 뒤 새로 뽑힌 공용패를 소각한다. 덱과 버림패를 모두 소진하면 공용패 보충이 즉시 종료되어 남은 카드로 진행한다.

실제 카드·마법 처리와 미리보기의 일치, 덱 고갈, 덱 재순환 경계, 난수·카드 상태 조회 순수성, 카드 UI의 960 논리 픽셀 범위와 정리를 포함해 Vitest 163/163 통과. 2026-12-05 숨김·음소거한 실제 후보, 재시작 후보와 최종 실행 파일을 확인했다. 최종 실행에서는 손패 5장과 공용패 2장을 소각했고 공용패 2장, 손패 5장을 채웠다. 부족 0장과 남은 덱 12장·버림패 6장은 발동 전 표시와 일치했다. 후보의 실제 창과 세 가지 뷰포트에서 마법 문구의 글자 외곽선, 패널 여백과 버튼 영역을 검증했다. 실제 HTTP 파일 68개와 최종 ASAR 2,438개를 대조했다. 검증 범위는 첫 마법과 안내 완료까지다.

실행 파일 D:/CodexOutputs/PokerStrike/PokerStrike.exe · SHA256 ec58138ac74ed442023c6e548091472ed58d36f59314dd1f773a8e9899824ec1 · ASAR f985bd0e6548633a2bdc0aba24467a1db5119c93e5adea1aa6b70142aded65af.


## 순차 연출 보강16 — 소스0.4.6 / 실행본 확인 대기

기존 소환진·족보/문양별 표식·원본 음원을 유지하고, 실제 사용 카드와 실제 생긴 살아 있는 타워를 짧은 카드 잔상으로 연결한다. 교체는 실제 버린 카드만 청록 방향 이탈, 마법은 실제 소각한 손패/공용패를 짧은 주황 소멸로 구분한다. 기존 카드UI를 작게 복제하며 새 게임 아트/외부리소스 없음. 새 손패 숫자를 가리지 않도록 복제폭 약17px/높이25px와 아래경계784미만을 확인했다.

실제 소환/교체/마법 처리 후만 연결. 실패 구매/미배치/합성으로 사라진 유닛은 성공 연출 없음. 덱/버림/소각·족보·추가 RNG·골드/할인·전투/오디오를 바꾸지 않는다. 한 동작 최대7잔상,440/260/300ms. 포커스·숨김·활성/정지·탭·저동작·종료에서 소유 잔상과 tween/listener 정리, 과거 큐 재생 없음. 프로젝트 오류를 숨기지 않도록 잘못된 좌표 투영은 한 번 진단한다.

Claude Sonnet5.5 주 구현/시각 수정, Codex 독립 경계 검증 후 작은 크기 산술·다음 프레임 정리·진단 보완. 변경 전163통과. 미연결hook RED3, 추가 경계RED8 및 잘못된 undefined fixture1을 확인하고 전체220검사(추가57) 통과. 원래 테스트를 약화하지 않았다. 기존 혼합인코딩 Unit.js는 바이트 그대로 유지했다. 최종 빌드/실행은 아직 이 문단 시점 미확인.

근거 D:/CodexBuilds/tasks/presentation-implementation-20261205/16, 목표 D:/CodexOutputs/PokerStrike/PokerStrike.exe. GPU/청감·사용자 미감/재미 판단은 별도.


## 순차 연출 보강16 — 표준0.4.6 검증 결과

표준 D:/CodexOutputs/PokerStrike/PokerStrike.exe에 반영. 전체220검사(기존163/추가57), 후보·최종 각각 실제 소환5잔상/교체1잔상/마법 실제7장 소각7잔상과 덱·골드·실제 타워 일치 확인. 세 효과 종료 후 모두0개. 최대7개·숫자 가림 없음·소유자/포커스/정지/화면 숨김/저동작/종료 정리 포함. 실제 소환 RAM 화면(최종) 및 같은 payload의 늦은 소각 RAM 화면을 확인했고, 교체는 실제 좌표/수명 데이터 검증이다. 이미지 파일 저장 없음.

숨긴 네이티브 실행기는 약1fps여서 원래800ms 안내 타이머가 약50초 벽시계에 도달했다. 원래 게임 시간/프레임을 강제하지 않고 tween 실제 진행시간440/260/300ms·자연 종료를 관찰했다. 정상 보이는 창의 벽시계 시간·연속 영상/GPU 인증은 주장하지 않는다. 재실행은 같은 프로필의 새 프로세스·음소거 메뉴·68파일 로드를 검증했으며 새 게임 진입 후 과거 연출 미재생은 별도로 실행하지 않았다.

전체 ASAR2438파일/런타임73파일을 독립 검사·모든 ASAR integrity 검증, 이전 의존2367파일 동일. 정본 dist68파일을 최종 payload와 맞췄고 이전 dist와 전체 표준을 보관했다. 원본3개 전체 바이트 역복원·다른216원시 파일·원래 부재9개 보존. 원본 카드UI를 그대로 복제하므로 신규 아트/설치 없음. 기존 BGM/SFX·족보/RNG/덱/버림/소각·경제·전투 규칙 유지.

EXE a5e385259d30b17bf381cc50559cbf248a31f9d6ac7b71a4b7433aebcded3361 / ASAR358afe7cab3bb73c4b33fa3468faf8dc956d46da23f56445e6ab689b029a164d. D:/CodexBuilds/tasks/presentation-implementation-20261205/16/root-closeout-check.json 참조. 초기 누락된 private 의존/잘못된 builder shell 경로·Node60초 소비자 초기화·벽시계 가정·늦은 소각 관찰 실패를 보존했다. 설치/가드완화/시계·피해/좌표 주입으로 통과시키지 않았다. 마지막 관찰은 실제 입력 전 프레임 커서로 보완했다.

미감/재미/학습/청감·희귀 족보 전체 연출·장시간/모든PC는 별도. learning_result=evidence_updated;foundation_result=reused. 기존 release core·프로세스/세대/파일/대상/CDP 가드·원본 CardUI를 재사용했고16 입력 프로필만 추가했다. 다음17번을 순차 진행한다.
