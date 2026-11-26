# tone-shifter

> 같은 문장을 상황·관계에 맞게 **여러 톤으로 동시에** 변환해주는 웹 도구.

[![Status: Archived](https://img.shields.io/badge/status-archived-lightgrey)](https://github.com/syc0123/tone-shifter)
[![Made with Claude Code](https://img.shields.io/badge/built%20with-Claude%20Code-D97757)](https://www.anthropic.com/claude-code)
[![Next.js](https://img.shields.io/badge/Next.js-15.5.2-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)

---

> ⚠️ **Status**: 개발 중지 (Archived). MVP(4톤 병렬 변환 + Cloudflare Pages 배포)까지 완료 후 보류. 데모는 [tone-shifter.pages.dev](https://tone-shifter.pages.dev)에서 라이브 동작.

---

## 🎯 한 줄 요약 + 만든 이유

업무 채팅, 부탁 메일, 상사 보고 — 같은 말이라도 톤 하나로 받는 사람 반응이 갈린다. 매번 ChatGPT에 "이거 좀 더 정중하게 / 캐주얼하게 바꿔줘"를 묻는 대신, **한 번 입력하면 여러 톤 결과를 한 번에 비교**할 수 있게 했다.

본 프로젝트는 **AI 코딩 툴(Claude Code) 활용 평가용 1인 토이 프로젝트**다. 결과물의 완성도뿐 아니라 *AI와 어떻게 협업해 만들었는지*를 README와 커밋 히스토리에 투명하게 남기는 것이 핵심 목표다.

---

## 👥 타겟 사용자 / 해결하려는 문제

**타겟**: 슬랙·카톡·이메일을 자주 쓰지만 톤 조정에 시간이 새는 직장인·학생.

**문제 정의**:
- "이 말 무례하게 들리나?" 매번 ChatGPT 새 탭 켜기 귀찮다.
- ChatGPT는 한 번에 한 가지 톤만 보여줘서 비교 마찰이 크다.
- 받는 사람과의 관계·상황을 매 요청마다 풀어 설명해야 한다.

**해법**: 메타 입력(받는 사람·관계·목적) + N개 톤 병렬 출력 + 캡처 OCR(예정)로 마찰을 제거한다.

---

## ✨ 핵심 기능

### MVP (1차 목표 — 단일 사용자 시나리오)
- 단일 텍스트 입력 → **여러 톤(정중·캐주얼·직설·공감) 결과 동시 출력**
- 결과 카드 복사 버튼 한 번으로 복사
- 상황 컨텍스트(받는 사람·관계·목적) 선택 입력으로 어조 정확도 보정
- ⌘+Enter / Ctrl+Enter 단축키로 변환 즉시 실행

### 차별화 포인트 *(GPT 래퍼 인상을 피하기 위한 의도적 설계)*

| # | 기능 | 왜 차별화인가 |
|---|------|--------------|
| 1 | **상황 컨텍스트 메타 입력** | 받는 사람(상사/동료/거래처), 관계, 목적을 폼으로 받아 톤 보정 정확도를 끌어올린다 |
| 2 | **4톤 병렬 비교 UI** | 한 입력으로 정중·캐주얼·직설·공감 4톤을 동시 호출해 결과 카드를 그리드로 비교 — 한 번에 한 톤만 보여주는 일반 도구와의 핵심 차이 |

### 향후 로드맵
- **이미지 OCR 입력** — 카톡·슬랙 캡처 붙여넣기 → 원문 추출 → 톤 변환. Gemini multimodal로 동일 API에서 처리 가능 (CV 영역)
- **로그인 없는 히스토리** — localStorage 기반, 가입 마찰 0
- 사용자 정의 톤 프리셋 저장·공유
- 결과별 *"왜 이렇게 바꿨는지"* 설명 토글
- 영어·일본어 등 다국어 톤 변환
- 키보드 단축키 워크플로 추가 (⌘+Enter는 이미 동작, 톤 카드 ↑↓ 등)

---

## 🛠 기술 스택

| 영역 | 선택 | 채택 이유 |
|------|------|----------|
| 프레임워크 | **Next.js 15.5.2 (App Router)** | 처음 `create-next-app@latest`로 16이 설치됐으나 Cloudflare 어댑터 호환성으로 15.5.2로 다운그레이드 (*사례 5* 참조). App Router + API route + RSC를 한 레포에서 처리 — 1인 풀스택 친화 |
| 언어 | **TypeScript** | 채용 가산점 + LLM 응답 타입 안정성 |
| 런타임 | **React 18.3.1** | next-on-pages 어댑터의 안정 호환 범위 (React 19에서 다운그레이드) |
| 스타일 | **Tailwind CSS v4 (PostCSS-only)** | v4부터 config 파일 없이 PostCSS만으로 동작, 디자인 토큰은 CSS variable로 |
| LLM | **Google Gemini API** (`gemini-2.5-flash` 기본, `2.5-pro` 옵션) | 무료 티어 + 멀티모달 단일 엔드포인트 → OCR도 같은 API로 통합, 의존성 1개로 축소 |
| OCR | **Gemini multimodal `generateContent`** | 별도 Vision API 의존성 제거; 한국어 캡처 인식 품질 우수; Edge runtime에서 `fetch`만으로 호출 가능 *(실동작 예정)* |
| 배포 | **Cloudflare Pages** | 이미 계정·도메인 보유 → 셋업 마찰 0; Linux 빌드 컨테이너가 GitHub push 시 자동 빌드·배포 |
| 어댑터 | **`@cloudflare/next-on-pages@1.13.16`** | Next.js 15 대응 공식 어댑터. (Workers + OpenNext 1.19.10 시도는 Next.js 16 호환성으로 막혀 *사례 5*에서 교체) |
| CI | **Cloudflare Pages 자체 빌드** | main 브랜치 push 시 Pages가 Linux 컨테이너에서 자동 빌드·배포 — 별도 GitHub Actions 불요 |

> 📌 **데이터 정책 투명성 노트**: Gemini 무료 티어는 입력·출력이 Google 모델 학습에 사용될 수 있다 ([공식 문서](https://ai.google.dev/gemini-api/terms)). 본 데모는 사용자가 직접 입력한 톤 변환 콘텐츠를 보낸다는 점만 인지하고 사용해주세요. 민감 정보 입력은 권장하지 않습니다.

---

## 🤖 AI 코딩 툴 활용 내역

> 이 섹션이 본 프로젝트의 핵심 평가 포인트다. AI를 단순 자동완성이 아니라 **기획·설계·구현·문서화 전 과정의 공동 작업자**로 사용했다.

### 사용 도구
**Claude Code (Anthropic CLI)** — 터미널 기반 AI 코딩 환경. 파일 읽기/쓰기·git 작업·테스트 실행을 한 대화 안에서 처리.

### 단계별 활용 방식

| 단계 | AI 활용 방식 | 사람의 역할 |
|------|------------|------------|
| **기획** | 채용 글 요구사항 → 평가 축 추출 → 차별화 포인트 발산·수렴 토론 | 의사결정, 범위 결정 |
| **설계** | 기술 스택 선택 근거, MVP 범위 결정을 토론으로 진행 | 트레이드오프 판단 |
| **코드 작성** | Next.js 스캐폴드부터 API route·컴포넌트까지 AI가 초안 작성 | 리뷰, 수정 지시, 통합 |
| **디버깅** | 에러 메시지 + 컨텍스트 → AI가 가설 제시 → 검증 사이클 | 재현 환경, 검증 |
| **문서화** | 본 README, 커밋 메시지(Lore 포맷), CLAUDE.md 컨텍스트 유지 | 톤 조정, 사실 검증 |

### 의사결정 흐름 — 실제 사례

#### 사례 1: "GPT 래퍼" 인상을 피하기 위한 차별화 도출

> **질문**: "단순 톤 변환은 ChatGPT로도 되는데 이 프로젝트의 차별점은 무엇인가?"
>
> AI와 함께 발산 → 수렴한 결과:
> 1. 컨텍스트 메타 입력 (받는 사람·관계)
> 2. N개 결과 한 번에 비교 (병렬 스트리밍)
> 3. OCR 입력 (캡처 붙여넣기 — CV 영역)
> 4. 로그인 없는 히스토리
>
> 4개로 좁힌 뒤 **MVP에는 (2)번만 우선 포함, 나머지는 차별화/로드맵으로 단계화**하기로 결정. 결정 흔적은 `CLAUDE.md`의 "차별화 포인트" 섹션에 보존.

#### 사례 2: 배포 필요성 판단

> **질문**: "제출 요구는 'PRD + GitHub Repo'인데 배포까지 해야 할까?"
>
> AI 답변: 엄격히는 필수 아님. 하지만 (a) 웹 도구라 리뷰어가 직접 써볼 수 있는 가치가 크고, (b) "끝까지 출시한다"는 시그널이 강하며, (c) Next.js 정적·서버리스 배포는 비용이 사실상 0이라 ROI가 높다 → **배포 진행 결정**.

#### 사례 3: 배포 플랫폼·LLM 통합 의사결정 흐름

> **초안 (AI 권장)**: Vercel + OpenAI/Anthropic 별도 키 + Tesseract.js OCR. Next.js zero-config.
>
> **사용자 컨텍스트 반영**: 이미 Cloudflare 계정·도메인 보유 + Gemini 무료 키 발급 완료 → 권장 모두 뒤집기.
>
> **연쇄 트레이드오프**:
> - Cloudflare = Edge runtime 강제 → Tesseract.js(WASM) 후보 제외
> - Gemini는 멀티모달 단일 엔드포인트 → 별도 Vision API 의존성 제거, **LLM·OCR 모두 Gemini로 일원화**
> - `@cloudflare/next-on-pages`는 Next.js 15까지만 지원 → Next.js 16 호환되는 **`@opennextjs/cloudflare` 어댑터** 채택
>
> **포인트**: AI 초안 한 번에 끝나지 않고 사용자 컨텍스트를 한 번 더 반영해 *연쇄적으로* 결정을 뒤집은 흐름. 의존성 4개 → 2개로 정리. *(여기서 채택한 OpenNext 어댑터는 사례 5에서 Next.js 16 호환성 이슈로 next-on-pages로 다시 교체된다.)*

#### 사례 4: UI 디자인을 Claude Design에 위임

> **상황**: UI 컨셉은 명확했지만 Hi-Fi 디자인을 직접 그리는 데 시간 cost가 큼.
>
> **위임 흐름**:
> 1. Claude Code(터미널)에서 Chrome MCP로 `claude.ai/design`을 직접 조작 → 프로젝트 생성·브리프 입력
> 2. 브리프 핵심: "한국어 메시지 톤 변환 도구. 4톤 멀티 선택 → 그리드 비교. 미니멀 프로덕티비티 분위기(Linear/Notion). Pretendard 우선. Next.js 16 + Tailwind v4 + 한국어 UI. API 호출 형상 명시."
> 3. Claude Design이 디자인 시스템(컬러·타이포·간격)을 자체 *선언* 후 빌드 → React 프로토타입 + Next.js 핸드오프 코드 자동 생성
> 4. Share → "Handoff to Claude Code" → zip 다운로드
> 5. Next.js 통합: 디자인 코드(`app/page.tsx`, `components/*.tsx`, `lib/tones.ts`)는 그대로 가져오고, `app/api/transform/route.ts`는 Claude Design이 만든 echo stub 대신 우리가 미리 작성한 Gemini 호출 버전 유지
>
> **포인트**: AI 도구 두 개(Claude Code + Claude Design)를 *간접 협업*시킨 사례. 사람이 양쪽을 brokering하는 게 아니라, Claude Code가 Chrome MCP로 Claude Design을 직접 조작한 자동화 흐름. 디자인 결정(예: 톤 라벨 한·영 이중 표기, OKlCh 색상 dot)도 디자인 측에서 자동으로 옴.
>
> **후속 정리**: Claude Design이 함께 보내준 OCR 드롭존·히스토리 패널은 *동작 안 하는 placeholder*라 첫 cleanup에서 제거 — 디자인 핸드오프를 통째로 옮기지 않고 *동작 가능한 영역만 남긴다*는 의사결정. README 차별화 표에서도 빠지고 향후 로드맵으로 이동. 또 같은 cleanup에서 `tone-chip.tsx` selected 스타일을 *완전 inversion(검정 배경)*에서 *border + bold 강조*로 약화해, 라이트 모드의 검정 영역을 *변환 버튼* 한 곳으로만 집중시켜 시각 위계를 정리.

#### 사례 5: 배포 시 호환성 문제 — 솔직한 디버깅 기록

> **상황**: `npm run deploy`로 Cloudflare Workers 배포는 성공(URL 발급), 페이지 접속 시 **`ChunkLoadError: Failed to load chunk server/chunks/ssr/[root-of-the-server]__*.js`** 발생.
>
> **분석**:
> - Next.js 16부터 **Turbopack이 유일한 production 빌더** (webpack fallback 제거)
> - `@opennextjs/cloudflare@1.19.10`의 peerDep는 `next >= 16.2.6`을 포함하지만, Turbopack이 생성하는 chunk path 패턴(`[root-of-the-server]__hash._.js`)을 런타임에서 resolve 못 함
> - `--no-turbopack` 플래그 시도 → Next.js 16에서 제거됨 (`error: unknown option`)
>
> **대안 옵션 비교** (시간·성공률 trade-off):
> - **D1**: OpenNext config 추가 fix (시간 30분, 성공률 50%)
> - **D2**: Next.js 15.5.2 + `@cloudflare/next-on-pages` 다운그레이드 (1시간+, 90%)
> - **D3**: Vercel로 배포 플랫폼 변경 (10분, 100%, Cloudflare 컨셉 손상)
> - **D4**: 배포 일시 보류, README·API quality 우선
>
> **포인트**: 첫 시도 실패를 **숨기지 않고 README에 명시**한다. 토이 프로젝트는 "AI 활용 경험"을 평가하는 자리고, 한 번에 동작하는 코드보다 **막힌 지점 발견 → 원인 분리 → 옵션 비교 → 의사결정**의 흐름이 더 valid한 시그널이라고 판단.
>
> **결말** (`tone-shifter.pages.dev` 배포 성공): 사용자가 D2 선택 → Next.js 16 → 15.5.2, React 19 → 18 다운그레이드 + 어댑터를 `@cloudflare/next-on-pages`로 교체. Windows에서 next-on-pages는 빌드 자체가 `spawn bash ENOENT`로 막혔지만, **Cloudflare Pages의 자체 Linux 빌드 컨테이너**가 git push 시 자동으로 빌드·배포(컨테이너에서 `npm ci` + `next build` + `next-on-pages` 변환)해서 결과적으론 우리가 직접 빌드할 필요가 없었음. 중간에 `npm ci`가 lock file 불일치(picomatch 버전)로 한 번 fail → lock file 재생성 + `.npmrc`에 `legacy-peer-deps=true` 고정 후 통과. 환경변수는 dashboard에서 Production scope에 등록 후 *Retry deployment*가 필요(env 변경만으론 기존 deployment에 적용 X)했던 점도 한 번에 알아채지 못해 한 사이클 소요. **최종**: `tone-shifter.pages.dev`에서 4톤 병렬 변환 동작 확인.

#### 사례 6: API quality 일관성 한계 — "더 많이 = 더 좋다"의 함정

> **상황**: 자연스러운 질문형 input(*"내일 회의 30분만 늦출 수 있을까요?"*)은 4톤 모두 정확히 변환되지만, **짧은 명령형 input**(*"내일까지 보내줘"*)은 모델이 input을 무시하고 임의의 한국어 사무 문장 생성.
>
> **시도와 결과**:
> 1. 모델 업그레이드 `gemini-2.5-flash` → `gemini-2.5-pro` ✓ 자연스러운 input은 개선
> 2. Few-shot example 4개 → 6개로 확장(짧은 명령형 케이스 명시) ✗ 더 나빠짐 — 모델이 input을 "깨진 문자"로 오해하는 새 hallucination
> 3. System instruction 강화(원칙 5개 → 명시적 4-clause로 확장) ✗ 효과 미미
> 4. **결정**: 원복(이전 안정 구성). 짧은 명령형 한계는 인정하고 README에 명시.
>
> **교훈**: prompt engineering에서 *"더 많은 예시 = 더 좋은 결과"가 늘 성립하지 않는다*. 예시·instruction 양이 늘수록 noise가 커져 모델이 task에서 벗어남. zero-shot에 가까운 단순함이 짧고 모호한 input에선 오히려 안전. **간결성도 디자인 결정**.
>
> **현재 사용 권장**: 변환할 메시지를 *한 문장 이상의 완결된 형태*로 입력하면 의도대로 동작. 단어 한두 개짜리 명령형은 모델 한계로 결과 일관성 낮음. 향후 트랙: 더 강한 모델(Claude/OpenAI) escalate 또는 input length 기반 분기 라우팅.

추가 사례는 커밋 히스토리(Lore 포맷의 `Constraint` / `Directive` 트레일러)에서 확인할 수 있다.

---

## 🚀 실행 방법

**현재 상태**: 배포 완료 ([tone-shifter.pages.dev](https://tone-shifter.pages.dev)) — UI · 4톤 병렬 변환 라이브 동작 검증. 로컬 dev 서버도 정상.

```bash
# 1. 클론
git clone https://github.com/syc0123/tone-shifter.git
cd tone-shifter

# 2. 의존성 설치
npm install

# 3. 환경변수 설정
cp .env.example .env.local
# .env.local 에 GEMINI_API_KEY 입력 (https://aistudio.google.com/apikey 에서 무료 발급)

# 4. 개발 서버
npm run dev
# 브라우저에서 http://localhost:3000 접속

# (선택) 배포 — Cloudflare Pages
# Pages는 GitHub repo 연동 후 push 시 자동 빌드·배포 (Windows 로컬 빌드 불가)
# dashboard → Workers & Pages → Create → Pages → Connect to Git
# → Framework preset: Next.js (자동 감지)
# → Environment variables: GEMINI_API_KEY (Secret 타입)
# → Save and Deploy
# 이후 main 브랜치 push마다 자동 재배포. 환경변수 변경 후엔 Retry deployment 한 번 필요
```

---

## 🌐 데모

**배포 URL**: <https://tone-shifter.pages.dev>

D1(Workers + OpenNext)에서 Next.js 16 Turbopack chunk 호환성으로 막힌 후, D2(Next.js 15.5.2 + React 18 다운그레이드 + `@cloudflare/next-on-pages`)로 escalate해 Cloudflare Pages 정상 배포. 자세한 흐름은 *사례 5* 결말 참조.

**로컬 동작 검증 결과** *(`npm run dev` + 실제 Gemini 호출)*:

- 메인 화면: 좌상단 `tone-shifter v0.1` 로고, 큰 카피 *"같은 말, 네 가지 결로."*, textarea + 예시 칩 3개, 톤 칩 4개(정중·캐주얼·직설·공감), 상황 컨텍스트(접힘), 우하단 `변환하기 ⌘↵`
- 변환 입력 *"내일 회의 30분만 늦출 수 있을까요?"* → 4톤 병렬 호출 → 0.7-1.5초 내 카드 4개 채워짐. 예시 결과:
  - **정중**: 내일 회의를 30분 뒤로 조정하는 것이 가능할지 여쭙니다.
  - **캐주얼**: 내일 회의 30분만 늦춰도 돼?
- 카드 단위로 모델명(`gemini-2.5-pro`)·글자수·복사 버튼 표시. 변환 실패 시 카드 단독으로 에러 상태 (다른 톤은 계속 진행).

> **알려진 한계**: 단어 1-2개짜리 짧은 명령형 입력(*"내일까지 보내줘"* 등)은 모델 일관성이 떨어져 무관한 응답이 나올 수 있습니다. 한 문장 이상의 완결된 input을 권장합니다. 자세한 분석은 *사례 6* 참조.

**스크린샷**: 캡처 파일은 `docs/screenshots/`에 누적 예정. 가장 빠른 직접 확인 방법은 위 실행 방법대로 로컬 dev 서버를 띄워 `http://localhost:3000` 접속.

---

## 📜 라이선스

MIT License — 자세한 내용은 [`LICENSE`](LICENSE) 파일 참고.

---

## 🤝 컨트리뷰션

1인 토이 프로젝트라 적극적인 외부 기여는 받지 않지만, 이슈·PR은 환영합니다. 코드·커밋 컨벤션은 [`CLAUDE.md`](./CLAUDE.md)를 참고해주세요.

---

_본 README는 Claude Code가 작성한 초안을 사람이 검토·수정한 결과물입니다. 작성 흐름과 의사결정 근거는 커밋 히스토리에 보존됩니다._
