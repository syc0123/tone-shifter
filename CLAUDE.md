# tone-shifter — 한국어 메시지 톤 변환기

같은 문장을 정중·캐주얼·직설·공감 네 톤으로 동시에 변환·비교하는 웹 도구.

- 라이브: <https://tone-shifter.pages.dev>
- PRD·기술 스택·의사결정 사례 6건: [`README.md`](README.md)
- GitHub: <https://github.com/syc0123/tone-shifter>

---

## 디렉토리별 CLAUDE.md

| 디렉토리 | 내용 |
|---------|------|
| [`app/`](app/CLAUDE.md) | Next.js App Router 루트 — 메인 페이지·레이아웃·글로벌 스타일·디자인 토큰 |
| [`app/api/transform/`](app/api/transform/CLAUDE.md) | POST/GET 톤 변환 API route (Edge runtime, Gemini 호출 위임) |
| [`components/`](components/CLAUDE.md) | React 클라이언트 컴포넌트 (톤 칩·결과 카드·컨텍스트 폼·드롭존·히스토리·아이콘) |
| [`lib/`](lib/CLAUDE.md) | Gemini API 클라이언트(`gemini.ts`) + 톤 데이터 정의(`tones.ts`) |

> 디렉토리에서 코드 작업 시 해당 `CLAUDE.md`가 자동 로드된다. 그 디렉토리 전용 규칙·연결 고리·금지 사항은 거기서 확인. 각 디렉토리에 `MISTAKES.md`(오답노트, `@MISTAKES.md`로 import)도 함께 둔다.

---

## 빠른 시작

```bash
# 환경변수 설정
cp .env.example .env.local
# .env.local 에 GEMINI_API_KEY 입력 (https://aistudio.google.com/apikey 에서 무료 발급)

# 개발 서버
npm run dev
# http://localhost:3000

# Cloudflare Pages 배포 — Windows 로컬은 빌드 불가, Cloudflare 빌드 컨테이너 사용
# (dashboard → Workers & Pages → tone-shifter → Settings → 환경변수 등록 + Retry deployment)
```

## 기술 스택 (요약 — 자세한 의사결정은 README)

- **Next.js 15.5.2** (App Router) + TypeScript 5 + React 18
- **Tailwind CSS v4** (PostCSS-only, 디자인 토큰은 `app/globals.css`의 `@theme` 블록)
- **Google Gemini API** (`gemini-2.5-flash` 기본, 멀티모달, REST `fetch`)
- **Cloudflare Pages** + `@cloudflare/next-on-pages@1.13.16`

> Next.js 16에서 15.5.2로 다운그레이드한 이유, OpenNext 어댑터 시도와 실패, next-on-pages로 전환한 흐름은 README 사례 5 참조.

## 환경변수

- `GEMINI_API_KEY` (필수) — `.env.local` (로컬) 또는 Cloudflare Pages dashboard → Settings → Variables and Secrets → Production (Type: Secret)
- `GEMINI_MODEL` (선택, 기본 `gemini-2.5-flash`)

## 배포 주의사항

- **환경변수는 자동 적용되지 않음**: Pages dashboard에서 등록 후 *Deployments → 최신 배포 ··· → Retry deployment* 필요. push에 의한 새 빌드도 됨.
- **Windows 로컬 빌드 불가**: `npm run pages:build`는 `@cloudflare/next-on-pages`의 bash 의존성으로 `spawn bash ENOENT` 발생. Cloudflare 빌드 컨테이너(Linux)에 의존.
- **`legacy-peer-deps`**: `.npmrc`에 고정. next-on-pages 1.x peerDep 범위가 좁아 strict 모드 npm ci가 fail.

## 작업 컨벤션

전역 규칙은 사용자 홈의 CLAUDE.md를 따른다. 프로젝트 특화 사항:

- **커밋**: Lore 포맷 + `🐙 Autopus <noreply@autopus.co>` 사인오프
- **AI 투명성**: Claude Code로 생성한 코드/문서는 README의 *AI 활용 내역* 섹션에 사례로 기록
- **작업 단위**: 한 번에 한 가지 기능. PR 없이도 커밋 히스토리로 의사결정 흐름이 읽히게.
- **파일 확장자별 코딩 컨벤션**: `.claude/rules/`에서 별도 관리 (현재 미구성, 필요 시 `claude-rules-init` 스킬로 생성)

## 채용 평가 컨텍스트

이 프로젝트는 채용 글의 평가 축을 의식적으로 반영해 설계됨:
- 필수 스택: Next.js + React, LLM API 연동 ✓
- 필수 산출물: 실제 사용자가 쓰는 화면 (배포 URL) ✓ `tone-shifter.pages.dev`
- 가산점: TypeScript ✓, 오픈소스 친화 ✓
- 보너스: 컴퓨터 비전 → OCR 입력 자리 마련 (`components/drop-zone.tsx`, 실동작 미구현)
- 포지셔닝: "AI에게 묻고 빠르게 해결한다" — README 사례 1~6 + 커밋 히스토리(Lore 트레일러)에서 자연스럽게 드러나도록

## 진척 현황

배포·UI·API 동작 검증 완료. 남은 작업은 모두 선택사항:
- OCR 실동작 (Gemini Vision multimodal)
- 히스토리 패널 localStorage 연동
- 모바일 viewport / dark mode end-to-end 테스트
- 짧은 명령형 input quality fix (README 사례 6 — 현 한계, Claude/OpenAI escalate 옵션)
- `docs/screenshots/`에 라이브 화면 캡처
- 기존 orphan Workers 배포(`*.workers.dev`) 정리
