# tone-shifter

> 같은 문장을 상황·관계에 맞게 **여러 톤으로 동시에** 변환해주는 웹 도구.

[![Made with Claude Code](https://img.shields.io/badge/built%20with-Claude%20Code-D97757)](https://www.anthropic.com/claude-code)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)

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

**우리의 해법**: 메타 입력(받는 사람·관계·목적) + N개 톤 병렬 출력 + 캡처 OCR로 마찰을 모두 제거한다.

---

## ✨ 핵심 기능

### MVP (1차 목표 — 단일 사용자 시나리오)
- 단일 텍스트 입력 → **여러 톤(정중·캐주얼·직설·공손 등) 결과 동시 출력**
- 결과 카드 클릭 한 번으로 복사
- 입력 히스토리 로컬 저장 (로그인 없음)

### 차별화 포인트 *(GPT 래퍼 인상을 피하기 위한 의도적 설계)*

| # | 기능 | 왜 차별화인가 |
|---|------|--------------|
| 1 | **상황 컨텍스트 메타 입력** | 받는 사람(상사/동료/거래처), 관계, 목적을 폼으로 받아 톤 보정 정확도를 끌어올린다 |
| 2 | **N개 톤 병렬 스트리밍 UI** | 여러 결과를 동시에 흘려보여 비교 마찰을 최소화한다 |
| 3 | **이미지 OCR 입력** | 카톡·슬랙 캡처 붙여넣기 → 원문 추출 → 톤 변환 (CV 영역 어필) |
| 4 | **로그인 없는 히스토리** | localStorage 기반, 가입 마찰 0 |

### 향후 로드맵
- 사용자 정의 톤 프리셋 저장·공유
- 결과별 *"왜 이렇게 바꿨는지"* 설명 토글
- 영어·일본어 등 다국어 톤 변환
- 키보드 단축키 워크플로 최적화 (⌘+Enter, 톤 카드 ↑↓)

---

## 🛠 기술 스택

| 영역 | 선택 | 채택 이유 |
|------|------|----------|
| 프레임워크 | **Next.js 16 (App Router)** | `create-next-app@latest`로 스캐폴드 시 설치된 최신 버전. API route + RSC를 한 레포에서 처리 — 1인 풀스택 친화. Next.js 16은 breaking change가 많아 `AGENTS.md`로 AI 에이전트 가드 동작 중 |
| 언어 | **TypeScript** | 채용 가산점 + LLM 응답 타입 안정성 |
| 런타임 | **React 19.2** | Next.js 16 기본 — Server Components / async APIs 활용 |
| 스타일 | **Tailwind CSS v4 (PostCSS-only)** | v4부터 config 파일 없이 PostCSS만으로 동작, 디자인 토큰은 CSS variable로 |
| LLM | **Google Gemini API** (`gemini-2.5-flash`) | 무료 티어 + 멀티모달 단일 엔드포인트 → OCR도 같은 API로 통합 처리, 의존성 1개로 축소 |
| OCR | **Gemini multimodal `generateContent`** | 별도 Vision API 의존성 제거; 한국어 캡처 인식 품질 우수; Edge runtime에서 `fetch`만으로 호출 가능 |
| 배포 | **Cloudflare Pages** | 이미 계정·도메인 보유 → 셋업 마찰 0; Workers 기반 글로벌 엣지 + 도메인 통합 관리 |
| 어댑터 | **Cloudflare 공식 Next.js 어댑터** | Next.js 16 + Cloudflare Pages/Workers 호환성은 Phase C에서 `@opennextjs/cloudflare` 또는 `@cloudflare/next-on-pages` 중 호환되는 쪽으로 확정 |
| CI | **GitHub Actions** | lint + typecheck + build 가벼운 체크만 |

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

#### 사례 3: 배포 플랫폼 선택 (Vercel → Cloudflare Pages)

> **초안**: Vercel — Next.js 1st-party, zero config. AI가 권장.
>
> **사용자 컨텍스트 반영**: 이미 Cloudflare에 도메인·계정·결제가 세팅돼 있음. 셋업 마찰이 사실상 0이고 도메인 통합 관리 이점이 큼 → 권장 뒤집기.
>
> **트레이드오프 명시**: Cloudflare Pages는 **Edge runtime 강제**. 차별화 기능 후보였던 Tesseract.js 클라이언트 OCR은 WASM 호환성 리스크가 커서 후보에서 제외하고, OCR을 **OpenAI Vision API로 일원화**. (한국어 인식 품질도 Tesseract보다 우수)
>
> **결론**: Cloudflare Pages + `@cloudflare/next-on-pages` 어댑터 채택. 이 결정의 의사결정 흐름 자체가 "AI 권장을 무비판 수용하지 않고 사용자 컨텍스트로 재판단"하는 협업 패턴을 보여준다.

추가 사례는 커밋 히스토리(Lore 포맷의 `Constraint` / `Directive` 트레일러)에서 확인할 수 있다.

---

## 🚀 실행 방법

> ⚠️ **현재 상태**: PRD 단계 — Next.js 스캐폴드 직전. 아래는 스캐폴드 이후 기준 가이드.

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
```

---

## 🌐 데모

**배포 URL**: _배포 후 추가 예정 (Vercel)_

데모 GIF / 스크린샷도 MVP 완성 시점에 본 섹션에 추가한다.

---

## 📜 라이선스

MIT License — 자세한 내용은 추후 `LICENSE` 파일 참고.

---

## 🤝 컨트리뷰션

1인 토이 프로젝트라 적극적인 외부 기여는 받지 않지만, 이슈·PR은 환영합니다. 코드·커밋 컨벤션은 [`CLAUDE.md`](./CLAUDE.md)를 참고해주세요.

---

_본 README는 Claude Code가 작성한 초안을 사람이 검토·수정한 결과물입니다. 작성 흐름과 의사결정 근거는 커밋 히스토리에 보존됩니다._
