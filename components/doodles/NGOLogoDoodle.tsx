import type { NGO } from "@/lib/types";

interface NGOLogoDoodleProps {
  ngo: NGO;
}

export function NGOLogoDoodle({ ngo }: NGOLogoDoodleProps) {
  const { palette } = ngo;

  return (
    <svg
      viewBox="0 0 220 160"
      role="img"
      aria-label={`${ngo.name} doodle logo`}
      className="h-28 w-full"
    >
      <rect x="12" y="15" width="195" height="130" rx="28" fill={palette.fill} opacity="0.9" />
      <path
        d="M35 120 C60 72, 90 145, 118 84 C132 56, 170 105, 190 70"
        stroke={palette.ink}
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M28 55 C52 25, 96 34, 128 52 C166 73, 185 41, 196 39"
        stroke={palette.accent}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="72" cy="98" r="10" fill={palette.accent} opacity="0.6" />
      <circle cx="147" cy="57" r="8" fill={palette.ink} opacity="0.5" />
      <path
        d="M48 34 Q64 24 80 34"
        stroke={palette.ink}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
