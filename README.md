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
| 공개 저장소·영상 | ⛔ 아직 (영상 촬영·Devpost 제출 남음) |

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
2. 데모 사이트 `PLAT-33510`에서 남은 시나리오: 증거 기록(record-evidence) → pass 증거 → READY → 면제(waive) 흐름
   - 참고: 패널은 지금 읽기 전용이다. 증거 기록·면제는 Rovo 에이전트/액션 경로로만 가능하므로, 영상에서 Rovo가 켜진 사이트가 필요하거나 패널에 기록 UI를 추가해야 한다.
3. 영상 5분 이내 촬영·YouTube 공개 업로드
4. Devpost 제출 (카테고리: Apps for Software Teams / 보너스: Agents + MCP) + 설치 링크 첨부
5. 다시 배포하면 콘솔에서 **Generate new link**로 설치 링크를 갱신할 것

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
