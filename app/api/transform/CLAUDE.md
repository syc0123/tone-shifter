# app/api/transform/

## 역할

`POST /api/transform`: 한국어 텍스트와 톤을 받아 `lib/gemini.ts`의 `transformTone()`을 호출하고 변환 결과를 JSON으로 반환한다. 입력 검증과 `GeminiError → HTTP 상태` 매핑만 담당하고, 실제 비즈니스 로직은 `lib/`에 위임한다.

`GET /api/transform`: 지원하는 톤 목록(`TONES`)과 기본 모델명을 반환한다. UI(`app/page.tsx`)가 옵션 동적 렌더링용으로 호출.

## 주요 파일

- `route.ts` — POST 핸들러(JSON parse → `parseContext` → `transformTone` 호출 → 응답/에러 매핑) + GET 핸들러(TONES + defaultModel).

## 연결 고리

- `lib/gemini.ts`에서 `transformTone`, `GeminiError`, 타입 `TransformContext` import.
- `lib/tones.ts`에서 `TONES` 배열 import (GET 응답용).
- `app/page.tsx`의 클라이언트 fetch와 응답 shape 계약 일치 필수: 성공 `{ result, model, tone }` / 실패 `{ error, detail? }`.
- `GeminiError.status` → HTTP 상태 코드로 직접 매핑.

## 단일 진입점

- **톤 변환 API**: 이 route에서만. 클라이언트는 다른 엔드포인트로 Gemini를 호출하지 않는다.
- **Edge runtime 선언**: `export const runtime = "edge"`. 이 디렉토리에 새 route 추가 시에도 동일하게 명시.

## 절대 금지

- `export const runtime = "edge"` 제거 금지 — Cloudflare Pages는 Edge runtime만 지원. 누락 시 next-on-pages 빌드 단계에서 fail (또는 deploy 후 런타임 fail).
- 응답 필드명(`result`, `model`, `tone`, `error`, `detail`) 변경 금지 — 클라이언트가 이 키들로 데이터 추출. 변경 시 UI 깨짐.
- `parseContext()`의 trim 검증 완화 금지 — 빈 문자열이 prompt에 들어가면 모델 혼란.

## 숨겨진 스펙

### 환경변수
- `GEMINI_API_KEY` (필수). 미설정 시 `GeminiError("GEMINI_API_KEY is not configured", 500)`.
- `GEMINI_MODEL` (선택, 기본 `gemini-2.5-flash`).

### POST 요청 Body

```typescript
{
  text: string;              // 필수, trim 후 1~2000자
  tone: string;              // 필수, "polite"|"casual"|"direct"|"empathetic" 권장 (free-form 허용)
  context?: {
    recipient?: string;      // trim 후 값 있을 때만 prompt에 포함
    relationship?: string;
    purpose?: string;
  }
}
```

### POST 응답 shape

- **200**: `{ result: string, model: string, tone: string }`
- **400**: `{ error: "Invalid JSON body" }` 또는 `{ error: "text and tone (both strings) are required" }` 또는 GeminiError 400 (text 누락·길이 초과·tone 누락)
- **500**: `{ error: "GEMINI_API_KEY is not configured" }` 또는 `{ error: "Unexpected error", detail }`
- **502**: `{ error: "Gemini API call failed", detail }` 또는 `{ error: "Gemini returned an empty response" }`

### GET 응답 shape

```typescript
{
  tones: Tone[],                         // lib/tones.ts의 TONES
  defaultModel: string                   // process.env.GEMINI_MODEL ?? "gemini-2.5-flash"
}
```

### 검증 규칙

- POST: body가 JSON 파싱 실패 시 즉시 400. `typeof text !== "string" || typeof tone !== "string"`이면 400.
- `parseContext`(라인 17–28): `recipient`/`relationship`/`purpose` 각각 `typeof === "string"` AND `trim().length > 0`일 때만 포함. 모두 빈 경우 `undefined` 반환.

@MISTAKES.md
