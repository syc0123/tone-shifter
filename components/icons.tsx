import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 14,
  height: 14,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const Copy = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><rect x="5" y="5" width="8" height="8" rx="1.5" /><path d="M3 11V4a1 1 0 0 1 1-1h7" /></svg>
);
export const Check = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} strokeWidth={1.6} {...p}><path d="M3.5 8.5 6.5 11.5 12.5 5" /></svg>
);
export const Chevron = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} width={12} height={12} strokeWidth={1.6} {...p}><path d="M4 6l4 4 4-4" /></svg>
);
export const Sun = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><circle cx="8" cy="8" r="3" /><path d="M8 1.5v1.5M8 13v1.5M1.5 8h1.5M13 8h1.5M3.3 3.3l1.05 1.05M11.65 11.65l1.05 1.05M3.3 12.7l1.05-1.05M11.65 4.35l1.05-1.05" /></svg>
);
export const Moon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M13 9.5A5.5 5.5 0 0 1 6.5 3 5.5 5.5 0 1 0 13 9.5z" /></svg>
);
export const ImageIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><rect x="2" y="3" width="12" height="10" rx="1.5" /><circle cx="6" cy="7" r="1.2" /><path d="m2.5 12 3.5-3.5 3 3 2-2 2.5 2.5" /></svg>
);
export const HistoryIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M2.5 8a5.5 5.5 0 1 0 1.6-3.9L2.5 5.5" /><path d="M2.5 2.5v3h3" /><path d="M8 5v3l2 1.2" /></svg>
);
export const Sparkle = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M8 2v3M8 11v3M2 8h3M11 8h3M4.2 4.2l2.1 2.1M9.7 9.7l2.1 2.1M4.2 11.8 6.3 9.7M9.7 6.3l2.1-2.1" /></svg>
);
export const Warn = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...p}><path d="M8 2 1.5 13.5h13L8 2z" /><path d="M8 6.5v3M8 11.5v.5" /></svg>
);
export const Spinner = (p: SVGProps<SVGSVGElement>) => (
  <svg width="14" height="14" viewBox="0 0 16 16" className="animate-spin" {...p}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".25" strokeWidth="2" fill="none" />
    <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
  </svg>
);
