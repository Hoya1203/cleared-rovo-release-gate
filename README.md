# Cleared — no issue ships on a guess

**Codegeist 2026 · Atlassian Forge for Jira.** Cleared turns "is it done?" into a decision you can audit. It reads the acceptance criteria from a Jira issue, records evidence for each criterion, and answers one question deterministically: **can this ship?**

- **Gate, not a summary** — every criterion is `satisfied`, `contradicted`, `stale`, `missing` or `waived`; the issue is `READY` only when no required criterion is blocking.
- **Evidence over opinion** — each criterion needs a reference a reviewer can open (test run, PR, page, manual check). No evidence, no pass.
- **Tamper-evident receipts** — every verdict is appended to a SHA-256 hash chain, so a later edit shows up as `chain broken`.
- **Same tools in Jira and in Rovo** — the issue panel, the `Cleared` Rovo agent and the MCP tools (`get-ship-readiness`, `record-evidence`, `list-blockers`, `waive-criterion`) all call one pure engine in `src/core/`.
- **Humans decide** — waiving a criterion requires a written reason; the app never flips a Jira status by itself.

Verified live on a Jira site (issue `PLAT-33510`): Rovo answered `BLOCKED`, evidence was recorded through the agent (with a human confirmation card), and the panel turned `READY` with `receipt #8 · chain verified`. Captures and the exact steps: [`docs/DEMO-CAPTURES.md`](docs/DEMO-CAPTURES.md). Architecture: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Install link for judges: [`docs/INSTALL-LINK.md`](docs/INSTALL-LINK.md).

```sh
npm test          # 11 unit tests on the pure gate/receipt engine
npm run build:ui  # panel UI bundle -> static/app/main.js
forge deploy -e production
```

---

# Codegeist 2026 — Cleared (작업 폴더)

> 대회: **Codegeist 2026: Build with context. Ship with confidence.** (Atlassian, Devpost)
> 마감 **2026-12-23 05:00 KST** · 상금 $120,000 + 보너스 $1,500×24 · 참가 등록 완료(2026-12-09, 개인)
> 앱 이름(가칭): **Cleared** — "No issue ships on a guess."

## 지금 상태 (2026-12-13 22:00 KST)

| 항목 | 상태 |
|---|---|
| 규정·일정·보너스 부문 확인 | ✅ `docs/RULES.md` |
| 아이디어 3안 비교·선택 | ✅ `docs/IDEAS.md` |
| 아키텍처 설계 | ✅ `docs/ARCHITECTURE.md` |
| Forge 매니페스트(패널 + action 4 + rovo:mcp + rovo:skill + rovo:agent + app.rovo) | ✅ `manifest.yml` (YAML·교차참조 검증 통과) |
| 순수 판정 엔진 + 영수증 해시체인 | ✅ `src/core/` |
| 단위 테스트 | ✅ **11/11 통과** (`npm test`) |
| 패널 UI | ✅ `src/ui/main.js` → esbuild 번들 `static/app/main.js` (`npm run build:ui`) |
| Rovo 스킬 지침 | ✅ `skills/ship-readiness-review/SKILL.md` |
| Forge CLI | ✅ `@forge/cli 16.1.0` (Node 24.24.0) |
| **forge login / lint / deploy / install** | ✅ 로그인 · lint 무결 · production **2.3.0** 배포 · 데모 사이트 설치 |
| 설치(공유) 링크 | ✅ **`docs/INSTALL-LINK.md`** (Sharing with anyone) |
| 데모 사이트 패널 동작 확인 | ✅ `one-atlas-clfa.atlassian.net` `PLAT-33510` → BLOCKED · missing ×3 · receipt chain verified |
| **Rovo 에이전트 실동작** | ✅ `Cleared` 선택 → "Can PLAT-33510 ship?" **BLOCKED** → 증거 기록(확인 카드 승인) → **READY** · `docs/DEMO-CAPTURES.md` · `docs/screenshots/demo-0*.png` 6장 |
| **공개 저장소** | ✅ **https://github.com/Hoya1203/cleared-rovo-release-gate** (Public, `main`) |
| **영상 · Devpost 제출** | ✅ 2026-12-14 04:14 KST — YouTube 공개 업로드 https://youtu.be/uvKe-QKZaEk · Devpost 제출 https://devpost.com/software/cleared-vqeb5r (Apps for Software Teams · Best Agents) |

## 로컬에서 지금 되는 것
```sh
export PATH=/workspace/.local/node-v24.24.0-linux-x64/bin:$PATH
cd work/codegeist-2026
npm test              # 11개 테스트
npm run build:ui      # 패널 UI 번들 → static/app/main.js
forge lint
export FORGE_EMAIL=<your-atlassian-account-email>   # FORGE_API_TOKEN 은 로컬 비밀 저장소에서
forge deploy -e production
```

## 다음 순서
1. ✅ 앱 등록·배포·데모 사이트 설치 (2026-12-13 완료, `docs/INSTALL-LINK.md`)
2. ✅ Rovo 시나리오 검증 완료 (2026-12-14 00:07): `Cleared` 에이전트로 BLOCKED → 증거 기록(C1·C2·C3) → READY → `receipt #8 · chain verified`
   - 증거 기록은 Rovo 채팅 경로로만 가능(패널은 읽기 전용). Rovo가 `record-evidence` 전에 **확인 카드**를 띄우므로 영상에서 "사람 승인" 장면으로 쓴다. 자세한 절차·기록값은 `docs/DEMO-CAPTURES.md`.
   - 패널에 직접 기록 버튼을 넣으려면 `forge deploy`가 필요하고 그때 설치 링크가 바뀐다 → 영상 촬영 후, 또는 새 링크를 감수할 때만.
3. ✅ 영상 2:04 촬영·YouTube **공개(Public)** 업로드 완료 (2026-12-14) — https://youtu.be/uvKe-QKZaEk
4. ✅ Devpost 제출 완료 (2026-12-14 04:14 KST) — https://devpost.com/software/cleared-vqeb5r (카테고리 Apps for Software Teams / 보너스 Best Agents + MCP 모듈 설명). 설치 링크는 Additional info 칸에 첨부, Try it out 칸은 255자 제한 때문에 저장소 문서 링크로 대체
5. ⚠️ 다시 배포하면 콘솔에서 **Generate new link**로 설치 링크를 갱신하고 Devpost도 수정할 것 (마감 2026-12-23 05:00 KST까지 수정 가능)

## 폴더 구조
```
manifest.yml                 Forge 모듈 선언
src/core/gate.js             판정 엔진(파싱·증거·면제·게이트)
src/core/receipt.js          SHA-256 영수증 해시체인
src/index.js                 Forge 진입점(resolver + action 4종)
static/app/index.html        이슈 패널 UI
skills/ship-readiness-review/SKILL.md
test/gate.test.js            엔진 테스트
docs/                        RULES · IDEAS · ARCHITECTURE · SETUP-ATLASSIAN
```
