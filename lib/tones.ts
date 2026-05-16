export type ToneId = "polite" | "casual" | "direct" | "empathetic";

export type Tone = {
  id: ToneId;
  label: string;
  sub: string;
  desc: string;
  dot: string;
};

export const TONES: Tone[] = [
  { id: "polite",     label: "정중",   sub: "Polite",      desc: "윗사람·고객·공식 채널",  dot: "oklch(0.62 0.10 248)" },
  { id: "casual",     label: "캐주얼", sub: "Casual",      desc: "동료·친한 사이",         dot: "oklch(0.72 0.12 78)"  },
  { id: "direct",     label: "직설",   sub: "Direct",      desc: "용건만 짧고 명확하게",    dot: "oklch(0.60 0.14 22)"  },
  { id: "empathetic", label: "공감",   sub: "Empathetic",  desc: "감정 배려·완충",         dot: "oklch(0.68 0.10 160)" },
];
