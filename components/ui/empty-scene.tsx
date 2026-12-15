/** Small line-drawn scenes for empty states, in the status-code chip colours. */
export type SceneName = "nest" | "calendar" | "hearts" | "star";

const stroke = "var(--ink)";

export function EmptyScene({ scene }: { scene: SceneName }) {
  const common = { width: 120, height: 88, viewBox: "0 0 120 88", fill: "none", "aria-hidden": true } as const;
  const line = { stroke, strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  if (scene === "calendar") {
    return (
      <svg {...common}>
        <rect x="22" y="18" width="76" height="58" rx="6" fill="var(--surface)" {...line} />
        <path d="M22 34h76" {...line} />
        <path d="M42 12v12M78 12v12" {...line} />
        <rect x="32" y="42" width="12" height="10" rx="2" fill="var(--code-saffron)" />
        <rect x="54" y="42" width="12" height="10" rx="2" fill="var(--code-cobalt)" />
        <rect x="76" y="42" width="12" height="10" rx="2" fill="var(--code-moss)" opacity=".85" />
        <rect x="32" y="58" width="12" height="10" rx="2" stroke={stroke} strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="100" cy="70" r="9" fill="var(--code-vermilion)" />
        <path d="M96 70h8M100 66v8" stroke="var(--surface)" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (scene === "hearts") {
    return (
      <svg {...common}>
        <path d="M60 70C34 54 30 38 42 30c8-5 14 0 18 7 4-7 10-12 18-7 12 8 8 24-18 40z" fill="var(--code-vermilion)" opacity=".9" {...line} />
        <path d="M24 56c-12-8-14-16-8-20 4-2 7 0 8 3 1-3 4-5 8-3 6 4 4 12-8 20z" fill="var(--code-saffron)" {...line} />
        <path d="M100 52c-10-7-12-14-7-17 3-2 6 0 7 3 1-3 4-5 7-3 5 3 3 10-7 17z" fill="var(--code-plum)" opacity=".85" {...line} />
        <path d="M20 76h80" {...line} opacity=".35" />
      </svg>
    );
  }
  if (scene === "star") {
    return (
      <svg {...common}>
        <path d="M60 14l9 20 22 2-17 15 5 21-19-12-19 12 5-21-17-15 22-2z" fill="var(--code-saffron)" {...line} />
        <path d="M22 28l2 5 5 1-4 4 1 5-4-3-5 3 1-5-4-4 5-1z" fill="var(--code-cobalt)" opacity=".8" />
        <path d="M100 56l2 5 5 1-4 4 1 5-4-3-5 3 1-5-4-4 5-1z" fill="var(--code-moss)" opacity=".85" />
        <path d="M30 78h60" {...line} opacity=".35" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M18 50c0 18 18 28 42 28s42-10 42-28" fill="var(--surface)" {...line} />
      <path d="M18 50c10 6 24 8 42 8s32-2 42-8" {...line} />
      <path d="M26 58c8 4 20 6 34 6s26-2 34-6M34 68c8 3 16 4 26 4s18-1 26-4" {...line} opacity=".5" />
      <ellipse cx="46" cy="42" rx="9" ry="12" fill="var(--code-cobalt)" opacity=".15" stroke={stroke} strokeWidth="1.4" />
      <ellipse cx="62" cy="38" rx="9" ry="12" fill="var(--code-saffron)" opacity=".3" stroke={stroke} strokeWidth="1.4" />
      <ellipse cx="78" cy="43" rx="8" ry="11" fill="var(--code-moss)" opacity=".25" stroke={stroke} strokeWidth="1.4" />
      <path d="M96 22c4-6 10-6 12 0-4 2-8 2-12 0z" fill="var(--code-moss)" opacity=".7" />
    </svg>
  );
}
