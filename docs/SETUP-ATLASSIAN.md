# Codegeist 2026 — Atlassian 계정·환경 준비 (주호 님 10분 + 제가 이어서)

Forge는 **Atlassian 계정 + Forge API 토큰 + 앱을 설치할 사이트**가 있어야 로그인·배포·설치가 됩니다.
이 워크스페이스에서는 `forge lint`조차 "Not logged in"으로 막혀서, 아래 1~3만 해주시면 제가 4부터 끝까지 진행합니다.

## 주호 님이 해주실 것

### 1) Atlassian 계정
- https://id.atlassian.com/signup — 평소 쓰는 메일로 가입 권장(제출·알림을 한 메일함에서 관리).
- 이미 계정이 있으면 그대로 로그인.

### 2) Forge API 토큰 (스코프 지정)
1. https://id.atlassian.com/manage-profile/security/api-tokens
2. **Create API token with scopes**
3. 이름 `forge-codegeist`, 만료는 대회 이후(예: 90일)
4. App에서 **Forge** 선택 → 기본 권장 스코프 승인 → **Create** → **Copy**
5. 이 값을 **채팅에 붙여넣지 말고 vault에 저장**해 주세요(이름 예: `FORGE_API_TOKEN`). 제가 vault에서 꺼내 환경변수로만 씁니다.

### 3) 사이트(개발용)
- 첫 `forge install --demo-site`가 **데모 사이트를 자동 생성**합니다(90일, 시드 데이터 포함). 별도 신청 불필요.
- 또는 https://developer.atlassian.com/cloud/ 에서 무료 Cloud 개발자 라이선스로 사이트 1개 생성.

## 제가 이어서 할 것 (토큰 받은 뒤)
```sh
export PATH=/workspace/.local/node-v24.24.0-linux-x64/bin:$PATH
export FORGE_EMAIL=<your-atlassian-account-email>
export FORGE_API_TOKEN=<vault에서 주입>

cd work/codegeist-2026
forge register          # app.id 발급 → manifest.yml에 자동 기입
forge lint              # 매니페스트·모듈 검증
forge deploy -e production
forge install --demo-site --product Jira   # 데모 사이트에 설치
```
- 설치 후 Jira 이슈 하나에 `- [ ]` 체크리스트를 넣고 패널 확인 → 스크린샷/영상 촬영.
- 심사용 **설치 링크**: 개발자 콘솔 → 앱 → **Distribution → Sharing 켜기** → 링크 복사(production 배포여야 함).

## 제출 폼에 넣을 것 (제가 초안 작성, 주호 님 확인)
- 카테고리: **Apps for Software Teams**
- 보너스: **Best Agents — Rovo/Assignable agents**, **Best app with Atlassian MCP** (+ 가능하면 Marketplace)
- 설명(영문): 문제 → 증거 기반 판정 → 데모 링크 → 기술 요건 충족 방식
- 설치 안내: 데모 사이트 설치 → 이슈에 체크리스트 → 패널 → Rovo에서 "Can OPS-142 ship?"
- 영상: 5분 이내, **YouTube 공개**, 실제 동작 화면. 스킬은 심사위원 사이트에 Rovo가 꺼져 있으면 안 보이므로 **영상에서 에이전트 동작을 반드시 보여주기**

## 남은 결정 (주호 님)
1. 앱 이름을 `Cleared`로 확정할지 (대안: `Greenlight`, `Berth`)
2. Marketplace 게시까지 시도할지 (무료 앱 심사 리드타임 필요 → 12/20까지 결정 권장)
3. 영상 나레이션: 제가 영어 대본을 쓰고 화면 녹화는 제가 하되, 목소리는 주호 님 녹음이면 더 좋습니다(대회는 AI 음성 금지 규정 없음, 다만 본인 목소리가 자연스럽습니다)
