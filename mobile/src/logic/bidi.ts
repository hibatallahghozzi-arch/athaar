/** First Strong Isolate / Pop Directional Isolate. */
export const FSI = "⁨";
export const PDI = "⁩";

/**
 * Wraps inserted text (names) in Unicode isolates so a Latin name inside an Arabic sentence (or the
 * reverse) cannot reorder the surrounding words or punctuation. Mirrors the web `{{name, bidi}}` formatter.
 */
export const isolate = (value: unknown): string => `${FSI}${String(value)}${PDI}`;
