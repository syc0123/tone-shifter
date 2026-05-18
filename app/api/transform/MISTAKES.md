# app/api/transform 오답노트

이 디렉토리에서 실제로 마주친 실패를 기록한다. CLAUDE.md(설계 규칙)와 분리된 이유: 편집 주기가 다르다 — 규칙은 드물게, 실패 기록은 자주 append.

<!-- 형식:
### YYYY-MM-DD — 실패 요약 제목
**증상**: 어떤 오동작이 나타났는지
**원인**: 왜 그랬는지
**해결**: 어떻게 고쳤는지
**교훈**: 다음에 조심할 것 (한 줄)
-->

### 2026-05-17 — Cloudflare Pages 환경변수 등록 후에도 API가 500

**증상**: dashboard에서 `GEMINI_API_KEY`를 Secret으로 등록했는데 `/api/transform` POST 시 500. 응답 body가 비어 있어 우리 `GeminiError → JSON` 매핑도 안 보임.

**원인**: Pages는 환경변수 변경 시 *기존 deployment에 자동 적용되지 않는다*. 새 빌드가 필요하다. 빈 commit을 push하거나 dashboard에서 Retry deployment 해야 env가 인입됨.

**해결**: Deployments 탭 → 최신 배포 우측 `···` → Retry deployment. 1-2분 후 동일 endpoint에서 4톤 모두 정상.

**교훈**: Pages env var는 빌드 시점에 inject된다. 등록 즉시 적용된다고 가정하지 말 것.
