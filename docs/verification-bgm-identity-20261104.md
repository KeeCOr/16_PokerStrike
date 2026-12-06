# 16_PS BGM identity — 2026-11-04

한 장의 승부 — 포커 전투·비브라폰과 업라이트 베이스 스윙

- Replaced the exact runtime assets listed in `audio/BGM_IDENTITY_20261104.json`. Existing save data, gameplay, SFX and original source paths are preserved.
- Original MIDI hooks, game-specific lead rhythm, arrangement, instrumental colors and harmony; GeneralUser GS License v2.0 is included.
- Repeated source render + circular tail, -21 LUFS target, complete Vorbis decode, stereo 44100 Hz, peak and seam checks passed at media creation. Actual per-file measurements are in the manifest.
- Source integration only: existing executable has not been rebuilt. Native hardware listening and blind game identification remain unverified.
- Codex implemented this scope because the user directly requested the music changes. Existing unrelated dirty changes were retained.
- Active v0.4.2 checkout selected from the existing BGM branch and prior delivery evidence; the v0.4.1 backup checkout with staged deletion remains untouched.


## Resource and feedback verification — 2026-11-20

Retained existing first-stage tutorial timing, card costs/previews, battle summon/magic/payoff feedback and settings/audio tests. Fresh146/146 tests pass. Offline18audio paths decoded; card-select Vorbis overshoot requires interpreting existing runtime gain, not normalizing originals blindly. No final package rebuilt under explicit project release restriction. No new native runtime/layout or listening claim.

Codex implemented under the user’s direct request. Local only; no push or Drive upload. Existing concurrent dirty edits preserved. Audio metrics are offline decode/peak/RMS/seam indicators, not listening approval.
