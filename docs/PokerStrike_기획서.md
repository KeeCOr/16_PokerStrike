# PokerStrike 기획서

> v0.4.1 | 최종 수정: 2026-09-22
>
> 2026-09-23 로컬 개선 주의: 복원 로컬 소스는 v0.4.1이고 Drive 배포본은 v1.0.2이므로 로컬 기준점이 더 오래됐다. 아래 웨이브 회고 개선은 아직 패키징·배포하지 않았다.

## 문제 정의

PokerStrike는 짧은 시간 안에 카드 조합을 읽고, 소환과 전투 결과를 즉시 확인하고 싶은 PC 전략 카드 게임 플레이어를 위한 게임이다. 복잡한 튜토리얼보다 카드 선택, 패 교체, 소환 확정, 타격 결과가 빠르게 읽히는 전투 피드백을 우선한다.

## 주 페르소나

| 항목 | 내용 |
| --- | --- |
| 이름 | 김도현 |
| 나이 | 33세 |
| 직업 | 제조업 설계직 |
| 현재 행동 | 퇴근 후 PC에서 20-30분짜리 전략 카드 게임을 찾는다. |
| 사용 맥락 | Balatro식 조합 판단은 좋아하지만, 결과가 늦게 보이거나 효과가 불명확하면 금방 이탈한다. |

## 핵심 루프

플레이어가 카드 패를 확인한다 -> 소환, 교체, 마법 중 하나를 선택한다 -> 포커 조합이 유닛 성능과 전투 효과로 변환된다 -> 웨이브를 막고 보상을 고른다 -> 다시 다음 카드 패를 확인한다.

## MVP 가설

1. 포커 조합이 소환 성능과 직접 연결되면 별도 설명 없이도 1분 안에 기본 전략을 이해한다.
2. 웨이브 보상을 3개 선택지로 제한하면 매 세션의 빌드 방향이 달라지고 재도전 의지가 생긴다.
3. 전투 결과를 이미지 VFX와 짧은 SFX로 즉시 전달하면 카드 선택의 손맛과 전술 판단이 명확해진다.

## 레퍼런스 분석

| 레퍼런스 | 핵심 행동 단계 수 | 적용 교훈 |
| --- | ---: | --- |
| Balatro | 3 | 익숙한 포커 규칙을 전투 시스템에 붙이면 설명 부담이 줄어든다. |
| Kingdom Rush | 4 | 배치 가능 구역과 전투 결과를 명확히 보여줘야 전략 판단이 빨라진다. |
| Slay the Spire | 4 | 3개 보상 선택지는 빌드 소유감을 주면서도 선택 피로를 낮춘다. |

## 성공 KPI

| 지표 | 목표 | 측정 방법 |
| --- | --- | --- |
| 1웨이브 완주율 | 첫 실행 플레이어 40% 이상 | 게임 시작 대비 첫 클리어 이벤트 비율 |
| 평균 세션 길이 | 20분 이상 | 시작부터 종료까지 타임스탬프 |
| 재시도율 | 다음 날 재실행 30% 이상 | 실행 날짜 로그 |
| 반복 플레이 | 7일 동안 1인 평균 5회 이상 | 세션 카운트 |

## 구현 상태

| 영역 | 상태 | 메모 |
| --- | --- | --- |
| 카드 평가 | 구현됨 | 포커 조합 판정 테스트 보유 |
| 전투 시스템 | 구현됨 | 전투, 적, 스테이지 테스트 보유 |
| UI/HUD | 구현됨 | 카드패, 업그레이드, 강화 목록, 결과 UI 테스트 보유 |
| 보상 선택 | 구현됨 | 웨이브 클리어 보상 구조 적용 |
| SFX/VFX | 구현됨 | Kenney SFX 8개와 전투 VFX 텍스처 12개를 런타임 매핑 |
| 배포 | 진행 중 | Electron portable 빌드 기준 |

## UI, HUD, 컨트롤 규칙

- 하단 탭은 카드패, 업그레이드, 강화 목록의 텍스트 중심 구조를 유지한다.
- 골드와 보석은 분리된 프레임으로 표시하고 아이콘과 수치 간격을 좁게 유지한다.
- 게임 오버와 스테이지 클리어는 이미지 기반 버튼과 프레임 UI를 사용한다.
- HUD 같은 레이어의 요소는 겹치지 않도록 배치한다.
- 소환 전에는 족보명, 지배 속성 아이콘, 실제 소환 타워 미니어처만 보여준다.
- 속성은 이름이나 효과 문구 대신 카드 문양 아이콘으로 표시한다.
- 웨이브 종료 뒤에는 가장 강한 소환 패와 해당 패의 시너지 기준만 짧게 회고한다.

## SFX/VFX 적용

| 종류 | 파일 | 용도 |
| --- | --- | --- |
| SFX | `ui-click.ogg` | 탭과 교체 UI 클릭 |
| SFX | `card-select.ogg` | 카드 선택 |
| SFX | `summon-confirm.ogg` | 소환 확정 |
| SFX | `magic-cast.ogg` | 마법 시전 |
| SFX | `hit.ogg` | 공격 적중 |
| SFX | `ko.ogg` | 적 처치 |
| SFX | `stage-clear.ogg` | 스테이지 클리어 |
| SFX | `failure.ogg` | 게임 오버 |
| VFX | `fire-projectile.png`, `fire-impact.png` | 화염 공격 투사체와 충돌 |
| VFX | `ice-projectile.png`, `ice-impact.png` | 빙결 공격 투사체와 충돌 |
| VFX | `hit-spark.png`, `magic-burst.png` | 일반 타격과 마법 폭발 |
| VFX | `shield-ripple.png`, `aura-ring.png` | 방어와 오라 표시 |

라이선스: Kenney 공식 에셋 기준 Creative Commons CC0. 상세 매핑은 `src/assets/audio/kenney/README.md`, `src/assets/audio/AudioAssetKeys.js`, `src/assets/art/AssetKeys.js`, `docs/sfx-vfx-candidates-20260808.md`에 기록한다.

## 공유용 이미지

- `docs/PokerStrike_gameplay_preview.png`
- `docs/PokerStrike_01_플레이예시.png`

## 빌드와 테스트

| 목적 | 명령 |
| --- | --- |
| 전체 테스트 | `npm test` |
| 웹 빌드 | `npm run build` |
| portable 패키지 | `npm run dist` |

## 업데이트 이력

### 2026-10-01 웨이브 보상 판단 보강

- 웨이브 회고는 가장 강한 실제 소환 패를 계속 보여주되, 본진 HP가 35 이하이면 다음 보상 기준을 조합 시너지가 아니라 방어·회복 우선으로 안내한다.
- 대상 HP가 없는 미리보기는 처치 확정으로 오인하지 않게 처리했다.

### 2026-09-28 v0.4.1 소환 미리보기 단순화

- 안정성: 캔버스 밖에서 끝난 타워 드래그를 정리하고, 씬 재시작 뒤 이벤트 구독이 누적되지 않게 한다. 투사체 VFX는 96개 상한을 둔다.
- 전장은 자연 초원 배경으로 통일하고, 막힌 칸에는 이끼 바위 또는 뿌리·수풀 장애물을 표시한다. 충돌과 경로 규칙은 기존과 같다.
- 소환 버튼 위에는 실제 소환에 쓰이는 속성 타워 미니어처, 족보명, 지배 속성 아이콘을 함께 표시한다.
- 첫 타격, 공격 유형, 방어 위험을 위한 전장 데이터 재조회 경로를 제거했다.
- 속성은 카드와 같은 문양 아이콘과 색을 사용한다.
- 소환·카드 교체 비용은 `G` 문자 대신 골드 아이콘과 숫자로 표시한다. 카드 교체 버튼은 교체 아이콘도 함께 표시한다.
- 자동 테스트와 실제 플레이 화면 육안 검수는 변경 뒤 다시 실행한다.

### 2026-09-28 전장 실루엣·기본 적 보행 애니메이션

- 적 스폰 지점은 룬 원과 청록/보랏빛 균열이 있는 마법 포털로 표시한다. 스폰 좌표와 이동 규칙은 바꾸지 않는다.
- 문양별 타워는 제단 위 수호자 실루엣으로 표시한다: 하트 화염 마법사, 다이아 궁수, 클로버 드루이드, 스페이드 창 수호자.
- 기본 적은 4프레임 스프라이트시트 보행 애니메이션을 반복 재생한다. Phaser 기본 애니메이션 시스템을 사용하며 별도 Spine 런타임은 추가하지 않는다.

### 2026-09-23 웨이브 회고 연결(로컬·미배포)

- 실제 소환 결과를 웨이브 보상 선택과 연결했다.
- 테스트 134개와 웹 빌드는 통과했으며 실제 플레이 화면과 포터블 패키징은 미검증·미실행이다.

### 2026-09-22 v0.4.1 소환 전 판단띠

- 실제 족보·문양·유닛 공격력과 현재 적 수·본진 HP를 연결한 소환 판단띠를 추가했다.
- 목표 화면은 `docs/design-references/2026-09-22_소환전판단_목표화면.png`에 보관한다.
- 자동 테스트 130개, 웹 빌드, 포터블 패키징을 통과했다. 실제 플레이 육안 검수는 미실행이다.

### 2026-08-08 SFX/VFX 공용 리소스 반영

- 워크스페이스 공용 SFX/VFX 카탈로그에 PokerStrike 리소스를 등록했다.
- 프로젝트 문서 `docs/sfx-vfx-candidates-20260808.md`에 SFX 8개, VFX 13개 후보와 런타임 매핑 상태를 기록했다.
- 깨진 인코딩의 기획서를 정상 UTF-8 문서로 정리하고, 현재 SFX/VFX 적용 상태를 반영했다.

### 2026-07-27 UX 개선 반영

- 패 조합 선택 전에 공격 타입과 전장 효과를 한 줄로 연결해 선택 전 예측과 결과 연출의 거리를 줄였다.

### 2026-07-15 v0.4.0 Kenney SFX 적용

- Kenney Interface Sounds와 Digital Audio의 CC0 효과음을 `src/assets/audio/kenney/`에 프로젝트용 파일명으로 배치했다.
- `GameScene.preload()`에서 오디오 에셋을 로드하고, `UIScene`과 `GameScene`의 주요 입력, 전투, 결과 이벤트에 `playAudioCue()`를 연결했다.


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

## 2026-11-21 UI 구성 개선 — 카드 판단과 소환 행동

기존 소형 규칙 표 대신 실제 카드 5장과 소유 타워 아트로 시작 화면을 구성했다. 제목·한 문장 목표·게임 시작을 순서대로 배치했다. 하단 판단 영역은 208→280 논리 픽셀, 카드 높이는 64→94, 숫자는 26→34로 확대했다. 내 패와 공용패·무덤 수를 분리하고, 족보·소환 타워·문양을 소환 행동 가까이에 두었다. 소환/교체 버튼은 행동 이름·골드 아이콘·실제 비용을 표시한다. 작은 행동 영역에는 장식 프레임을 늘리지 않고 조용한 버튼 면을 사용하며, 시작 버튼의 기존 PNG 장식은 원래 비율로 표시한다.

전장은 표시 카메라만 0.9배로 줄였다. 7×9 칸, 76px 월드 칸 크기, 사거리·적 이동·포커 판정·경제 계산은 유지한다. 포인터를 같은 월드 칸으로 역변환하고 타격 표시는 화면 좌표로 투영한다. 전체 보상/결과 화면은 1.0배로 돌아오며 보상 완료 후 0.9배와 카드 패널을 복구한다. 보상 화면에서 세 번째 선택지가 새 패널에 가려지지 않게 기존 HUD를 잠시 숨긴다.

좁은 화면에서 소리 버튼이 통화를 가리던 문제는 왼쪽 여백 배치로 해결했다. 소환 결과 프레임을 원본 크기로 되돌리던 절대 scale 트윈은 제거했다. 튜토리얼의 교체 설명은 현행 계산(교체 비용 증가, 다음 소환 비용 할인)과 일치하도록 바로잡았다. 규칙 자체를 바꾸지는 않았다.

레퍼런스: [Balatro 공식 Steam](https://store.steampowered.com/app/2379780/Balatro/)의 실제 카드/점수 화면, [Slay the Spire 공식 Steam](https://store.steampowered.com/app/646570/Slay_the_Spire/)의 실제 전투 화면을 RAM에서 확인했다. 채택: 패와 판정·주 행동의 관계, 전장과 상태 정보 분리. 제외: 상업 아트·문구·정확한 화면 복제와 타 게임 규칙. 차별화: 기존 PokerStrike 판타지 타워, 금색 타이틀, 문양별 카드와 세로 전장 유지. 새 생성 이미지와 상업 이미지 복사는 없다.

검증: Vitest 146/146, Vite build 통과. 변경 전후 640×960/800×1200/1280×960 화면을 RAM에서 확인하고 1280×720도 추가 확인했다. 네 크기 모두 실제 포인터 시작→튜토리얼 3단계→자연 첫 웨이브, 63칸 카메라 왕복, 소환 비용/1타워 생성, 타워 선택·드래그, 교체 비용/5장 유지, 마법 7장 소모, 세 번째 보상 선택과 복귀, 결과 카메라 복귀를 확인했다. 보상 진입과 이후 결과는 격리 테스트 상태로 호출했으며 자연 전체 런 완주는 아니다. 모든 자동 실행은 시작 전 --mute-audio를 적용했다. 스크린샷 파일은 저장하지 않았다.

최종 웹 출력: C:\work\project-resume\games-latest\16_PS\dist. 전체 68개 파일 manifest SHA256: 29650109a6eb13e941dcf8e5f6bb501a4454fa1717bf429157716963f46ee1db. 전체 파일별 해시와 변경 소스 전후 해시: C:\Users\bada\Documents\Codex\2026-10-20\new-chat\ui-quality-16-payload.json. 기존 EXE와 버전은 프로젝트 웹 검증 규칙에 따라 유지한다. 세부 체크: C:\Users\bada\Documents\Codex\2026-10-20\new-chat\ui-quality-16-results.json.

제한: 자연 후반 웨이브/전체 보상 조합/저장 복구/장시간 밸런스·네이티브 Electron IPC는 이번 범위에서 검사하지 않았다. 화면 검수는 주관적 판단이며 자동 테스트가 미적 품질을 보증하지 않는다.


<!-- GAME-METRICS-20261121:START -->
## 로그·지표·피벗 측정 구현 — 2026-11-21

로컬 로그 수집과 오프라인 피벗 집계를 실제 코드에 연결했다. 자동 QA는 사람 성과 자료와 분리한다. 이벤트·필드·공식·피벗의 기계 판독 계약은 GAME_METRICS_PLAN.json이다.

| 지표 | 분자/분모 또는 집계 | 단위 |
|---|---|---|
| 종결 스테이지의 클리어 비율 | win인 distinct run_id / win/loss인 distinct run_id | ratio_0_1 |
| 지불된 소환 중 실제 타워 배치 비율 | placed=true 소환 이벤트 수 / 비용 지불이 성공한 소환 이벤트 수 | ratio_0_1 |
| 지불된 소환의 실제 골드 비용 평균 | cost 합; 소환 보너스와 구분 / 성공한 비용 지불 이벤트 수 | gold/summon |
| 실제 손패·공유 카드를 소각한 마법 수 | magic_committed 이벤트 수 / 해당 없음: COUNT | count |
| 종결 스테이지 관찰 시간 중앙값 | 종결 monotonic_ms - 시작 monotonic_ms / 관찰된 종결 스테이지 쌍 수 | ms |

기본 표본은 human/playtest이며 QA·bot·automation·unknown을 섞지 않는다. 0 분모는 null, 종결 누락은 unresolved다. 같은 세션 단조 시계 시간은 pause/background를 포함한다. 사용자 이름·자유 입력·계정·IP·경로·원시 오류는 수집하지 않는다. 로그는 기존 게임 저장과 분리하고 외부로 전송하지 않는다.

검증: Vitest147/147 + final scoped5/5 + actual muted browser flow6events,0errors; retained hook QA 0.4.3-metrics2; current SDK1.0.1 actual storage/export/version/quota checks passed. 실행 로그: D:/CodexBuilds/current/game-metrics-16-runtime-qa.jsonl. 피벗: D:/CodexBuilds/current/game-metrics-16-pivots. 빌드: Vite production web build passed; 68 current dist files inventoried; actual dist app boot SDK1.0.1; no portable per project AGENTS.

제한: 현재 5개 실제 지표. 전체 골드 원장·웨이브 선택지 제공 분모·덱 소진 위험 노출은 후속 제안이다. paid 소환과 placed 타워를 구분한다. 타워 배치 실패 시 기존 비용 소비 규칙을 변경하지 않았다. 교체는 선택 모달 열기 대신 실제 카드 선택과 지불 뒤 기록한다. 준비 단계는 스테이지 승패 분모에 포함하지 않는다. 브라우저 QA는 실제 버튼/타워/카드 변경을 사용했고 종결은0HP 제어 fixture이다. 자연 스테이지 완주 수치가 아니다. 프로젝트 정책에 따라 웹 빌드만 갱신했다. EXE 미생성/미교체. 런타임 검증은 source Vite renderer이며 최종 웹 번들 해시/포함 문자열은 별도로 확인했다.

<!-- GAME-METRICS-20261121:END -->

## 2026-11-21 애니메이션 실제 연결 감사 — 기존 소환·타격·획득 feedback 유지

UnitManager의 420ms 소환 ring/spark와 CombatManager의 실제 타격·투사체, UIScene의 bounded floating feedback/종료 cleanup을 유지한다. 포커 판정→소환 선택의 기존 세로 화면 흐름을 보존한다.

현재 웹 정본 renderer에서 실제 제목→3단계 안내→자연 첫 wave→유료 소환 1회를 실행했다. RAM 화면에서 생성 ring→정착 tower와 시간 경과한 적 wave를 확인했고 summon 계측은 1회였다.

검증 한계: 후반 전투·모든 magic·전역 감소 모션은 재검증하지 않았다. 웹 전용 전달 범위 유지, 새 portable 없음.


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
