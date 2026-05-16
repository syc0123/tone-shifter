"use client";

import { useState } from "react";
import { Chevron } from "@/components/icons";
import type { ContextValue } from "@/app/page";

type Props = {
  value: ContextValue;
  onChange: (v: ContextValue) => void;
};

export function ContextForm({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const filled = [value.recipient, value.relationship, value.purpose].filter(Boolean).length;

  return (
    <div className="border border-[var(--border)] rounded-[10px] bg-[var(--surface-2)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3.5 py-3 text-left hover:bg-[var(--hover)]"
      >
        <span className="flex items-baseline gap-3">
          <span className="text-sm font-medium">상황 컨텍스트</span>
          <span className="text-[12px] text-[var(--muted)]">
            {filled > 0 ? `${filled}/3 입력됨` : "선택 입력 — 어조 정확도 ↑"}
          </span>
        </span>
        <Chevron style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .18s ease" }} />
      </button>
      {open && (
        <div className="grid grid-cols-2 max-sm:grid-cols-1 gap-x-3 gap-y-2.5 px-3.5 pb-3.5 pt-1">
          <Field label="받는 사람" value={value.recipient ?? ""} onChange={(v) => onChange({ ...value, recipient: v })} placeholder="예) 김 팀장님" />
          <Field label="관계" value={value.relationship ?? ""} onChange={(v) => onChange({ ...value, relationship: v })} placeholder="예) 직속 상사 / 거래처 / 동기" />
          <Field full label="목적" value={value.purpose ?? ""} onChange={(v) => onChange({ ...value, purpose: v })} placeholder="예) 일정 조정 요청 / 사과 / 자료 공유" />
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, full }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; full?: boolean;
}) {
  return (
    <label className={["flex flex-col gap-1.5", full && "col-span-full"].filter(Boolean).join(" ")}>
      <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--muted)]">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-[6px] px-2.5 py-2 text-[13.5px] outline-none focus:border-[var(--accent)] focus:ring-[3px] focus:ring-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
      />
    </label>
  );
}
