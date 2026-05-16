import {
  GeminiError,
  transformTone,
  type TransformContext,
} from "@/lib/gemini";
import { TONES } from "@/lib/tones";

// Cloudflare Pages는 Edge runtime만 지원
export const runtime = "edge";

type PostBody = {
  text?: unknown;
  tone?: unknown;
  context?: unknown;
};

function parseContext(value: unknown): TransformContext | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  const out: TransformContext = {};
  if (typeof v.recipient === "string" && v.recipient.trim())
    out.recipient = v.recipient.trim();
  if (typeof v.relationship === "string" && v.relationship.trim())
    out.relationship = v.relationship.trim();
  if (typeof v.purpose === "string" && v.purpose.trim())
    out.purpose = v.purpose.trim();
  return Object.keys(out).length ? out : undefined;
}

export async function POST(request: Request) {
  let body: PostBody;
  try {
    body = (await request.json()) as PostBody;
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body.text !== "string" || typeof body.tone !== "string") {
    return Response.json(
      { error: "text and tone (both strings) are required" },
      { status: 400 },
    );
  }

  try {
    const { result, model } = await transformTone({
      text: body.text,
      tone: body.tone,
      context: parseContext(body.context),
    });
    return Response.json({ result, model, tone: body.tone });
  } catch (error) {
    if (error instanceof GeminiError) {
      return Response.json(
        { error: error.message, detail: error.detail },
        { status: error.status },
      );
    }
    return Response.json(
      {
        error: "Unexpected error",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return Response.json({
    tones: TONES,
    defaultModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
  });
}
