/**
 * Progress comes ONLY from recorded intervention actions (completed / total), never from a prediction.
 * With no recorded action (total <= 0, or invalid numbers) there is "no data": never show 0%.
 */
export type Progress = { kind: "none" } | { kind: "value"; pct: number; completed: number; total: number };

export function computeProgress(completed: number, total: number): Progress {
  if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0) return { kind: "none" };
  const done = Math.min(Math.max(completed, 0), total);
  return { kind: "value", pct: Math.round((done / total) * 100), completed: done, total };
}
