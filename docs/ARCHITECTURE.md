# Cleared — 아키텍처

## 1. 구성 요소

```
Jira 이슈 화면
  └─ jira:issuePanel (custom UI, static/app)  ──invoke──▶ ui-resolver
                                                          │
Rovo 채팅/에이전트 ──action 4종──▶ Forge functions ──▶ ┌───▼────────────────┐
서드파티 MCP 클라이언트 ─rovo:mcp──┘                    │  src/core (순수 엔진) │
                                                       │  gate.js, receipt.js │
                                            Forge storage (storage:app)  │
                                                       └────────────────────┘
Jira REST API (read:jira-work) — 이슈 summary/description(ADF)만 읽음
```

| 파일 | 역할 |
|---|---|
| `manifest.yml` | 모듈 선언: issue panel, action 4, rovo:mcp, rovo:skill, rovo:agent, function 5, `app.rovo` |
| `src/core/gate.js` | 인수 조건 파싱, 증거 검증·추가, 면제, 판정, 게이트 |
| `src/core/receipt.js` | SHA-256 영수증 해시체인 생성·검증 |
| `src/index.js` | Forge 진입점(패널 resolver + action 4종), Jira ADF→텍스트 |
| `static/app/index.html` | 패널 UI (조건별 판정·차단 사유·영수증) |
| `skills/ship-readiness-review/SKILL.md` | Rovo 스킬(에이전트가 쓰는 절차) |
| `test/gate.test.js` | 순수 엔진 테스트 11개 |

## 2. 데이터 모델 (Forge storage, 키 `cleared:<ISSUE_KEY>`)

```js
{
  issueKey: "OPS-142",
  criteria: [{ id:"C1", text:"retries stop after 3 attempts", required:true, checkedInSource:false }],
  evidence: [{ id:"E1", criterionId:"C1", kind:"test_run", outcome:"pass",
               reference:"https://ci/123", note:"staging", recordedAt:"2026-12-12T…", recordedBy:"accountId" }],
  waivers:  [{ criterionId:"C3", reason:"covered by regression suite T-88", waivedBy:"accountId", waivedAt:"…" }],
  receipts: [{ seq:1, issueKey, ready:false, blockers:[["C1","missing"]], criteria:[["C1","missing",[]]],
               issuedAt:"…", issuedBy:"cleared", prevHash:"GENESIS", hash:"…" }]
}
```

- 이슈 설명이 바뀌어도 기존 증거는 보존합니다(조건 id가 C1… 순서 기반이라, 조건이 삽입되면 매핑이 밀릴 수 있음 → **알려진 한계**로 README에 명시. v2에서 조건 텍스트 해시 기반 id로 개선).

## 3. 판정 알고리즘 (`evaluate`)

```
조건마다:
  waiver 있으면        → waived(사유)
  증거 0건             → missing
  fail 증거 1건 이상    → contradicted(최신 fail 증거 인용)
  pass 증거 0건        → missing(unknown만 있음)
  최신 pass가 14일 초과 → stale
  그 외                → satisfied(최신 pass 인용)
게이트:
  조건 0개             → BLOCKED("조건 없음")
  필수 조건 중 satisfied/waived 아닌 것 → BLOCKED(차단 사유 목록)
  전부 통과            → READY
```

- `staleDays=14`는 상수(코드 한 곳). 심사 데모에서 "오래된 통과 증거는 통과가 아니다"를 보여주는 장치입니다.
- 모든 판정은 `now`를 주입받아 **결정론적**입니다 → 같은 입력이면 같은 영수증 해시(테스트로 고정).

## 4. 영수증 해시체인

```
hash_n = sha256( hash_{n-1} ‖ canonical({seq, issueKey, ready, blockers, criteria, issuedAt, issuedBy}) )
```
- `canonical()`은 키 정렬 JSON → 같은 판정은 항상 같은 해시.
- `verifyChain()`은 첫 불일치 seq를 반환 → 패널/에이전트가 "chain broken at 1"을 보여줄 수 있습니다.
- 이건 "감사 로그"가 아니라 **판정의 변조 탐지**입니다(Countercheck·Quorum과 같은 사상이지만 대상이 Jira 릴리스 결정).

## 5. Forge 모듈·권한

| 모듈 | 설정 |
|---|---|
| `jira:issuePanel` | custom UI(`resources: main → static/app`), resolver `ui-resolver` |
| `action` ×4 | `get-ship-readiness`(GET), `record-evidence`(CREATE), `list-blockers`(GET), `waive-criterion`(UPDATE) |
| `rovo:mcp` | 위 action 4개를 MCP 도구로 노출(앱당 1개 제한 준수) |
| `rovo:skill` | `skills/ship-readiness-review`, dependencies = action 3개(면제는 스킬에서 제외 — 사람 결정) |
| `rovo:agent` | 프롬프트에 "증거 없이는 통과 없음" 규칙, 스킬+action 연결 |
| `app.rovo` | tag `cleared`, description·keywords (2027-01-05 의무화 대응) |

권한 스코프: `read:jira-work`, `write:jira-work`, `storage:app`. Confluence/TWG는 2차(추가 스코프 필요).

## 6. 보안·개인정보

- Jira 이슈 본문·댓글 참조를 Forge storage에 저장합니다(Atlassian 인프라, `storage:app`). 외부 전송 없음.
- `accountId`만 저장하고 이름·이메일은 저장하지 않습니다.
- 에이전트에게 "증거를 지어내지 말 것", "면제는 사람 사유 필수"를 프롬프트·스킬 양쪽에 못박았습니다.
- 시크릿 없음. 영상·저장소에 토큰 금지.

## 7. 2차 목표 (시간이 남으면)
1. **Marketplace 게시 보너스**: 무료 앱으로 listing 심사 제출 → 리뷰 티켓 링크를 제출물에 기재.
2. **Teamwork Graph 소비**: 관련 목표·결정을 조건의 근거로 제안(읽기 전용, 사람이 승인).
3. 조건 id를 텍스트 해시 기반으로 바꿔 설명 편집에 강하게.
