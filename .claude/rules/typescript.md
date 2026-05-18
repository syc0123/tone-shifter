---
globs: **/*.ts, **/*.tsx
---

# TypeScript 코딩 패턴

본 프로젝트의 `.ts` / `.tsx` 파일에서 실제로 관찰된 일관 패턴. *React 컴포넌트 특화 규칙은 [`react-components.md`](react-components.md) 참조.*

## Import 순서

세 그룹으로 위에서 아래로:

1. **외부 라이브러리**: `react`, `next`, 외부 npm 패키지
2. **`@/` alias 경로**: `@/lib/`, `@/components/` (TypeScript `paths`: `{ "@/*": ["./*"] }`)
3. **`type` 전용 import**: `import type { Foo } from "..."` 또는 `import { type Foo, fn }` 혼합

같은 그룹 안에서는 의미 단위(react → next → 외부 SDK)로 묶고, 각 그룹 사이 빈 줄은 선택. 실제 코드에는 빈 줄 없이 붙여 쓴 예가 더 많음 (`app/page.tsx` lines 3–10 참조).

## 타입 정의: `type` 선호

- `interface`는 *사용하지 않음*. union, struct, generic 모두 `type` alias.
- 외부 export 타입은 `export type Name = ...` 형식.
- discriminated union 패턴은 `status` 필드 + literal 사용:

  ```typescript
  export type ResultState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "done"; text: string; model: string }
    | { status: "error"; error: string };
  ```

  사용처에서 `state.status === "done"` 분기 후 `state.text` 접근 (타입 narrowing 의존).

## 에러 클래스 패턴

도메인 에러는 `extends Error` + 상태 코드·detail 필드:

```typescript
export class GeminiError extends Error {
  constructor(
    message: string,
    public readonly status: number = 500,
    public readonly detail?: string,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}
```

호출처에서 `instanceof GeminiError` 분기 후 `.status`를 HTTP 응답 코드로, `.detail`을 응답 body의 `detail` 필드로 매핑 (`app/api/transform/route.ts` 참조).

## 비동기 패턴

- **`async/await` 만 사용** — `.then()` chain 금지.
- 여러 비동기 호출 병렬화는 `Promise.all([...])` (예: `app/page.tsx` line 54–79 — N개 톤 동시 fetch).
- 예외 흐름은 `try/catch` 블록 + `instanceof` 분기. 예외 무시(empty catch) 금지.

## Edge runtime 호환 (Cloudflare Pages)

본 프로젝트 모든 `.ts`/`.tsx`는 Edge runtime에서 실행 가능해야 한다.

- **금지**: Node 전용 API — `fs`, `path`, `require`, `__dirname`, Node `crypto`, `child_process` 등.
- **허용**: Web 표준 — `fetch`, `Request`, `Response`, `URL`, `crypto.subtle`(필요 시).
- **환경변수**: `process.env.NAME` 직접 접근만. dotenv 같은 런타임 loader 금지.
- API route는 추가로 `export const runtime = "edge"` 명시 (자세한 건 `app/api/transform/CLAUDE.md`).

## 파일 헤더 주석

라이브러리 모듈은 상단에 JSDoc 블록으로 *역할 + 환경변수 + 런타임 호환성* 명시:

```typescript
/**
 * Gemini API thin client for tone transformation.
 *
 * One model call per invocation. Designed to be called in parallel from the
 * route handler when N tones are requested at once.
 *
 * Environment:
 *   - GEMINI_API_KEY (required)
 *   - GEMINI_MODEL   (optional, default 'gemini-2.5-flash')
 *
 * Runtime: Web fetch only — works on Node, Edge, and Cloudflare Workers.
 */
```

페이지·컴포넌트·route handler에는 헤더 주석 *생략*이 일반적 (역할이 파일 경로에서 자명).

## 인라인 주석 언어

- **영어**: 의도(intent)·기술적 설명·런타임 호환성 노트.
- **한국어**: 사용자 향 텍스트·도메인 용어·UX 설명. 정규식 절차 같이 잘게 나누는 경우도 한국어 OK (`lib/gemini.ts` `postProcessOutput` 참조).
- 두 언어 섞어도 무방 — *어느 게 더 자연스러운가*가 기준.

## 포맷

- 세미콜론: 항상 명시.
- 들여쓰기: 2-space.
- Trailing comma: 다중 행 객체·배열·함수 인자에서 사용 (Prettier 기본).
- 줄 길이: 강제하지 않음. 100자 근처 권장.

## 응답 파싱 안전성

외부 API 응답은 `as Type` 캐스팅 + optional chaining(`?.`):

```typescript
const data = (await response.json()) as {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
};
const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
if (!raw || !raw.trim()) {
  throw new GeminiError("Gemini returned an empty response", 502);
}
```

스키마 검증 라이브러리(zod 등)는 도입 안 함 — 토이 규모.
