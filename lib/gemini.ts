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

export const TONE_PRESETS = {
  polite: {
    id: "polite",
    label: "정중",
    description: "정중하고 격식 있는 어조 (상사·고객·공식 메시지에 적합)",
  },
  casual: {
    id: "casual",
    label: "캐주얼",
    description: "친근하고 캐주얼한 어조 (동료·친구에게 가볍게)",
  },
  direct: {
    id: "direct",
    label: "직설",
    description: "간결하고 군더더기 없는 직설적인 어조",
  },
  warm: {
    id: "warm",
    label: "공감",
    description: "따뜻하고 상대를 배려하는 어조",
  },
} as const;

export type ToneId = keyof typeof TONE_PRESETS;
export type TonePreset = (typeof TONE_PRESETS)[ToneId];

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

function describeTone(tone: string): string {
  const preset = (TONE_PRESETS as Record<string, TonePreset>)[tone];
  return preset?.description ?? tone;
}

function buildPrompt(input: TransformInput): string {
  const contextLines: string[] = [];
  if (input.context?.recipient)
    contextLines.push(`받는 사람: ${input.context.recipient}`);
  if (input.context?.relationship)
    contextLines.push(`관계: ${input.context.relationship}`);
  if (input.context?.purpose)
    contextLines.push(`목적: ${input.context.purpose}`);

  const contextBlock = contextLines.length
    ? `\n[상황 컨텍스트]\n${contextLines.join("\n")}\n`
    : "";

  return `다음 한국어 문장을 "${describeTone(input.tone)}"로 자연스럽게 변환해주세요. 의미와 정보는 보존하고 어조만 바꾸세요. 결과 문장만 출력하고 따옴표·설명·해설을 붙이지 마세요.
${contextBlock}
[원문]
${input.text}

[변환된 문장]`;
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
      contents: [{ parts: [{ text: buildPrompt({ ...input, text }) }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024,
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

  const result = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!result) {
    throw new GeminiError("Gemini returned an empty response", 502);
  }

  return { result, model };
}
