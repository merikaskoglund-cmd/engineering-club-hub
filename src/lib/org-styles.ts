export const orgStyles = {
  IISE: {
    badge: "bg-amber-100 text-amber-800",
    border: "border-amber-200",
    header: "from-amber-400 via-orange-400 to-yellow-300",
    dot: "bg-amber-500",
  },
  ASME: {
    badge: "bg-rose-100 text-rose-800",
    border: "border-rose-200",
    header: "from-rose-500 via-pink-500 to-fuchsia-400",
    dot: "bg-rose-500",
  },
  IEEE: {
    badge: "bg-cyan-100 text-cyan-800",
    border: "border-cyan-200",
    header: "from-cyan-500 via-sky-500 to-blue-500",
    dot: "bg-cyan-500",
  },
} as const;

export type OrgCode = keyof typeof orgStyles;

export function isOrgCode(value: string): value is OrgCode {
  return value in orgStyles;
}

export function getOrgStyle(code: string) {
  return isOrgCode(code) ? orgStyles[code] : orgStyles.IEEE;
}
