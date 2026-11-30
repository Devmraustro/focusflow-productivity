/**
 * Compact, collision-resistant id generator.
 * Uses crypto.randomUUID when available and falls back to a timestamp +
 * random-string combo for older environments / test runners.
 */
export function createId(prefix = ""): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}_${uuid}` : uuid;
}
