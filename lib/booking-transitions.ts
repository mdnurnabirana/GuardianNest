/** Legal admin status moves. Shared by the board UI, details dialog and API. */
export const BOOKING_TRANSITIONS: Record<string, string[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Completed", "Cancelled", "Disputed"],
  Completed: ["Disputed", "Cancelled"],
  Disputed: ["Confirmed", "Completed", "Cancelled"],
  Cancelled: [],
};

export function canTransition(from: string, to: string) {
  return from === to || (BOOKING_TRANSITIONS[from] ?? []).includes(to);
}
