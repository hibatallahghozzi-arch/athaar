export interface Segment { text: string; tag?: string }
/** Splits "Chaque <k1>élève</k1> compte." into plain and tagged segments (react-i18next's <Trans> is DOM-oriented). */
export function parseTagged(input: string): Segment[] {
  const out: Segment[] = [];
  const re = /<(\w+)>(.*?)<\/\1>/g;
  let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    if (m.index > last) out.push({ text: input.slice(last, m.index) });
    out.push({ text: m[2], tag: m[1] });
    last = m.index + m[0].length;
  }
  if (last < input.length) out.push({ text: input.slice(last) });
  return out;
}
