# PokerStrike Next Improvement Instruction

Date: 2026-06-24

## Completed 2026-09-28 v0.4.1

- 소환 미리보기를 족보명과 지배 속성 아이콘만 남기는 간결한 표시로 바꿨다.
- 첫 타격·공격 유형·방어 위험을 위한 전장 데이터 재조회 경로를 제거했다.
- 검증은 변경 뒤 실행한다. 실제 플레이 육안 검수는 필요하다.

## Next Candidates

1. 강한 족보일수록 소환 순간을 더 명확하게 연출한다.
2. 종료 화면에 이번 판의 결정적 패와 다음 덱 조정 이유를 요약한다.

## Goal
Turn the current biggest project issue into a small, executable improvement batch. This file is intentionally scoped so the next worker can start without rereading the whole workspace audit.

## Instructions
1. Strengthen one complete card-to-attack action: hand selection, commit, strike impact, and result panel.
2. Add tests or deterministic examples for at least three hand outcomes and their combat effects.
3. Keep release docs aligned with the latest portable exe name after any gameplay code change.

## Completion Rules
- Do not include discarded projects in this batch.
- If gameplay, UI, systems, content, controls, build behavior, or project scope changes, update the project planning document and update log before build/release.
- If runtime source changes, run the nearest available validation and then perform the required build/package step from the project instructions.
- If a folder or asset looks ambiguous, document the decision instead of deleting it.
## Completed 2026-06-30 v0.2.0

- Completed the card-to-attack feedback loop for summon impact copy: hand selection result, unit role, rank impact, suit effect, combat hint, cost, and bonus economy are summarized in one result banner.
- Added deterministic feedback coverage for three hand outcomes: Straight frontline impact, Flush multi-target impact, and Four Kind piercing/armor-break impact.
- Verified latest release docs reference `PokerStrike_v0.2.0_portable.exe`.
- Validation: `npm test` passed 26 files / 112 tests; `npm run build` passed; `npm run dist` rebuilt `release/PokerStrike_v0.2.0_portable.exe`.


## 2026-09-18 전체 프로젝트 공통 완료 조건

1. **첫 5분 핵심 루프**: 시작 10초 안에 목표가 읽히고, 5분 안에 첫 판단→실행→결과→보상/손실→다음 목표가 한 번 완결되어야 한다.
2. **판단 전후 피드백**: 선택 전 예상 이득·위험·비용, 실행 직후 성공·실패·상태 변화, 결과 화면의 원인·변화·다음 점검 행동을 같은 흐름으로 제공한다. 정답을 자동 추천하지 않는다.
3. **출시 증거 패키지**: 테스트·빌드·첫 5분 수동 확인·대표 실행 화면·로딩/빈 상태/오류/저장 복귀·버전과 검증 날짜를 기록한다. 수행하지 않은 항목은 미검증으로 표시한다.

공통 기준 원문: `C:\Development\_workspace_docs\전체_프로젝트_공통_개선기준_2026-09-18.md`

## 2026-09-18 프로젝트별 고유 개선 3개
> 아래 세 항목은 이 프로젝트의 고유 우선순위다. 구현 후에만 완료로 표시한다.

1. 패 선택 전에 족보명·속성 아이콘 표시
2. 포커 족보가 전투 효과로 변환되는 순간을 강하게 연출
3. 한 판 종료 후 승부를 바꾼 패와 다음 덱 조정 이유 설명

## 2026-12-04 P2 구현 확인

마법을 누르기 전에 소각될 손패·공용패, 공용패를 먼저 채운 뒤 받을 손패와 부족 수, 남는 덱·버림패 수를 표시한다. 소각패는 재순환되지 않는다. 손패가 3장 미만이면 필요한 장수를 표시한다. 2026-12-05 실제 최종 0.4.5 검증 완료. 첫 마법으로 소각·보충·덱 잔여 예측 일치를 확인했다. 남은 판단 회고 제안은 기존 우선순위로 유지한다.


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
