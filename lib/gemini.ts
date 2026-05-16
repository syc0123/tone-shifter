/**
 * Gemini API thin client for tone transformation.
 *
 * One model call per invocation. Designed to be called in parallel from the
 * route handler when N tones are requested at once.
 *
 * Environment:
 *   - GEMINI_API_KEY (required): https://aistudio.google.com/apikey
 *   - GEMINI_MODEL   (optional, default 'gemini-2.5-flash')
 *
 * Runtime: Web fetch only — works on Node, Edge, and Cloudflare Workers.
 */

import { TONES, type ToneId } from "@/lib/tones";

export type { ToneId };

export type TransformContext = {
  recipient?: string;
  relationship?: string;
  purpose?: string;
};

export type TransformInput = {
  text: string;
  tone: ToneId | string;
  context?: TransformContext;
};

export type TransformResult = {
  result: string;
  model: string;
};

export class GeminiError extends Error {
  constructor(
    message: string,
    public readonly status: number = 500,
    public readonly detail?: string,
  ) {
    super(message);
    this.name = "GeminiError";
  }
}

const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-2.5-flash";
const MAX_INPUT_LENGTH = 2000;

// UI-facing labels (TONES) are short; prompts need a longer description that
// reads naturally inside an instruction. Keep the prompt-side mapping separate.
const TONE_PROMPT_DESCRIPTION: Record<ToneId, string> = {
  polite: "정중하고 격식 있는 어조 (상사·고객·공식 메시지에 적합)",
  casual: "친근하고 캐주얼한 어조 (동료·친구에게 가볍게)",
  direct: "간결하고 군더더기 없는 직설적인 어조",
  empathetic: "따뜻하고 상대를 배려하는 어조",
};

function describeTone(tone: string): string {
  const promptDesc = (TONE_PROMPT_DESCRIPTION as Record<string, string>)[tone];
  if (promptDesc) return promptDesc;
  // Allow free-form tone strings to fall through as-is
  const known = TONES.find((t) => t.id === tone);
  return known?.desc ?? tone;
}

const EXAMPLES: Array<{ tone: string; input: string; output: string }> = [
  {
    tone: "정중하고 격식 있는 어조",
    input: "이거 좀 빨리 해줘",
    output: "이 부분 조금 더 빨리 부탁드려도 될까요?",
  },
  {
    tone: "정중하고 격식 있는 어조",
    input: "회의 못 가요",
    output: "일정상 회의에 참석이 어려울 것 같습니다.",
  },
  {
    tone: "친근하고 캐주얼한 어조",
    input: "내일까지 자료 보내주세요",
    output: "내일까지 자료 좀 보내줄 수 있어?",
  },
  {
    tone: "간결하고 군더더기 없는 직설적인 어조",
    input: "어제 부탁드린 건 확인 부탁드립니다",
    output: "어제 부탁한 거 확인 부탁해.",
  },
];

type Turn = { role: "user" | "model"; parts: Array<{ text: string }> };

function buildUserTurnText(
  tone: string,
  text: string,
  contextLines: string[] = [],
): string {
  const contextBlock = contextLines.length
    ? `\n\n참고 상황:\n${contextLines.join("\n")}`
    : "";
  return `다음 문장을 "${tone}"로 변환하세요. 의미·정보·의도는 그대로 유지하고 어조만 바꿉니다.${contextBlock}\n\n원문:\n${text}`;
}

function buildContents(input: TransformInput): Turn[] {
  const turns: Turn[] = [];
  for (const ex of EXAMPLES) {
    turns.push({
      role: "user",
      parts: [{ text: buildUserTurnText(ex.tone, ex.input) }],
    });
    turns.push({ role: "model", parts: [{ text: ex.output }] });
  }

  const contextLines: string[] = [];
  if (input.context?.recipient)
    contextLines.push(`받는 사람: ${input.context.recipient}`);
  if (input.context?.relationship)
    contextLines.push(`관계: ${input.context.relationship}`);
  if (input.context?.purpose)
    contextLines.push(`목적: ${input.context.purpose}`);

  turns.push({
    role: "user",
    parts: [
      {
        text: buildUserTurnText(describeTone(input.tone), input.text, contextLines),
      },
    ],
  });
  return turns;
}

export async function transformTone(
  input: TransformInput,
): Promise<TransformResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new GeminiError("GEMINI_API_KEY is not configured", 500);
  }

  const text = input.text?.trim();
  if (!text) throw new GeminiError("text is required", 400);
  if (text.length > MAX_INPUT_LENGTH) {
    throw new GeminiError(
      `text exceeds ${MAX_INPUT_LENGTH} character limit`,
      400,
    );
  }
  if (!input.tone) throw new GeminiError("tone is required", 400);

  const model = process.env.GEMINI_MODEL ?? DEFAULT_MODEL;
  const endpoint = `${GEMINI_ENDPOINT}/${model}:generateContent`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text: "당신은 한국어 메시지의 어조만 바꾸는 순수 텍스트 변환 함수입니다. 사용자가 마지막에 보낸 원문에 대해 절대 응답·해설·인사·사과·추가 안내를 하지 마세요. 원문의 의미·정보·의도는 그대로 보존하고 어조만 변환한 결과 한 줄만 출력하세요.",
          },
        ],
      },
      contents: buildContents({ ...input, text }),
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 2048,
        topP: 0.9,
        thinkingConfig: {
          thinkingBudget: 128,
        },
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new GeminiError(
      "Gemini API call failed",
      response.status,
      errorText.slice(0, 500),
    );
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw || !raw.trim()) {
    throw new GeminiError("Gemini returned an empty response", 502);
  }

  return { result: postProcessOutput(raw), model };
}

function postProcessOutput(raw: string): string {
  let out = raw.trim();
  // 첫 줄만 — 모델이 줄바꿈으로 해설 붙이는 경우 대비
  out = out.split(/\r?\n/)[0].trim();
  // "변환:", "결과:" 같은 접두어 제거
  out = out.replace(/^(변환|결과|변환된\s*문장|출력)\s*[:：-]\s*/u, "").trim();
  // 양 끝 따옴표 제거 (모델이 자주 wrap)
  out = out.replace(/^[「『"'"'""]+/u, "").replace(/[」』"'"'""]+$/u, "").trim();
  return out;
}
