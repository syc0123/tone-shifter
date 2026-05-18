# lib/

## 역할

Gemini API 호출과 톤 데이터를 중앙집중 관리한다. UI(`app/page.tsx`)와 API route(`app/api/transform/route.ts`)는 이 디렉토리의 두 모듈을 통해서만 톤 정보를 읽고 변환을 실행한다. Edge runtime(Cloudflare Workers/Pages) 호환 코드만 유지하며, 외부 통신은 Web `fetch`로만 수행한다.

## 주요 파일

- `gemini.ts` — Gemini REST API 클라이언트
  - `transformTone(input): Promise<TransformResult>` — 단일 톤 변환. multi-turn prompt(few-shot 4개 + 실제 input) 자동 구성.
  - `GeminiError` — 상태 코드(400/500/502)와 detail을 담는 에러 클래스. `app/api/transform/route.ts`가 catch해서 HTTP 응답으로 매핑.
  - `TONE_PROMPT_DESCRIPTION` — prompt 내 톤 설명(긴 문장). UI용 `Tone.desc`와 별개 — 두 값은 *역할이 다르므로 동기화 의무 없음*.
  - `postProcessOutput()` — 모델 응답에서 첫 줄 추출, 접두어·따옴표 제거.
- `tones.ts` — 톤 데이터
  - `ToneId` union (`"polite" | "casual" | "direct" | "empathetic"`)
  - `TONES: Tone[]` — 각 톤 `{ id, label, sub, desc, dot }`. UI 렌더링 source of truth.

## 연결 고리

- `gemini.ts` → `tones.ts`: `TONES`와 `ToneId` import. `describeTone()`에서 `TONES.find(t => t.id === tone)?.desc` fallback.
- `app/api/transform/route.ts` → `gemini.ts`: `transformTone`, `GeminiError`, `TransformContext` 사용.
- `app/api/transform/route.ts` → `tones.ts`: `TONES` 사용 (GET 응답).
- `app/page.tsx` → `tones.ts`: `TONES`, `ToneId` 사용.
- `components/tone-chip.tsx`·`result-card.tsx` → `tones.ts`: `Tone` 타입만.

## 등록 절차

### 새 톤 추가

1. **`tones.ts`** 수정:
   - `ToneId` union에 새 ID 추가
   - `TONES` 배열에 객체 추가: `{ id, label, sub, desc, dot: "oklch(...)" }`
   - `dot`은 반드시 `oklch()` 형식 (UI에서 컬러 indicator로 사용)
2. **`gemini.ts`** 수정:
   - `TONE_PROMPT_DESCRIPTION`에 새 ID와 prompt용 긴 설명 추가
   - (선택) `EXAMPLES`에 few-shot 1-2개 추가
3. **변경 불필요**: `route.ts`, `page.tsx`, `tone-chip.tsx` — 모두 `TONES`를 동적 순회.

## 단일 진입점

- **모든 Gemini API 호출**: `gemini.ts`의 `transformTone()`을 통해서만. route handler든 다른 코드든 직접 `fetch`로 Gemini 호출 금지.
- **톤 데이터 정의**: `tones.ts`의 `TONES`만. 다른 파일에 톤 메타데이터 하드코딩 금지.
- **`transformTone()`의 책임**: 입력 검증 → prompt 빌드 → API 호출 → 응답 파싱 → post-processing. 이 흐름의 어떤 단계도 외부로 분산 금지.

## 절대 금지

- **Edge runtime 비호환 코드**: Node API (`fs`, `path`, `require`, `__dirname`, Node `crypto` 등) 사용 금지. 외부 데이터는 `fetch`만, 암호화는 Web Crypto API.
- **`ToneId` 기존 값 이름 변경**: `"polite"` → `"politeness"` 같은 rename은 클라이언트 fetch tone 파라미터를 깨뜨린다. 기존 값은 **유지**, 새 톤은 **추가**만.
- **multi-turn `EXAMPLES` 순서**: `buildContents()`에서 user → model → user → model 교차 순서. 깨면 Gemini가 마지막 턴을 assistant로 오인.
- **`TONE_PROMPT_DESCRIPTION` ≠ `Tone.desc`**: 전자는 prompt 내부 어조 설명, 후자는 UI 칩 아래 짧은 안내. 함부로 dedup 금지.
- **`postProcessOutput` 정규식 임의 수정**: 한국어 콘텐츠를 잘못 제거할 위험. 변경 시 다양한 케이스 테스트 필수.
- **`MAX_INPUT_LENGTH` 무지성 증가**: 2000자 제한은 Gemini 토큰 효율·정확도 균형. 신중히.

## 숨겨진 스펙

### 환경변수

- `GEMINI_API_KEY` 필수. 없으면 `GeminiError("GEMINI_API_KEY is not configured", 500)`.
- `GEMINI_MODEL` 선택, 기본 `gemini-2.5-flash`. `gemini-2.5-pro`, `gemini-2.0-flash` 등 호환.

### 상수

- `GEMINI_ENDPOINT`: `https://generativelanguage.googleapis.com/v1beta/models`
- `DEFAULT_MODEL`: `"gemini-2.5-flash"`
- `MAX_INPUT_LENGTH`: `2000`

### `generationConfig`

```ts
{
  temperature: 0.3,
  maxOutputTokens: 2048,
  topP: 0.9,
  thinkingConfig: { thinkingBudget: 128 }
}
```

- `thinkingBudget: 128` — Gemini 2.5 thinking 모델 호환 필수. 0이면 reasoning 약화로 task drift, 큰 값은 출력 토큰을 잡아먹어 truncate.

### Prompt 구성

- `systemInstruction`: "당신은 한국어 메시지의 어조만 바꾸는 순수 텍스트 변환 함수입니다..." — 모델이 input에 응답하지 않도록 가드.
- `EXAMPLES` 4개 → user/model 교차 8턴 + 실제 input 1턴 = 총 9턴.
- 예시는 자연스러운 완결 문장 — 짧은 명령형 예시는 *의도적으로 제외* (오답노트 참조).

### Post-processing 흐름

1. 첫 줄만 추출 (`split(/\r?\n/)[0]`)
2. 접두어 제거: `^(변환|결과|변환된\s*문장|출력)\s*[:：-]\s*`
3. 양 끝 따옴표 제거: `「『"'"'""」』` 등

### 알려진 한계

- 단어 1-2개짜리 짧은 명령형(예: "내일까지 보내줘")은 모델 일관성이 낮다. 자연스러운 완결 문장(2문장 이상) 권장. 사례·시도 흐름은 [`MISTAKES.md`](MISTAKES.md) 및 README 사례 6.

@MISTAKES.md
