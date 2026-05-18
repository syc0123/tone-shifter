---
globs: **/*.tsx
---

# React 컴포넌트 패턴

본 프로젝트 `.tsx` 파일(`app/`, `components/`)에서 실제 관찰된 React 18 컴포넌트 작성 패턴. *언어 공통(`type` 선언, import 순서 등)은 [`typescript.md`](typescript.md) 참조.*

## `"use client"` 사용 기준

파일 최상단에 명시. **사용 조건**:

- `useState`, `useEffect`, `useCallback`, `useRef` 등 React hook 사용
- 이벤트 핸들러 직접 작성 (`onClick`, `onChange`, `onDrop` 등 — JSX 속성만으로 끝나면 server 가능, 함수 정의가 필요하면 client)
- `document`·`window`·`navigator.clipboard` 등 브라우저 API 접근

**사용 안 함 조건** (순수 렌더링):

- Props 받아서 JSX만 반환 (`components/tone-chip.tsx`, `components/history-panel.tsx`, `components/icons.tsx`)

판단 기준 단순화: *상태·이펙트·이벤트가 함수 형태로 본문에 있으면 `"use client"`, props만 받으면 빼라*.

## Props 타입 정의

파일 상단에 `type Props = { ... }`:

```typescript
type Props = {
  tone: Tone;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

export function ToneChip({ tone, selected, onToggle, disabled }: Props) {
  // ...
}
```

- **interface 금지** (`typescript.md` 참조)
- 콜백 prop 이름은 `on*` (`onToggle`, `onChange`)
- 선택적 prop은 `?:`, 기본값은 destructure할 때 `disabled = false` 같은 식으로 (props 타입에는 표시 안 함)

## 컴포넌트 export

- **named export 선호** — `export function ComponentName(...)` 형식.
- 메인 페이지·layout만 `export default function Page()` / `RootLayout()` (Next.js 컨벤션).
- 한 파일에 하나의 메인 컴포넌트. 작은 헬퍼 컴포넌트(`Field`, `Badge` 등)는 같은 파일에 inner function으로 두는 게 일관 패턴 (`context-form.tsx`, `drop-zone.tsx` 참조).

## className 빌더: 배열 join 패턴

조건부 클래스가 두 개 이상이면 `[...].join(" ")`:

```typescript
className={[
  "flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-left transition-colors",
  "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)]",
  "hover:enabled:bg-[var(--hover)] hover:enabled:border-[var(--border-strong)]",
  "data-[selected=true]:bg-[var(--text)] data-[selected=true]:text-[var(--bg)]",
  "disabled:opacity-50 disabled:cursor-not-allowed",
].join(" ")}
```

- `clsx`·`classnames` 같은 라이브러리 도입 안 함.
- 조건부는 `selected && "selected-class"` 또는 별도 변수로 분리.

## `data-*` 속성 + Tailwind data 셀렉터

상태 분기는 className에 조건 끼우는 대신 `data-*` 속성에 binding:

```jsx
<button data-selected={selected} aria-pressed={selected}>
```

Tailwind 클래스: `data-[selected=true]:bg-[var(--text)]` 같은 셀렉터로 분기.

본 프로젝트에서 사용되는 패턴:
- `data-selected` (`tone-chip.tsx`)
- `data-status` (`result-card.tsx`, 값: idle/loading/done/error)
- `data-hover` (`drop-zone.tsx`)
- `data-active` (`app/page.tsx`의 예시 칩)
- `data-theme` (`<html>` 루트, light/dark)

속성명 변경 시 className의 `data-[...]:` 셀렉터도 함께 수정 필수.

## CSS 변수 참조

직접 색상값 사용 금지. 모두 `var(--*)` 참조:

```jsx
className="bg-[var(--surface)] text-[var(--text)] border-[var(--border)]"
```

CSS 변수 *정의*는 [`app/globals.css`](../../app/globals.css)에만. 사용 가능한 변수 목록은 [`app/CLAUDE.md`](../../app/CLAUDE.md) 참조.

`color-mix(in srgb, var(--accent) 18%, transparent)` 같은 함수 혼합도 className 안에서 가능 (focus ring 등에서 사용).

## SVG 아이콘

- 모든 SVG는 [`components/icons.tsx`](../../components/icons.tsx)에서만 export.
- 다른 파일에서 인라인 `<svg>` 금지.
- 사용처: `import { Copy, Check, ... } from "@/components/icons"`.
- 새 아이콘 추가 시: `icons.tsx`의 base props(width 14, height 14, strokeWidth 1.4, `currentColor`) 상속.

## 접근성

- 클릭 가능한 버튼은 `<button type="button">` (form submit 방지).
- 토글 버튼은 `aria-pressed={selected}`.
- 아이콘 버튼은 `aria-label`로 의미 명시 (`aria-label="복사"`, `aria-label="테마 전환"`).
- 의미적 HTML 우선: `<article>`, `<header>`, `<footer>`, `<aside>`, `<nav>` 등 적절히.

## React hook 사용 가이드

- `useState`: 단순 상태. setter는 함수형 업데이트 (`setSelected(prev => ...)`) 우선.
- `useEffect`: 부수효과만. 의존성 배열 명시.
- `useCallback`: 자식 컴포넌트 props로 내려가는 함수만. 1회용은 굳이 감싸지 않음.
- `useRef`: 본 프로젝트에선 미사용. 도입 시 DOM 노드·mutable 값 보관에만.

## State lift 패턴

자식 컴포넌트는 자체 상태를 거의 갖지 않음. 부모(`app/page.tsx`)가 모든 도메인 상태를 보유:

- `text` (입력 텍스트)
- `selected: ToneId[]` (선택된 톤들)
- `context: ContextValue` (컨텍스트 폼)
- `results: Record<string, ResultState>` (변환 결과)
- `running: boolean` (변환 중 플래그)
- `theme: "light" | "dark"`

자식은 콜백을 받아 부모에게 변경 통지. *지역 UI 상태*(예: `ContextForm`의 펼침/접힘, `ResultCard`의 "복사됨" 일시 표시)만 자식이 관리.
