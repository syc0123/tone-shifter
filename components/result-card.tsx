"use client";

import { useState } from "react";
import { Copy, Check, Warn } from "@/components/icons";
import type { Tone } from "@/lib/tones";
import type { ResultState } from "@/app/page";

type Props = {
  tone: Tone;
  state: ResultState;
};

export function ResultCard({ tone, state }: Props) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (state.status !== "done") return;
    try {
      await navigator.clipboard.writeText(state.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* noop */
    }
  };

  return (
    <article
      data-status={state.status}
      className={[
        "relative bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-[18px]",
        "flex flex-col gap-3 min-h-[200px] transition-shadow hover:shadow-md",
        state.status === "error" ? "border-[color-mix(in_srgb,var(--danger)_40%,var(--border))]" : "",
      ].join(" ")}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span
            className="size-2 rounded-full"
            style={{
              background: tone.dot,
              boxShadow: "0 0 0 3px color-mix(in srgb, var(--bg) 80%, transparent)",
            }}
          />
          <span className="font-semibold text-sm tracking-tight">{tone.label}</span>
          <span className="font-mono text-[11px] text-[var(--muted)]">{tone.sub}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          disabled={state.status !== "done"}
          aria-label="복사"
          className="inline-flex items-center gap-1.5 text-[12px] px-2 py-1 border border-[var(--border)] rounded-[6px] text-[var(--text-2)] hover:enabled:bg-[var(--hover)] hover:enabled:text-[var(--text)] disabled:opacity-40"
        >
          {copied ? <><Check /> <span>복사됨</span></> : <><Copy /> <span>복사</span></>}
        </button>
      </header>

      <div className="flex-1 flex flex-col">
        {state.status === "idle" && (
          <p className="text-[13px] text-[var(--muted)] m-0">변환 결과가 여기에 표시됩니다.</p>
        )}
        {state.status === "loading" && (
          <div className="flex flex-col gap-2 pt-0.5">
            {["92%", "78%", "60%"].map((w) => (
              <div
                key={w}
                className="h-[11px] rounded animate-pulse bg-[linear-gradient(90deg,var(--surface-2)_0%,var(--surface-3)_50%,var(--surface-2)_100%)]"
                style={{ width: w }}
              />
            ))}
          </div>
        )}
        {state.status === "done" && (
          <p className="text-[14.5px] leading-[1.7] m-0 text-pretty break-keep [overflow-wrap:anywhere]">
            {state.text}
          </p>
        )}
        {state.status === "error" && (
          <div className="flex items-start gap-2.5 px-3 py-2.5 bg-[color-mix(in_srgb,var(--danger)_8%,var(--surface-2))] border border-[color-mix(in_srgb,var(--danger)_25%,var(--border))] rounded-[6px] text-[13px] text-[var(--danger)]">
            <Warn />
            <div>
              <div className="font-semibold text-[var(--danger)]">변환 실패</div>
              <div className="text-[var(--text-2)] mt-0.5">{state.error}</div>
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between font-mono text-[11px] text-[var(--muted)] border-t border-[var(--border)] pt-2.5 mt-auto">
        <span>{state.status === "done" ? state.model : tone.desc}</span>
        {state.status === "done" && <span>{state.text.length}자</span>}
      </footer>
    </article>
  );
}
