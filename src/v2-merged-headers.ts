export const UNPARSEABLE_TABLE_MARKER = '[需OCR/人工核查]';

export function flattenTableHeadersV2(rows: ReadonlyArray<ReadonlyArray<string>>): {
  schema: 'DomainResult/v1';
  headers: string[];
  needsOcr: boolean;
} {
  if (rows.length === 0) {
    return { schema: 'DomainResult/v1', headers: [UNPARSEABLE_TABLE_MARKER], needsOcr: true };
  }
  const cols = Math.max(...rows.map((r) => r.length));
  const filled = rows.map((row) => {
    let last = '';
    return Array.from({ length: cols }, (_, i) => {
      const v = String(row[i] ?? '').trim();
      if (v) last = v;
      return last;
    });
  });
  const headers = Array.from({ length: cols }, (_, c) => {
    const parts: string[] = [];
    for (const r of filled) {
      if (r[c] && parts[parts.length - 1] !== r[c]) parts.push(r[c]);
    }
    return parts.join(' / ') || `col_${c + 1}`;
  });
  return { schema: 'DomainResult/v1', headers, needsOcr: false };
}
