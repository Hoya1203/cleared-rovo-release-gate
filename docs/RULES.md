# Codegeist 2026 — 확정 규정 (Devpost 원문, 2026-12-13 확인)

## 일정
| 단계 | 시각 |
|---|---|
| 등록·제출 기간 | 2026-10-27 09:00 PT ~ **2026-12-22 12:00 PT = 2026-12-23 05:00 KST** |
| 심사 | 2027-01-05 13:00 PT ~ 2027-02-03 17:00 PT |
| 수상 발표 | 2027-02-15 전후 |
| 현재 참가자 | 10,000명 이상 (2026-12-13 기준 10,103명) |

## 상금 ($120,000+)
- 1등 $15,000 × 3, 2등 $8,000 × 3, 3등 $5,000 × 3
- **보너스 $1,500 × 24** — 4개 부문 각 6팀
  - Best Agents — Rovo/Assignable agents: `rovo:agent`, `rovo:agentConnector`, 또는 재사용 가능한 `rovo:skill`·`rovo:action` 모듈
  - Best app with Atlassian MCP: `rovo:mcp` 모듈로 MCP 서버 도구 노출(+ 오픈소스 SKILL.md 조합 가능)
  - Best apps with Teamwork Graph integration: TWG API로 데이터 연결/소비
  - Best Marketplace published app: Marketplace 게시 또는 심사 티켓 제출
- 참가상: Atlassian Developer Swag 300명(선착)
- 1등 팀은 Team 2027 (AMER) 티켓 2장(항공 미포함)

## 자격
- 거주지 법정 성년 이상. 한국 **가능** (제외국: 브라질·퀘벡·러시아·벨라루스·크림반도·쿠바·이란·북한·시리아·수단·미얀마 등 미국 제재국)
- 개인·팀·법인 모두 가능. 한 사람이 여러 팀/개인으로 중복 참가 가능
- Atlassian/Devpost 관계자·심사위원 및 그 가족 제외

## 만들어야 하는 것
- **Atlassian Forge 플랫폼 앱** + **Jira / Confluence / Jira Service Management / Bitbucket / Teamwork Graph / Rovo 중 최소 1개** 연동
- 카테고리 1개 선택:
  - Apps for Software Teams — 코드리뷰, 배포 인지, 이슈 트리아지
  - Apps for Business Teams — 마케팅·영업·HR·재무·법무
  - Apps for Specialized Industries — 의료·금융·제조·자동차 등
- 신규 앱이거나, 대회 시작(2026-10-27) 이후 Forge에서 재구축·업데이트된 앱 + Forge 매니페스트와 최소 1개 Forge 모듈 포함

## 제출물 (체크리스트)
- [ ] **설치 링크** — 심사위원·리뷰팀이 앱을 설치해 테스트할 수 있는 공유 링크. 절차: `forge deploy -e production` → 개발자 콘솔 Distribution에서 **Sharing** 켜기 → 링크 제출
- [ ] **데모 영상 5분 이내**, **YouTube에 공개(public)** 업로드, 실제 동작 화면 포함
- [ ] **카테고리 선택** + **보너스 부문 선택 및 해당 설명 자료**
- [ ] **설명** — 기능·동작, 주요 기술 요건 충족 방식
- [ ] **설치 안내** — 심사위원 환경에서 동작시키는 데 필요한 모든 설정 단계, 연동 설치
- [ ] (권장) 공개 저장소, 라이선스
- [ ] 영어로 작성 (한국어면 영상·설명·테스트 안내의 영어 번역 필수)

## 심사 기준 (각 20%)
1. **Technological Implementation** — 실제 동작하는 비자명한 구현인가 (얕은 래퍼/하드코딩 데모 경로가 아닌가)
2. **Design** — 완결된 제품 경험인가
3. **Potential Impact** — 실제 문제를 실제 사용자에게 푸는가, 데모가 그걸 증명하는가
4. **Innovation/Idea** — 참신한가, 기존과 다른가
5. **Presentation** — 영상이 end-to-end 동작을 보여주고 문제·대상·중요성을 전달하는가

Stage One은 주제 부합·필수 API/SDK 사용 여부를 pass/fail로 거릅니다.

## 운영상 중요한 사실 (커뮤니티 확인)
- 공유(설치) 링크는 **production 환경** 배포를 설치하므로 `forge deploy -e production`이 필요합니다. (개발 환경 배포는 공유 링크로 설치되지 않음)
- `rovo:skill`·`rovo:mcp`는 Preview지만 "fully supported"이며 production 배포 가능. **2027-01-05부터 `app.rovo`(tag·description·keywords) 필수** → 지금부터 넣어 두면 이후 배포가 막히지 않습니다.
- 스킬은 심사위원 사이트에 **Rovo가 켜져 있어야** 보입니다 → 영상에서 대신 보여주는 것이 안전합니다.
- Forge LLM 사용은 선택이며 크레딧을 주지 않습니다. Rovo로 대부분의 AI 기능을 대체할 수 있습니다.

## 심사에서 유리하게 쓰는 법
- "얕은 래퍼"로 보이면 Technological Implementation에서 깎입니다 → **결정론적 엔진 + 테스트 + 실제 Jira 데이터 왕복**을 영상에 넣습니다.
- 보너스 4개 중 2~3개를 한 앱으로 동시에 노리는 것이 기대값이 큽니다(24개 상금).
