import { HistoryIcon } from "@/components/icons";

const ITEMS = [
  { time: "방금 전", text: "내일 회의 30분만 늦출 수 있을까요?", tones: ["정중", "캐주얼", "공감"] },
  { time: "2시간 전", text: "이번 주까지 보내드리기로 한 자료…", tones: ["정중", "공감"] },
  { time: "어제", text: "이거 왜 아직도 안 됐어요?", tones: ["정중", "공감", "직설"] },
  { time: "3일 전", text: "회식 못 갈 것 같아요 ㅠㅠ", tones: ["캐주얼", "공감"] },
];

export function HistoryPanel() {
  return (
    <aside className="bg-[var(--surface)] border border-[var(--border)] rounded-[14px] p-4 px-[18px] flex flex-col">
      <header className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-1.5 text-[13px] font-mono uppercase tracking-wider text-[var(--muted)]">
          <HistoryIcon /> <span>최근 변환</span>
        </div>
        <span className="text-[11px] font-mono text-[var(--muted)]">로컬 저장</span>
      </header>
      <ul className="list-none m-0 p-0 flex flex-col">
        {ITEMS.map((it, i) => (
          <li key={i} className="py-2.5 border-t border-[var(--border)] first:border-t-0">
            <div className="flex items-center gap-2 text-[11px] text-[var(--muted)] font-mono">
              <span>{it.time}</span>
              <span className="size-[2px] rounded-full bg-[var(--border-strong)]" />
              <span>{it.tones.join(" · ")}</span>
            </div>
            <div className="text-[13.5px] text-[var(--text-2)] mt-1 whitespace-nowrap overflow-hidden text-ellipsis">{it.text}</div>
          </li>
        ))}
      </ul>
      <div className="mt-2.5 pt-2.5 border-t border-[var(--border)] flex items-center gap-2">
        <span className="font-mono text-[10px] px-1.5 py-0.5 border border-[var(--border-strong)] rounded-full text-[var(--muted)] bg-[var(--surface)] uppercase tracking-wider">예정</span>
        <span className="text-[11.5px] text-[var(--muted)]">로그인 없이 브라우저에 저장됩니다</span>
      </div>
    </aside>
  );
}
