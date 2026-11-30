export type CsvRow = Record<string, string>;

export type RevenueMapping = {
  revenue: string;
  member?: string;
  plan?: string;
  status?: string;
};

export type RevenueImport = {
  rows: CsvRow[];
  errors: string[];
  totalRevenue: number;
  segments: { label: string; rows: number; revenue: number }[];
};

/** Parse a small, local CSV export without accepting malformed quoting or ragged rows. */
export function parseCsv(text: string): CsvRow[] {
  if (text.length > 5_000_000) throw new Error('CSV is larger than 5 MB. Export a smaller date range.');
  const source = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;

  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = false;
      else cell += char;
      continue;
    }
    if (char === '"') {
      if (cell.length) throw new Error('A quote appears in the middle of an unquoted CSV value.');
      quoted = true;
    } else if (char === ',') { row.push(cell.trim()); cell = ''; }
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && source[i + 1] === '\n') i += 1;
      row.push(cell.trim()); cell = '';
      if (row.some(value => value !== '')) rows.push(row);
      row = [];
    } else cell += char;
  }
  if (quoted) throw new Error('CSV has an unclosed quoted value.');
  row.push(cell.trim());
  if (row.some(value => value !== '')) rows.push(row);
  if (rows.length < 2) throw new Error('CSV needs a header and at least one data row.');
  if (rows.length > 5001) throw new Error('CSV has more than 5,000 rows. Export a smaller date range.');

  const headers = rows[0].map(value => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  if (headers.some(value => !value)) throw new Error('Every CSV column needs a header.');
  if (new Set(headers).size !== headers.length) throw new Error('CSV headers must be unique after normalization.');

  return rows.slice(1).map((values, index) => {
    if (values.length !== headers.length) throw new Error(`Row ${index + 2} has ${values.length} columns; expected ${headers.length}.`);
    return Object.fromEntries(headers.map((header, column) => [header, values[column]]));
  });
}

export function parseRevenueAmount(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const negative = /^\(.*\)$/.test(trimmed);
  const numeric = trimmed.replace(/[,$€£¥₹\s]/g, '').replace(/^\((.*)\)$/, '$1');
  if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(numeric)) return null;
  const amount = Number(numeric) * (negative ? -1 : 1);
  return Number.isFinite(amount) ? amount : null;
}

/** Normalize mapped columns and return a privacy-safe preview with no member identifiers. */
export function mapRevenueCsv(rows: CsvRow[], mapping: RevenueMapping): RevenueImport {
  if (!mapping.revenue || !rows.length) throw new Error('Choose a revenue column and import at least one data row.');
  const errors: string[] = [];
  const normalized = rows.flatMap((row, index) => {
    const revenue = parseRevenueAmount(row[mapping.revenue] ?? '');
    if (revenue === null) { errors.push(`Row ${index + 2} has no valid amount in “${mapping.revenue}”.`); return []; }
    return [{
      revenue: String(revenue),
      member: mapping.member ? (row[mapping.member] ?? '') : '',
      plan: mapping.plan ? (row[mapping.plan] ?? 'Unspecified') : 'Unspecified',
      status: mapping.status ? (row[mapping.status] ?? 'Unspecified') : 'Unspecified',
    }];
  });

  const groups = new Map<string, { rows: number; revenue: number }>();
  for (const item of normalized) {
    for (const [dimension, label] of [['Plan', item.plan], ['Status', item.status]]) {
      const key = `${dimension}: ${label || 'Unspecified'}`;
      const current = groups.get(key) ?? { rows: 0, revenue: 0 };
      current.rows += 1;
      current.revenue += Number(item.revenue);
      groups.set(key, current);
    }
  }
  return {
    rows: normalized,
    errors,
    totalRevenue: normalized.reduce((total, item) => total + Number(item.revenue), 0),
    segments: [...groups].map(([label, value]) => ({ label, ...value })).sort((a, b) => b.revenue - a.revenue),
  };
}
