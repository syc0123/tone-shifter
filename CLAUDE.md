# tone-shifter

메시지 톤 변환기 — 같은 문장을 상황·관계에 맞는 여러 톤으로 즉시 변환해주는 웹 도구.

## 프로젝트 배경

AI 코딩 툴(Claude Code) 활용 평가용 1인 토이 프로젝트. 채용 글 요구사항을 의식적으로 반영해 설계됨.

### 채용 글에서 가져온 평가 축

- **필수 스택**: Next.js + React, LLM API 연동
- **필수 산출물**: 실제 사용자가 쓰는 화면 (배포 URL 포함)
- **가산점**: TypeScript, 오픈소스 친화
- **보너스 영역**: 컴퓨터 비전 → OCR 입력으로 살림
- **포지셔닝**: "AI 한테 물어보고 빠르게 해결하는 사람"임을 커밋/PR/README에서 자연스럽게 드러내기

## 기술 스택

- **Next.js 16.2.6 (App Router)** + TypeScript 5 + React 19.2
  - `create-next-app@latest` 스캐폴드 결과로 14가 아닌 16 설치됨 (의도적 — 토이 프로젝트라 최신 사용)
  - Next.js 16은 breaking change가 많음 → 자체 생성한 `AGENTS.md`가 "사전 지식 의존 금지, `node_modules/next/dist/docs/` 참조" 경고
  - API route 작성 시 async cookies/headers/params 등 신규 패턴 확인 필요
- Tailwind CSS v4 (PostCSS-only, config 파일 없음) + shadcn/ui (추후 도입)
- **LLM + OCR: Google Gemini API (`gemini-2.5-flash`, 무료 티어, 멀티모달 단일 엔드포인트)**
  - 환경변수: `GEMINI_API_KEY` (사용자가 Google AI Studio에서 발급 완료)
  - 호출: `fetch` 기반 REST API → Cloudflare Edge runtime 호환
  - 데이터 정책: 무료 티어 입력·출력은 Google 학습에 사용됨 (README에 투명성 노트 명시)
- **Cloudflare Pages 배포** (사용자가 Cloudflare 계정·도메인 이미 보유 — 셋업 마찰 0)
- 어댑터: **`@opennextjs/cloudflare@1.19.10`** 채택 (`@cloudflare/next-on-pages`는 Next.js 16 미지원)
- 제약: Cloudflare Workers 런타임. OpenNext가 Next.js → Worker 번들 변환 담당
- **알려진 호환성 이슈**: Next.js 16의 Turbopack production chunk path를 OpenNext 1.19.10이 런타임에 resolve 못 함 → 배포는 성공하지만 페이지 접속 시 `ChunkLoadError` 발생. 사용자가 직접 디버깅 진행 중 (D2 Next.js 15 다운그레이드 / 옵션 검토)
- GitHub Actions: lint + typecheck + build 체크 (가벼움)

## 차별화 포인트 (GPT 래퍼 인상 피하기 위함)

1. **상황 컨텍스트 입력** — 받는 사람/관계/목적 메타로 톤 보정
2. **N개 톤 한번에 비교** — 한 입력 → 여러 결과 카드 동시 출력 (스트리밍 UI)
3. **이미지 OCR 입력** — 카톡/슬랙 캡처 붙여넣기 → 톤 변환 (컴퓨터 비전 어필)
4. **로그인 없이 히스토리** — localStorage 기반, 가입 마찰 0

## 현재 상태

- [x] 레포 생성 + 초기 커밋 (README + .gitignore placeholder)
- [x] PRD 작성 (README.md를 정식 PRD로 확장)
- [x] 배포 플랫폼 결정 (Vercel → **Cloudflare Pages**, 사용자가 도메인 보유)
- [x] LLM 선택 (OpenAI/Anthropic → **Gemini API** 멀티모달 무료 티어)
- [x] Next.js 16 스캐폴드 (`create-next-app@latest .` → Next.js 16.2.6 + React 19.2 + Tailwind v4)
- [x] Cloudflare 어댑터 결정·설치 (`@cloudflare/next-on-pages`는 Next.js 16 미지원 → **`@opennextjs/cloudflare@1.19.10`** + wrangler 4.92 채택, `npm run build` 통과)
- [x] `.env.example` 추가 (`GEMINI_API_KEY` placeholder + Cloudflare 시크릿 등록 안내)
- [x] 핵심 톤 변환 API route 구현 단일 톤 1차 컷 (`POST /api/transform`, `lib/gemini.ts` 분리, 빌드 통과)
- [x] 단일 톤 API 스모크 테스트 (`gemini-2.5-pro`로 변경 후 통과, 일관성 이슈는 Q 트랙)
- [x] Claude Design 디자인 의뢰 + zip handoff + Next.js 통합 (사례 4, 커밋 `dc105b7`)
- [x] 톤 종류 확장 + 비교 UI (병렬 스트리밍): 4톤 칩 + 결과 카드 그리드
- [x] 상황 컨텍스트 입력 폼: 접힘 가능한 advanced 영역 (받는 사람·관계·목적)
- [x] 첫 Cloudflare Workers 배포 시도 (`tone-shifter.yechul-shin.workers.dev`, 페이지 ChunkLoadError)
- [x] D1 fix 시도 (`output: 'standalone'`) → `ComponentMod.handler` 다른 에러 → OpenNext 1.19.10 vs Next 16 internal API mismatch 확정
- [x] D2 escalate: Next 16 → 15.5.2, React 19 → 18, OpenNext → `@cloudflare/next-on-pages`. **`tone-shifter.pages.dev` 배포 성공** (Cloudflare Pages 자체 Linux 빌드 컨테이너 사용, Windows에서 로컬 빌드 안 됨)
- [x] 배포 URL에서 4톤 병렬 변환 정상 동작 확인 (정중·캐주얼·직설·공감 모두 의미 보존)
- [x] README 진척 사례 추가 (사례 4·5 + 데모 섹션 갱신, 커밋 예정)
- [x] API quality 일관성 시도 (Q 트랙) — examples 6개로 확장 → 더 fail → 원복 → 한계 인정 README 사례 6에 명시
- [ ] OCR 입력 (Gemini multimodal — 동일 API, drop-zone placeholder만 있음)
- [ ] 히스토리 패널 실동작 (localStorage 연동, 현재 placeholder)
- [ ] (선택) 짧은 명령형 input fix — Claude/OpenAI escalate 또는 length 기반 라우팅
- [x] 배포 chunk error fix → D2로 우회 해결

## 다음 단계 (우선순위 순)

1. (선택) README 데모 섹션에 실제 배포 스크린샷 캡처 (`docs/screenshots/`에 PNG 추가)
2. 차별화 기능 실동작 — OCR (Gemini Vision multimodal), 히스토리 (localStorage)
3. 모바일 viewport 검토, dark mode 토글 end-to-end 테스트
4. (선택) API quality 추가 escalate — Claude/OpenAI 또는 length 기반 라우팅
5. (선택) 기존 Cloudflare Worker (`tone-shifter.yechul-shin.workers.dev`) 삭제 — 현재 Pages 배포와 분리되어 있음, 정리 가능

## 관련 링크

- GitHub: https://github.com/syc0123/tone-shifter
- 로컬 경로: `D:\dev\tone-shifter`

## 작업 컨벤션

전역 규칙은 사용자 홈의 CLAUDE.md를 따른다. 이 프로젝트 특화 보강 사항:

- 커밋은 Lore 포맷 + `🐙 Autopus <noreply@autopus.co>` 사인오프 (전역 규칙)
- AI가 작성한 코드/문서임을 README "AI 활용 내역"에 투명하게 기록
- 작업 단위는 작게 — 한 번에 한 가지 기능, PR 없이도 커밋 히스토리로 의사결정 흐름이 읽히게
