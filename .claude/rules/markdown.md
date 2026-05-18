---
globs: **/*.md
---

# 마크다운 문서 스타일

본 프로젝트의 `.md` 파일(README, CLAUDE, MISTAKES)에서 실제 관찰된 작성 컨벤션.

## 문서 계층

| 위치 | 파일 | 역할 |
|------|------|------|
| 루트 | `README.md` | 외부용 PRD. 채용 평가 surface. |
| 루트 | `CLAUDE.md` | Claude Code 세션 진입점. 네비게이션 + 빠른 시작 + 컨벤션. |
| 디렉토리 | `{dir}/CLAUDE.md` | 모듈 레벨 규칙 (역할·연결·금지·숨겨진 스펙). |
| 디렉토리 | `{dir}/MISTAKES.md` | 실패 기록 — append-only. |

`CLAUDE.md`(설계, 드물게 수정) vs `MISTAKES.md`(실패, 자주 append) **편집 주기 분리**가 의도.

## 언어 정책

- **본문**: 한국어 기본.
- **기술 용어**: 영어 그대로 — Next.js, Edge runtime, Promise.all, fetch, Tailwind v4 등. 굳이 한국어로 번역하지 않음.
- **고유 이름**: 영어 — Cloudflare Pages, Gemini, Pretendard, React 등.
- **코드·타입·필드명**: 영어만 — `ToneId`, `ResultState`, `transformTone`.
- **사용자 향 UI 텍스트가 인용될 때**: 한국어 그대로 — "같은 말, 네 가지 결로.", "변환하기" 등.

영어·한국어가 한 문장에서 자연스럽게 섞이는 것이 본 프로젝트 톤. 한쪽으로 통일하지 않음.

## 표 사용

- 비교·매핑이 많은 정보는 표로. 산문보다 표가 *시각적 비용 낮음*.
- 헤더 정렬은 명시 — `| 항목 | 설명 |` (가로 정렬 기호 `:---` 등은 본 프로젝트 거의 사용 안 함, 좌측 정렬 기본).
- 표 안 셀에 코드는 백틱 사용: `` `var(--accent)` ``.

## 코드 블록

- **인라인**: 함수명·변수명·CSS 변수 — `` `transformTone` ``, `` `var(--bg)` ``.
- **블록**: 언어 태그 필수 — ` ```typescript `, ` ```bash `, ` ```css `, ` ```jsonc `.
- 명령어는 가능하면 주석으로 의도 명시:

  ```bash
  # 환경변수 설정
  cp .env.example .env.local
  # .env.local 에 GEMINI_API_KEY 입력
  ```

## 이모지 헤더

README 섹션 구분에 이모지 사용 — 🎯, 👥, ✨, 🛠, 🤖, 🚀, 🌐, 📜, 🤝 등.

- 1단계 헤더(`## `) 앞에만 사용.
- 2단계(`### `) 이하는 이모지 없음.
- CLAUDE.md / MISTAKES.md는 이모지 *없음* (Claude Code 세션 surface, 미니멀).

## 인용(`>`) 사용

의사결정 흐름·사례 설명에 사용:

```markdown
> **질문**: "..."
>
> **답변**: ...
>
> **포인트**: ...
```

- 들여쓰기·정렬·강조(`**bold**`)를 인용 안에서 자유롭게.
- README 사례 1–6은 모두 이 패턴.

## 경고·주의

```markdown
> 📌 **노트 제목**: 본문 ...
```

또는 `> ⚠️ **경고**` 등. 인용 + 이모지 + 굵은 제목 조합.

## CLAUDE.md 표준 섹션 순서

새 디렉토리에 CLAUDE.md를 만들 때 다음 순서를 유지:

1. `# {디렉토리명}/`
2. `## 역할` — 1~3문장
3. `## 주요 파일` — 파일명 + 한 줄 설명
4. `## 연결 고리` — 다른 디렉토리·파일과의 의존성
5. `## 등록 절차` — 새 파일·새 톤·새 라우트 추가 시 수정해야 할 곳
6. `## 단일 진입점` — "X 작업은 반드시 여기서만"
7. `## 절대 금지` — 위반 시 사고나는 것 + 이유
8. `## 숨겨진 스펙` — 하드코딩 상수, 환경변수, API 계약
9. `@MISTAKES.md` — import 라인 (별도 줄)

내용이 없는 섹션은 *통째 생략*. 빈 헤더 금지.

## MISTAKES.md 항목 포맷

```markdown
### YYYY-MM-DD — 실패 요약 제목

**증상**: 어떤 오동작이 나타났는지.

**원인**: 왜 그랬는지. 한 문단.

**해결**: 어떻게 고쳤는지. 한 문단.

**교훈**: 다음에 조심할 것 — 한 줄.
```

- 최신 항목이 위로 (date desc).
- 토론·재현 안 함 — 단발성 기록.

## 커밋 메시지 (Lore 포맷)

본 프로젝트는 Conventional Commits 변형인 *Lore 포맷* 사용. 자세한 건 사용자 home의 `~/.claude/rules/autopus/lore-commit.md`.

요약:

```
<type>(<scope>): <subject>

<body>

Constraint: ...
Confidence: ...
Scope-risk: ...
Reversibility: ...
Directive: ...
Tested: ...
Not-tested: ...
Related: ...

🐙 Autopus <noreply@autopus.co>
```

type: `feat` / `fix` / `refactor` / `test` / `docs` / `chore` / `perf`.

## README 사례 추가 시

새 의사결정 흐름이 발생하면 *기존 사례를 늘리는 게 아니라* 새 사례를 번호 매겨 추가 (사례 7, 8, …). 단, 6번 이상 누적되면 README 길이가 문제될 수 있으므로 *그 사례가 진짜 새로운 종류의 lesson인지* 자가 검토 필요. 비슷한 종류면 기존 사례에 subsection으로 흡수.
