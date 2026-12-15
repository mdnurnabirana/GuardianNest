/**
 * One status → colour-code map for the whole app (pills, board, charts, auth legend).
 * Code meaning: saffron awaiting · cobalt in progress · moss done/good ·
 * vermilion failed/cancelled · plum needs review · ink closed/neutral.
 * Colour never stands alone: every use ships with the status label.
 */
export type StatusCode = "saffron" | "cobalt" | "moss" | "vermilion" | "plum" | "ink";

export const STATUS_CODE: Record<string, StatusCode> = {
  Pending: "saffron",
  Unpaid: "saffron",
  Confirmed: "cobalt",
  Completed: "moss",
  Paid: "moss",
  Active: "moss",
  Verified: "moss",
  Cancelled: "vermilion",
  Rejected: "vermilion",
  Failed: "vermilion",
  Disputed: "plum",
  Refunded: "ink",
};

export const CODE_BG: Record<StatusCode, string> = {
  saffron: "bg-code-saffron",
  cobalt: "bg-code-cobalt",
  moss: "bg-code-moss",
  vermilion: "bg-code-vermilion",
  plum: "bg-code-plum",
  ink: "bg-ink-muted",
};

export const CODE_VAR: Record<StatusCode, string> = {
  saffron: "var(--code-saffron)",
  cobalt: "var(--code-cobalt)",
  moss: "var(--code-moss)",
  vermilion: "var(--code-vermilion)",
  plum: "var(--code-plum)",
  ink: "var(--ink-muted)",
};

export const statusBg = (status: string) => CODE_BG[STATUS_CODE[status] ?? "ink"];
export const statusVar = (status: string) => CODE_VAR[STATUS_CODE[status] ?? "ink"];
