# app/

## 역할

Next.js App Router의 루트 레이아웃과 메인 클라이언트 페이지를 담당. 사용자 입력을 받아 `/api/transform`으로 병렬 요청을 전송하고 결과 카드를 실시간 표시하며, 디자인 토큰(CSS 변수)과 light/dark 테마를 글로벌 스타일로 관리한다.

## 주요 파일

- `layout.tsx` — Server Component. `metadata` 선언, 글로벌 폰트 CDN 링크(Pretendard Variable + JetBrains Mono), `<html lang="ko" data-theme="light">` 초기값.
- `page.tsx` — `"use client"` 메인 페이지. 텍스트 입력·톤 선택·컨텍스트 폼·결과 그리드·테마 토글·`⌘↵` 단축키. `Promise.all`로 톤 병렬 호출.
- `globals.css` — Tailwind v4 `@theme` 블록(폰트 토큰), `:root` light 변수 + `:root[data-theme="dark"]` dark 변수 (accent, bg, surface, text, border, hover, muted, danger 등).

## 연결 고리

- `page.tsx`는 `components/` 6개 import (ToneChip, ResultCard, ContextForm, DropZone, HistoryPanel, icons set)
- `page.tsx`가 **타입 `ContextValue`와 `ResultState`를 export** — `components/context-form.tsx`와 `components/result-card.tsx`가 import. 타입 변경 시 양쪽 동시 수정 필수.
- `page.tsx`는 `lib/tones.ts`의 `TONES`와 `ToneId` import.
- `globals.css`의 CSS 변수명(`--accent`, `--bg`, `--surface`, `--text`, `--border`, `--hover`, `--danger`, `--muted` 등) 변경 시 모든 컴포넌트의 `var(--*)` 참조도 함께 수정 필요.

## 등록 절차

- **새 페이지 라우트**: `app/` 아래 폴더 생성 후 `page.tsx` 추가.
- **새 API route**: 폴더 생성 후 `route.ts` + `export const runtime = 'edge'` 명시 (Cloudflare Pages 요구).
- **새 글로벌 폰트**: `layout.tsx` `<head>`에 `<link>` 추가 + `globals.css` `@theme` `--font-*` 토큰 갱신.
- **새 디자인 토큰(컬러·크기)**: `globals.css`의 `:root`와 `:root[data-theme="dark"]` 양쪽에 동일 이름으로 추가.

## 단일 진입점

- **모든 CSS 변수**: `globals.css`에서만 정의. 컴포넌트는 `var(--*)` 참조만.
- **페이지 메타데이터**: `layout.tsx`의 `export const metadata`에서만.
- **클라이언트 상태·API 호출 fan-out**: `page.tsx`의 `transform()` 콜백에서만.
- **테마 적용**: `page.tsx`의 `document.documentElement.dataset.theme = theme` 한 곳에서만 토글.

## 절대 금지

- `page.tsx` 상단의 `"use client"` 제거 금지 — `useState`/`useEffect` 등이 모두 깨진다.
- `layout.tsx`의 `<html lang="ko" data-theme="light">` 변경 금지 — 한국어 SEO/접근성, 초기 테마 적용 모두 영향.
- `globals.css`의 `@import "tailwindcss"` 또는 `@theme` 블록 제거 금지 — Tailwind v4 PostCSS-only 모드라 별도 config 파일이 없다. 토큰 정의가 통째로 사라진다.
- 외부 폰트 CDN(jsdelivr Pretendard, Google JetBrains Mono) URL 변경 금지 — Edge runtime에서 폰트 로드 fallback이 미흡, 한국어 가독성 직격타.

## 숨겨진 스펙

- **하드코딩 상수** (`page.tsx`): `SAMPLE_INPUTS` 3개, textarea `maxLength={1000}`, 초기 선택 톤 `["polite", "casual", "direct", "empathetic"]`.
- **API 계약**: `POST /api/transform` body `{ text, tone, context? }` → 응답 `{ result, model, tone }`. 자세한 shape은 [`app/api/transform/CLAUDE.md`](../app/api/transform/CLAUDE.md).
- **병렬 처리**: 선택된 모든 톤에 대해 `Promise.all`. 한 톤 실패해도 다른 톤은 계속 (`ResultState.error`로 카드 단위 표시).
- **테마 값**: `"light"` 또는 `"dark"` 두 가지만. `dataset.theme`이 다른 값이면 light 변수 fallback.
- **컬러 시스템**: 주로 hex + 일부 `oklch()` (`--danger`). dot 색상은 `lib/tones.ts`에서 oklch.
- **반응형 그리드**: 톤 칩 `grid-cols-4 max-sm:grid-cols-2`, 결과 카드 `grid-cols-2 max-lg:grid-cols-2 max-sm:grid-cols-1`.

@MISTAKES.md
