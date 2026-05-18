# components/

## 역할

Next.js 클라이언트 컴포넌트 모음. 톤 변환 UI를 구성하는 6개 모듈로, 각각 독립적이면서 `app/page.tsx`의 전역 상태·타입 계약과 `lib/tones.ts`의 데이터 모델에 의존한다. 스타일링은 **`data-*` 속성 + Tailwind data 셀렉터 + CSS 커스텀 변수** 조합 패턴을 따른다.

## 주요 파일

- `tone-chip.tsx` — 톤 선택 칩. Props `{ tone: Tone, selected, onToggle, disabled? }`. `data-selected`로 스타일 분기, `tone.dot`(oklch)으로 컬러 indicator.
- `result-card.tsx` — 변환 결과 카드. `"use client"`. Props `{ tone: Tone, state: ResultState }`. `data-status`로 `idle`/`loading`/`done`/`error` 분기. 복사 버튼 + 모델 뱃지 + 글자수.
- `context-form.tsx` — 상황 컨텍스트 입력 폼. `"use client"`. Props `{ value: ContextValue, onChange }`. 접힘 토글. recipient·relationship·purpose 3 필드.
- `drop-zone.tsx` — OCR 드롭존 (placeholder, 미구현). `"use client"`. `data-hover`로 hover 상태. "예정" 뱃지.
- `history-panel.tsx` — 로컬 히스토리 (placeholder, 미구현). 하드코딩 `ITEMS` 4개 mock.
- `icons.tsx` — SVG 아이콘 팩토리. base props(width/height 14, strokeWidth 1.4, currentColor) 상속. **10개**: Copy, Check, Chevron, Sun, Moon, ImageIcon, HistoryIcon, Sparkle, Warn, Spinner.

## 연결 고리

### 타입 의존성 (변경 시 양쪽 동시 수정 필수)

- `ResultCard` ← `app/page.tsx`의 `ResultState` (`status: "idle" | "loading" | "done" | "error"`)
- `ContextForm` ← `app/page.tsx`의 `ContextValue` (`{ recipient?, relationship?, purpose? }`)
- `ToneChip`, `ResultCard` ← `lib/tones.ts`의 `Tone` 타입

### 아이콘 사용처

| 아이콘 | 사용처 |
|--------|--------|
| Copy, Check, Warn | `result-card.tsx` |
| Chevron | `context-form.tsx` |
| HistoryIcon | `history-panel.tsx` |
| ImageIcon | `drop-zone.tsx` |
| Sparkle, Spinner, Moon, Sun | `app/page.tsx` |

## 단일 진입점

- **모든 SVG 아이콘**: `icons.tsx`에서만 export. 다른 파일에 인라인 SVG 작성 금지.
- **톤 메타데이터(label, sub, desc, dot)**: `lib/tones.ts`의 `TONES`. 컴포넌트에서 톤 이름·색상 하드코딩 금지.

## 절대 금지

- `ResultState`의 `status` 값(`idle`|`loading`|`done`|`error`) 추가·변경 시 `result-card.tsx`의 분기 + `app/page.tsx`의 `setResults` 양쪽 동시 수정 필수.
- `ContextValue` 필드 추가 시 `context-form.tsx`의 `<Field>` 매핑·grid 레이아웃·placeholder까지 모두 동시 수정.
- `data-selected` / `data-status` / `data-hover` 속성명 변경 시 Tailwind `data-[*]:` 클래스도 함께 수정해야 스타일이 동작.
- `Tone.dot` 직접 변경 금지 — `lib/tones.ts`의 oklch 값이 source of truth. 컴포넌트는 `style={{ background: tone.dot }}`로 참조만.

## 숨겨진 스펙

### `"use client"` 패턴

- 사용: `context-form.tsx`, `result-card.tsx`, `drop-zone.tsx` (이벤트·상태 필요)
- 미사용: `tone-chip.tsx`, `history-panel.tsx`, `icons.tsx` (순수 렌더링, server component 가능)

### Props 계약 디테일

- `ToneChip`: `disabled`면 `opacity-50 cursor-not-allowed`. `running` 상태(page.tsx)와 연동.
- `ResultCard`: `state.status === "done"`일 때만 복사 버튼 활성. 복사 후 1400ms 동안 "복사됨" 표시 후 reset. `state.text.length` 푸터 표시.
- `ContextForm`: filled 카운터(0~3) 표시 — `{filled}/3 입력됨` 또는 `선택 입력 — 어조 정확도 ↑`.

### 접근성

- `ToneChip`: `aria-pressed={selected}`
- `ResultCard`: `aria-label="복사"` on copy button

### Placeholder 컴포넌트 (미구현)

- `DropZone`: `onDrop`은 `preventDefault`만, OCR 호출 없음. "예정" 뱃지로 명시.
- `HistoryPanel`: `ITEMS` 배열 하드코딩, "로컬 저장" 안내 텍스트만. localStorage 미연동.

@MISTAKES.md
