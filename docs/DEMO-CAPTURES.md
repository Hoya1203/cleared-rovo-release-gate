# Cleared — 데모 사이트 실동작 검증 기록 (Rovo 에이전트 + 패널)

검증 시각: 2026-12-13 23:57 ~ 2026-12-14 00:07 KST
대상: `one-atlas-clfa.atlassian.net` / Jira 이슈 **PLAT-33510** ("Ship readiness demo — checkout flow")
앱: `ari:cloud:ecosystem::app/4c206901-d182-4770-89cf-a4fccd4af211` production **2.3.0** (재배포 없음 — 설치 링크 그대로 유효)

## 1. Rovo 에이전트가 실제로 살아 있음 (확인)

- 이슈 화면 우측 상단 `Rovo에게 질문하기` → 에이전트 전환 목록에서 **`Cleared`** 선택 가능.
- 에이전트 카드에 `manifest.yml`의 설명("Checks whether a Jira issue has evidence for every acceptance criterion before it ships")과 대화 시작 버튼("Can OPS-142 ship?" 등)이 그대로 노출됨.

## 2. 질의 → BLOCKED (스크린샷 `demo-01-rovo-blocked.png`)

입력: `Can PLAT-33510 ship?`

응답(요지):
- C1·C2·C3 모두 **missing** — "no evidence recorded"
- `Gate: BLOCKED — 3 criteria have no evidence`
- `Receipt: b4884e0a46f023b1d7bb21a1bcb90dbf1c6a66cbe2a2f7b5d0fa1d8bc0e6ba1c` (당시 영수증)

즉 Rovo → `get-ship-readiness` 액션 → Jira ADF 파싱 → 판정 → 영수증 해시까지 실서비스에서 동작.

## 3. 증거 기록 → READY (스크린샷 `demo-02-rovo-ready.png`, `demo-03-panel-ready.png`)

Rovo에 증거 기록을 요청하면 **바로 쓰지 않고 확인 카드(체크박스 3개 + `Confirm selected`)** 를 띄운다. 이는 `record-evidence`가 CREATE 계열 액션이라 Rovo가 사람 확인을 요구하는 동작이며, 데모 영상에서 "사람이 승인해야 기록된다"는 장면으로 그대로 쓸 수 있다.

확인 후 기록된 값:

| 기준 | kind | outcome | reference | note |
|---|---|---|---|---|
| C1 Payment retries are idempotent | test_run | pass | `demo-ci-2026-12-13` | unit tests 11 of 11 passed |
| C2 Staging smoke test passes | test_run | pass | `demo-staging-smoke-2026-12-13` | staging smoke test passed |
| C3 Runbook updated and reviewed | page | pass | `demo-runbook-review-2026-12-13` | runbook updated and reviewed |

> 데모용 식별자(`demo-…`)를 쓴 이유: 심사위원이 링크를 눌러 404를 보지 않게 하고, 실제 고객 증거와 섞이지 않게 하기 위함. 실제 사용 시에는 열어볼 수 있는 URL/ID를 넣는다.

응답(요지): C1·C2·C3 **satisfied**, `Gate: READY`, `Receipt: 3a9d0c7b01ed84f23ab1f943fc167e9b88f09eb533a642c0b953a5ad3f3e8ec5`

이후 이슈 화면 새로고침 → 앱 패널:
- **Ship readiness READY**
- ✓ C1 / ✓ C2 / ✓ C3 `satisfied — confirmed by E1/E2/E3`
- footer: **`receipt #8 · 3172d63adf26f21b2f2e9c6e44e0f95f… · chain verified`** (`demo-04-receipt-chain.png`)

## 4. 스크린샷 목록 (`docs/screenshots/`)

| 파일 | 내용 |
|---|---|
| `demo-00-panel-blocked.png` | Rovo 패널을 처음 연 직후 — 이슈 + 패널 BLOCKED(수정 전 기준선) |
| `demo-01-rovo-blocked.png` | Rovo `Cleared`가 "Can PLAT-33510 ship?" → BLOCKED, C1~C3 missing, receipt hash |
| `demo-02-rovo-ready.png` | 증거 기록 후 Rovo 응답 — satisfied ×3, `Gate: READY` |
| `demo-03-panel-ready.png` | 앱 패널 READY + C1~C3 satisfied + `receipt #8 … chain verified` (패널 영역 크롭) |
| `demo-04-receipt-chain.png` | `receipt #8 · 3172d63a… · chain verified` 확대 크롭 |
| `demo-00-panel-ready-full.png` | 위 상태의 전체 화면(이슈·패널·세부 사항 포함) |

## 5. 영상 촬영 시 알아둘 점

- **패널은 아직 읽기 전용**이다. `static/app/main.js`에 기록·면제 버튼이 없어, 증거 기록은 Rovo 채팅 경로로만 된다. (`src/index.js`에는 resolver `recordEvidence` / `waive`가 이미 있으므로 UI 버튼만 붙이면 패널에서도 가능 — 단, 붙이려면 `forge deploy`가 필요하고 그때 설치 링크가 바뀐다. 지금은 재배포하지 않았으므로 제출 링크 유지.)
- Rovo는 지시를 한 번에 다 이해하지 못할 때가 있다. 값이 길게 섞이면 이전 제안을 다시 띄우는 경우가 있었으니, 영상에서는 "C1/C2/C3 각각의 kind·outcome·reference"를 짧게 끊어 말하는 편이 안전하다.
- 확인 카드에서 `Cancel`을 누르면 아무것도 기록되지 않고 에이전트가 "기록을 건너뛰었다"고 답한다(실제로 그렇게 확인함).
- `waive-criterion` 데모는 일부러 하지 않았다 — 최종 상태를 READY로 깔끔하게 두기 위해서. 필요하면 C3 면제 사유를 넣어 `waived` 상태를 한 장 더 찍을 수 있다.
