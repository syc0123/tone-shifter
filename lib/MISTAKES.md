# lib 오답노트

이 디렉토리에서 실제로 마주친 실패를 기록한다. CLAUDE.md(설계 규칙)와 분리된 이유: 편집 주기가 다르다 — 규칙은 드물게, 실패 기록은 자주 append.

<!-- 형식:
### YYYY-MM-DD — 실패 요약 제목
**증상**: 어떤 오동작이 나타났는지
**원인**: 왜 그랬는지
**해결**: 어떻게 고쳤는지
**교훈**: 다음에 조심할 것 (한 줄)
-->

### 2026-05-17 — Few-shot 예시 확장이 의미 보존을 더 망가뜨림

**증상**: `gemini-2.5-flash`와 `gemini-2.5-pro` 모두 짧은 명령형 input("내일까지 보내줘")에서 무관한 한국어 사무 문장을 생성 ("회의록 작성 부탁드립니다", "여기까지 할게" 등).

**원인**: prompt 자체의 한계가 아니라 모델 task drift. examples를 4 → 6개로 확장하고(짧은 명령형 케이스 명시) systemInstruction을 4-clause로 강화했더니 *오히려 더 fail* — 모델이 input을 "깨진 문자"로 오해하는 새 hallucination 등장 ("죄송하지만, 원문이 깨져서 보입니다...").

**해결**: dc105b7 시점의 4-example multi-turn 구조 + 2-sentence systemInstruction으로 원복. 자연스러운 question-form input(2문장 이상)은 정상 동작 확인.

**교훈**: prompt engineering에서 "more is better"가 늘 성립하지 않는다. 예시·instruction 양이 늘수록 noise가 커져 모델이 task에서 벗어남. 짧고 모호한 input엔 zero-shot에 가까운 단순함이 오히려 안전.

### 2026-05-17 — `output: 'standalone'`이 ChunkLoadError를 ComponentMod.handler 에러로 바꿈

**증상**: OpenNext + Next.js 16 배포 시 `ChunkLoadError: Failed to load chunk server/chunks/ssr/[root-of-the-server]__*.js`. `next.config.ts`에 `output: 'standalone'` 추가 후 `TypeError: components.ComponentMod.handler is not a function`으로 변경.

**원인**: OpenNext 1.19.10의 peerDep는 Next.js 16.2.6을 포함하지만 internal API (Turbopack chunk path resolver, component module export 구조) 호환 갭이 깊다. config 한두 줄로 풀 영역 아님.

**해결**: D2 escalate — Next.js 16 → 15.5.2, React 19 → 18, OpenNext → `@cloudflare/next-on-pages`. Cloudflare Pages dashboard에서 GitHub repo import, Linux 빌드 컨테이너가 자체적으로 `next build` + `next-on-pages` 변환 수행. `tone-shifter.pages.dev` 정상 배포.

**교훈**: 어댑터의 peerDep만 보고 호환성을 가정하지 말 것. 한 사이클 시도 후 같은 종류의 에러가 다른 형태로 옮겨가면(ChunkLoadError → ComponentMod) 그건 internal API 갭의 신호 — 더 손대지 말고 stack 자체를 호환 범위로 옮기는 게 빠르다.
