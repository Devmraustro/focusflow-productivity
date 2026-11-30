/** Tiny helper so tests can stub the clock without touching every call site. */
export function nowIso(): string {
  return new Date().toISOString();
}

export function nowMs(): number {
  return Date.now();
}
