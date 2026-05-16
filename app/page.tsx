"use client";

import { useCallback, useEffect, useState } from "react";
import { ToneChip } from "@/components/tone-chip";
import { ResultCard } from "@/components/result-card";
import { ContextForm } from "@/components/context-form";
import { DropZone } from "@/components/drop-zone";
import { HistoryPanel } from "@/components/history-panel";
import { Sparkle, Spinner, Moon, Sun } from "@/components/icons";
import { TONES, type ToneId } from "@/lib/tones";

const SAMPLE_INPUTS = [
  "내일 회의 30분만 늦출 수 있을까요?",
  "이번 주까지 보내드리기로 한 자료 아직 못 보냈는데 죄송해요",
  "이거 왜 아직도 안 됐어요?",
];

export type ContextValue = {
  recipient?: string;
  relationship?: string;
  purpose?: string;
};

export type ResultState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "done"; text: string; model: string }
  | { status: "error"; error: string };

export default function Page() {
  const [text, setText] = useState(SAMPLE_INPUTS[0]);
  const [selected, setSelected] = useState<ToneId[]>(["polite", "casual", "direct", "empathetic"]);
  const [context, setContext] = useState<ContextValue>({});
  const [results, setResults] = useState<Record<string, ResultState>>({});
  const [running, setRunning] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTone = useCallback((id: ToneId) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }, []);

  const transform = useCallback(async () => {
    if (!text.trim() || selected.length === 0 || running) return;
    setRunning(true);

    const seed: Record<string, ResultState> = {};
    for (const id of selected) seed[id] = { status: "loading" };
    setResults(seed);

    await Promise.all(
      selected.map(async (toneId) => {
        try {
          const res = await fetch("/api/transform", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              text,
              tone: toneId,
              context: Object.values(context).some(Boolean) ? context : undefined,
            }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = (await res.json()) as { result: string; model: string; tone: string };
          setResults((prev) => ({
            ...prev,
            [toneId]: { status: "done", text: data.result, model: data.model },
          }));
        } catch (e) {
          setResults((prev) => ({
            ...prev,
            [toneId]: { status: "error", error: e instanceof Error ? e.message : String(e) },
          }));
        }
      })
    );
    setRunning(false);
  }, [text, selected, context, running]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        transform();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [transform]);

  const allSelected = selected.length === TONES.length;
  const completed = Object.values(results).filter((r) => r.status === "done").length;
  const totalRunning = Object.keys(results).length;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Topbar */}
      <header className="sticky top-0 z-10 flex items-center justify-between px-6 py-3 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_88%,transparent)] backdrop-blur">
        <div className="flex items-center gap-2.5">
          <span className="relative inline-block size-[18px]">
            <span className="absolute inset-0 rounded bg-[var(--text)] -translate-x-[3px]" />
            <span className="absolute inset-0 rounded bg-[var(--accent)] translate-x-[3px] translate-y-[2px] opacity-85 mix-blend-multiply dark:mix-blend-screen" />
          </span>
          <span className="font-semibold text-sm tracking-tight">tone-shifter</span>
          <span className="font-mono text-[11px] text-[var(--muted)] px-1.5 py-0.5 border border-[var(--border)] rounded">v0.1</span>
        </div>
        <nav className="flex items-center gap-1.5">
          <a className="text-sm text-[var(--text-2)] hover:bg-[var(--hover)] px-2.5 py-1.5 rounded" href="#">문서</a>
          <a className="text-sm text-[var(--text-2)] hover:bg-[var(--hover)] px-2.5 py-1.5 rounded" href="#">변경 사항</a>
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="inline-flex items-center justify-center size-[30px] border border-[var(--border)] rounded text-[var(--text-2)] hover:bg-[var(--hover)] hover:text-[var(--text)]"
            aria-label="테마 전환"
          >
            {theme === "light" ? <Moon /> : <Sun />}
          </button>
        </nav>
      </header>

      <main className="w-full max-w-[1180px] mx-auto px-6 py-14 flex-1">
        <section className="mb-9">
          <h1 className="text-4xl font-semibold tracking-tight leading-[1.15] mb-2.5 text-balance">
            같은 말, <span className="text-[var(--accent)]">네 가지 결</span>으로.
          </h1>
          <p className="text-[15px] text-[var(--text-2)] max-w-[56ch] text-pretty m-0">
            한국어 메시지를 정중·캐주얼·직설·공감 네 톤으로 동시에 변환해 한 화면에서 비교합니다.
          </p>
        </section>

        {/* Composer */}
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-[22px] shadow-sm flex flex-col gap-[18px] mb-7">
          <div className="relative">
            <textarea
              className="w-full min-h-[110px] resize-y bg-[var(--surface-2)] border border-[var(--border)] rounded-[10px] px-4 py-3.5 pb-[30px] text-base leading-[1.65] outline-none focus:border-[var(--accent)] focus:bg-[var(--surface)] focus:ring-[3px] focus:ring-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="여기에 메시지를 붙여넣으세요…"
              rows={4}
              maxLength={1000}
              spellCheck={false}
            />
            <div className="absolute right-3 bottom-2 font-mono text-[11px] text-[var(--muted)] pointer-events-none">
              {text.length} / 1,000
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] text-[var(--muted)] font-mono uppercase tracking-wide mr-1">예시</span>
            {SAMPLE_INPUTS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setText(s)}
                data-active={s === text}
                className="text-[12.5px] px-2.5 py-1 border border-[var(--border)] text-[var(--text-2)] rounded-full hover:bg-[var(--hover)] hover:text-[var(--text)] data-[active=true]:bg-[var(--text)] data-[active=true]:text-[var(--bg)] data-[active=true]:border-[var(--text)]"
              >
                {s.length > 26 ? s.slice(0, 26) + "…" : s}
              </button>
            ))}
          </div>

          <div>
            <div className="flex items-baseline justify-between mb-2.5">
              <span className="text-[12px] text-[var(--muted)] font-mono uppercase tracking-wide">변환할 톤</span>
              <button
                type="button"
                onClick={() => setSelected(allSelected ? [] : TONES.map((t) => t.id))}
                className="text-[12.5px] text-[var(--text-2)] underline underline-offset-[3px] decoration-[var(--border-strong)] hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
              >
                {allSelected ? "모두 해제" : "모두 선택"}
              </button>
            </div>
            <div className="grid grid-cols-4 max-sm:grid-cols-2 gap-2">
              {TONES.map((t) => (
                <ToneChip
                  key={t.id}
                  tone={t}
                  selected={selected.includes(t.id)}
                  onToggle={() => toggleTone(t.id)}
                  disabled={running}
                />
              ))}
            </div>
          </div>

          <ContextForm value={context} onChange={setContext} />

          <div className="flex items-center justify-between gap-4 pt-1">
            <div className="text-[12.5px] text-[var(--muted)] font-mono">
              {selected.length === 0 ? "톤을 1개 이상 선택해 주세요" : `${selected.length}개 톤 · 병렬 변환`}
            </div>
            <button
              type="button"
              onClick={transform}
              disabled={!text.trim() || selected.length === 0 || running}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-[6px] text-sm font-medium bg-[var(--text)] text-[var(--bg)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {running ? (
                <>
                  <Spinner /> <span>변환 중…</span>
                </>
              ) : (
                <>
                  <Sparkle /> <span>변환하기</span>
                  <kbd className="font-mono text-[11px] px-1.5 py-px ml-0.5 rounded border border-[color-mix(in_srgb,var(--bg)_25%,transparent)] bg-[color-mix(in_srgb,var(--bg)_20%,transparent)] text-[color-mix(in_srgb,var(--bg)_80%,var(--text))]">⌘↵</kbd>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Results */}
        <section className="mb-9">
          <header className="flex items-baseline justify-between mb-3.5">
            <h2 className="text-sm font-mono font-medium uppercase tracking-wide text-[var(--muted)] m-0">결과 비교</h2>
            <span className="text-[12.5px] text-[var(--muted)]">
              {totalRunning === 0
                ? "변환을 실행하면 선택한 톤이 나란히 표시됩니다"
                : `${completed} / ${totalRunning} 완료`}
            </span>
          </header>
          <div className="grid grid-cols-2 max-lg:grid-cols-2 max-sm:grid-cols-1 gap-3.5">
            {TONES.filter((t) =>
              totalRunning === 0 ? selected.includes(t.id) : !!results[t.id]
            ).map((t) => (
              <ResultCard key={t.id} tone={t} state={results[t.id] ?? { status: "idle" }} />
            ))}
            {selected.length === 0 && totalRunning === 0 && (
              <div className="col-span-full p-8 border border-dashed border-[var(--border-strong)] rounded-[14px] text-center text-[var(--muted)] text-[13.5px]">
                선택된 톤이 없어요. 위에서 톤을 골라주세요.
              </div>
            )}
          </div>
        </section>

        {/* Future */}
        <section className="grid grid-cols-[1.2fr_1fr] max-lg:grid-cols-1 gap-3.5 mb-10">
          <DropZone />
          <HistoryPanel />
        </section>

        <footer className="flex items-center gap-2.5 text-[12px] font-mono text-[var(--muted)] pt-5 border-t border-[var(--border)]">
          <span>tone-shifter</span>
          <span className="size-[3px] rounded-full bg-[var(--border-strong)]" />
          <span>한국어 어조 변환 · 실험 단계</span>
        </footer>
      </main>
    </div>
  );
}
