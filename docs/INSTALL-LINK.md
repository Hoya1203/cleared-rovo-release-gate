# Install Cleared (for judges)

Codegeist 2026 submission · Atlassian Forge app for Jira + Rovo.

1. Open the install link below (it points at the latest production deployment, **v2.3.0**). Sharing is on, so any Jira Cloud site can install it; the app requests Jira only.
2. Open any Jira issue → **Apps → Ship readiness**.
3. Put `Acceptance criteria` in the issue description as a heading with bullet items; the panel lists each criterion as `missing` until evidence is recorded.
4. With Rovo enabled, ask the **Cleared** agent "Can OPS-142 ship?" — same verdict, plus a receipt hash. Recording evidence raises a confirmation card, and a human has to approve it.

The same link is attached to the Devpost submission under "Additional info" (the form's link box is limited to 255 characters, which is why it also lives here).

---

# Cleared — 설치(공유) 링크 / 배포 상태

업데이트: 2026-12-13 23:50 KST

| 항목 | 값 |
|---|---|
| 앱 이름 | Cleared |
| App ID | `ari:cloud:ecosystem::app/4c206901-d182-4770-89cf-a4fccd4af211` |
| Developer Space | Cleared Labs (`0bd6c585-5920-4796-89ef-d0219ec3270b`) |
| Production 배포 | **version 2.3.0**, 2026-12-13 14:46 UTC (KST 23:46) |
| 데모 사이트 설치 | `one-atlas-clfa.atlassian.net` (Jira), Installation ID `3d7d0ac9-584d-4cec-8c2b-2e8a68a232b0` |
| 배포 상태 | Sharing with anyone (누구나 설치 가능한 공개 링크) |
| 설치 대상 | Jira 만 선택됨 |
| 앱 상세 | Company `Cleared Labs` · support `https://github.com/Hoya1203` · privacy `https://docs.google.com/document/d/1Zyz7W8UzX5prI1kr0pxEout-gH70iW6fpcdfxWov7AM/view` · Stores personal data: **Yes** |

## 설치 링크 (심사위원 제출용, 최신 배포 2.3.0 기준)

https://developer.atlassian.com/console/install/4c206901-d182-4770-89cf-a4fccd4af211?signature=AYABeAtU3LXXSLG9Ht%2ByCk2ZtuEAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBej0OjSlHCOrRW0nebuyr0wAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDMSTZubVtI0dqtoyTwIBEIA7CgWhExBDHKZXXueQhI9IJrlliblQs5dmck%2FXeoPEKEPRpywr86RICzy0yblUc1CAohJf0eCESa6vyQ8AB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgGC8sZVD0kVFwJvYf4kS5dSAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMjahRsYnjUKPy5XPnAgEQgDvg5hu8EE0%2BJWR67WDpqMC9ZF2K1%2F%2BMNgjP4OUU9peljSSX8fAiMNtLZ5CgpZ09pSK2pQ8lzJGASXSRJgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAYuAJA3ao95BDHX6czU75VcAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAzdbyC1%2FKHXUjFEjgkCARCAO2Eq8TcjUxMvR1PcTJgAnHiryzTXYC%2BDwwXlaA2zBd7TMGwsdQYlx8lWhCpTWPF%2BOAghnVN8nISqX6MfAgAAAAAMAAAQAAAAAAAAAAAAAAAAALmt%2FwlxFW5pP8gmMTUS6y7%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJg%2BoZHxWcu2FiH0AW11JZX5wrmWYKkqe0XjkiWjZHRRSx64ywYFTknKzJzpPNGjBR3QIjTSaXuG9pfQFfk7DUa%2F8I%3D&product=jira

> 이 링크는 "Last deployed to production" 시점(2026-12-13 14:46 UTC)의 배포를 가리킨다.
> **다시 `forge deploy` 할 때마다 콘솔에서 Generate new link로 새 링크를 만들어야 한다** (이전 링크는 즉시 비활성화됨).
> 배포 제어 페이지: https://developer.atlassian.com/console/myapps/4c206901-d182-4770-89cf-a4fccd4af211/manage/distribution

## 데모 사이트에서 확인한 동작 (2026-12-13 23:48 KST)

- `PLAT-33510` (Ship readiness demo — checkout flow) 이슈 생성.
  설명: `Acceptance criteria` + 불릿 3개(Payment retries are idempotent / Staging smoke test passes / Runbook updated and reviewed)
- 이슈 화면 → **앱 작업 보기 → Ship readiness** 패널:
  - 게이트: **BLOCKED**
  - C1·C2·C3 모두 `missing — no evidence recorded`
  - footer: `receipt #1 · b4884e0a… · chain verified`
- 즉 Jira 읽기(ADF → 텍스트 → 기준 파싱) → KVS 저장 → SHA-256 영수증 체인까지 실서비스에서 동작 확인.
- 캡처: `browser/issue-panel-view-2026-12-13-234820.png`, `browser/install-link-page-2026-12-13-233905.png`
