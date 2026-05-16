"use client";

import { useState } from "react";
import { ImageIcon } from "@/components/icons";

export function DropZone() {
  const [hover, setHover] = useState(false);
  return (
    <div
      data-hover={hover}
      onDragOver={(e) => { e.preventDefault(); setHover(true); }}
      onDragLeave={() => setHover(false)}
      onDrop={(e) => { e.preventDefault(); setHover(false); }}
      className="relative flex items-center gap-3.5 p-5 border border-dashed border-[var(--border-strong)] rounded-[14px] bg-[var(--surface-2)] data-[hover=true]:border-[var(--accent)] data-[hover=true]:bg-[color-mix(in_srgb,var(--accent)_6%,var(--surface-2))]"
    >
      <div className="inline-flex items-center justify-center size-9 border border-[var(--border)] rounded-[6px] bg-[var(--surface)] flex-none">
        <ImageIcon />
      </div>
      <div className="flex-1">
        <div className="text-sm font-medium">캡처 이미지에서 텍스트 추출</div>
        <div className="text-[12.5px] text-[var(--muted)] mt-0.5">
          카톡·슬랙 캡처를 끌어다 놓거나 <kbd className="font-mono text-[11px] px-1.5 py-px border border-[var(--border)] rounded bg-[var(--surface)]">⌘V</kbd>로 붙여넣기
        </div>
      </div>
      <Badge>예정</Badge>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--border-strong)] rounded-full text-[var(--muted)] bg-[var(--surface)] uppercase tracking-wider whitespace-nowrap">
      {children}
    </span>
  );
}
