# PokerStrike 오디오·확정 피해 피드백 — 2026-11-07

범위: C:/work/project-resume/games-latest/16_PS, origin KeeCOr/16_PokerStrike.git, branch codex/bgm-audio-20261018. current-release 기존0.4.2/sourceRoot와66payload·135tests 검증 기록을 직접 읽어 배정 근거와 대조했다. registry에16항목 없음, 별도CODEX-NAVIGATION-GUIDE 없음. 부모가 확인한 source authority를 따른다. 구 games 복제본과 다른 dirty/deleted 아트·사용자 상태는 보존한다.

## 기대·수정 경계
새 원곡/효과음/그림/투사체를 만들지 않는다. 기존 음악·Kenney8·아트/VFX/방패·방어 계산/확률·RNG/저장 불변. 실제 takeDamage 전후HP 차이와 방패 감소를 관찰하여 표기만 교정한다. 완전 방패 흡수는 방패10/SFX0, 부분 흡수는 -HP · 방패흡수량, KO는 실제 남은HP까지만 표기한다. slow/stun 상태 표시는 별도 무음이며 같은 HP피해를 중복해서 울리지 않는다. 기존 투사체96상한/impact260ms/text620ms18상한 유지.

효과음은 scene-owned Phaser sound.add/play handles, 전역6voice cap, 최대2.5초, complete/error/destroy/rejected false/throw 만료 정리. locked일 때 대기열을 만들지 않고 false 반환. mute/volume0/blur/hidden/scene pause·sleep/shutdown·destroy에서 중지하며 복귀 후 재생하지 않는다. scene create 명시적 begin으로만 종료 gate 재개. 음악은 기존 GameBgm API를 유지하고, 음악/효과음 개별 버튼만 추가했다. 새 UI 버튼은 DOM top-right, 게임 route나 입력 타이밍은 바꾸지 않는다.

## 계획 및 검증
1. baseline135/135를 먼저 실행.
2. 실제 Enemy.takeDamage 통합 fullshield/partialarmor/lethalHPcap과 scene sound 수명주기 RED→GREEN. 실제 UIScene 소비 회귀에서 첫 피드백 목록 미초기화 오류를 RED로 재현하여 국소 초기화 보완.
3. 기존전체 tests/build, actual source browser, 기존 npm run dist와 ASAR 내용 일치, 실제 최종 EXE entry 확인 후 기록. 릴리스 명시 요청이므로 AGENTS 버전 규칙대로0.4.3, 단일최종 D:/CodexOutputs/PokerStrike/PokerStrike.exe 사용. 이전 최종은 기존 helper의 성공교체 정책으로 보존한다.

최종 `npm test` 145/145 (35 files), 새10회귀 RED→GREEN. 저장된 음악 mute와 음악 모듈 로드 순서 경계도 회귀로 확인했다. `npm run build` 통과. 별도 TypeScript/typecheck 명령 없는 JavaScript 프로젝트다. 독립 읽기 전용 리뷰에서 재현 가능한 P1/P2 없음(리뷰어는 별도 실행검사를 하지 않음).

## 실제 화면 참고 (메모리에서 직접 확인)
- [Slay the Spire 공식 Steam](https://store.steampowered.com/app/646570/Slay_the_Spire/) screenshot1: Silent45/82 HP와enemy114/114 HP, 전투상태/설정의 분리. 채택: 실제 상태 수치를 구분해서 표시. 제외: 상업 캐릭터/전투 레이아웃 복사.
- [Balatro 공식 Steam](https://store.steampowered.com/app/2379780/Balatro/) screenshot1: TwoPair40×2/score와Options 분리. 채택: 결과 숫자의 의미를 명확히 하고 설정은 별도 작은 제어. 제외: 효과/보드/아트 복사.
차별: PokerStrike 포커 족보 타워·세로보드·현재 Kenney음/기존 원곡을 유지하고 방패와 실제HP 감소만 구분한다. 새 에셋 없음.

## 직접 실행 QA
- source Edge headless1context,1440×900/1280×681/390×844. 실제 타이틀 시작→튜토리얼→소환1unit 입력, 기존 아트와 두 소리 버튼 확인. original BGM AudioBuffer73.846125s/loop true/source1, 원곡 재작성0.
- 실제 GameScene CombatManager와 실제 Enemy.takeDamage prototype/UIScene event 경로에 격리 target fixture 사용: shield20→10/HP20유지/방패10/음0; shield3→0/HP20→13/-7·방패3/양수 타격음1. 이 경계는 자연 웨이브에서 방패 적을 기다린 검사와 구분한다.
- 효과음 mute에서 acceptedfalse/새 source0, 음악 mutefalse 유지; volume0/blur/hidden중focus도 acceptedfalse, 복귀 voices0. 실제 결과 화면의 다시시작 클릭 후 HP100/unit0/voices0/피드백0. 결과 화면은 기존 _gameOver 진입을 호출했으므로 자연 전체플레이 완료로 주장하지 않는다.
- JS/HTTP 실패0, 캡처는 메모리 전용/파일0. 소유 Edge/Vite 종료, 다른 사용자 창/저장 보존. 전체 경기·저장복구 전수검사 없음.

## 배포 검증
기존 `npm run dist` 성공. 최종 v0.4.3 `D:/CodexOutputs/PokerStrike/PokerStrike.exe` 106,253,347 bytes, SHA256 `82b88796da6de0f262922ad52d2149b8196e3e217fa98c8cad73ca70ae6a9c90`, delivered2026-11-06T19:34:37.977Z. 현재 dist+electron main69/69가 ASAR와 byte일치, ASAR SHA256 `7c3c558a033bd41032c856088683726d3af85e3616bce0dbb335c8b48baec640`. source composite `586d9329a1c5b3db61b9373060f0f99b34180e84132e89729c83a78221260ef2`. 최종 EXE CDP에서 초기 canvas/load 완료 후 reload하여 메뉴 시작을 실제 클릭했다. original BGM73.846125s/loop true/source1 및 개별 버튼2, entry index-BANipVKa.js 확인. 실제 final 앱의 HTTP파일68/68 SHA가 현재 dist와 일치, JS/HTTP오류0. 창 close로 정상종료 후 portable64740/모든 PokerStrike프로세스0·49216listener0 확인. native는 entry/원곡/제어/배포파일 확인이며 shield fixture와3sizes는 앞선 source browser 검증과 구분한다. 원곡 제작JSON/GeneralUser라이선스/Kenney출처 README를 public/audio로 동봉.
