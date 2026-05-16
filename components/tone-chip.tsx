import type { Tone, ToneId } from "@/lib/tones";

type Props = {
  tone: Tone;
  selected: boolean;
  onToggle: () => void;
  disabled?: boolean;
};

export function ToneChip({ tone, selected, onToggle, disabled }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={disabled}
      aria-pressed={selected}
      data-selected={selected}
      className={[
        "flex items-center gap-2 px-3 py-2.5 rounded-[10px] text-left transition-colors",
        "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-2)]",
        "hover:enabled:bg-[var(--hover)] hover:enabled:border-[var(--border-strong)]",
        "data-[selected=true]:bg-[var(--text)] data-[selected=true]:text-[var(--bg)] data-[selected=true]:border-[var(--text)]",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      ].join(" ")}
    >
      <span
        className="size-2 rounded-full flex-none"
        style={{
          background: tone.dot,
          boxShadow: "0 0 0 2px color-mix(in srgb, var(--bg) 70%, transparent)",
        }}
      />
      <span className="font-semibold text-sm tracking-tight">{tone.label}</span>
      <span className="font-mono text-[11px] text-[var(--muted)] ml-auto group-data-[selected=true]:text-[color-mix(in_srgb,var(--bg)_60%,transparent)]">
        {tone.sub}
      </span>
    </button>
  );
}
