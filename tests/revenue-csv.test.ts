import { describe, expect, it } from 'vitest';
import { mapRevenueCsv, parseCsv, parseRevenueAmount } from '../packages/tool-engine/src/revenue-csv';

describe('local creator revenue CSV import', () => {
  it('parses UTF-8 BOM, quoted commas, escaped quotes, and embedded newlines', () => {
    const rows = parseCsv('\uFEFFmember_id,monthly_revenue,plan,status\r\n"m-1","$1,200.50","monthly, annual","active"\r\n"m-2","24","annual","paused"');
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ member_id: 'm-1', monthly_revenue: '$1,200.50', plan: 'monthly, annual' });
  });

  it('rejects malformed quotes, duplicate normalized headers, and ragged rows', () => {
    expect(() => parseCsv('member,revenue\n1,"12')).toThrow(/unclosed quoted/i);
    expect(() => parseCsv('plan name,plan-name\n1,2')).toThrow(/unique/i);
    expect(() => parseCsv('member,revenue\n1,12,extra')).toThrow(/expected 2/i);
  });

  it('validates mapped amounts and creates aggregate-only plan and status segments', () => {
    const source = parseCsv('email,monthly revenue,tier,state\na@example.test,"$1,200.50",gold,active\nb@example.test,24,basic,cancelled\nc@example.test,nope,basic,active');
    const report = mapRevenueCsv(source, { revenue: 'monthly_revenue', member: 'email', plan: 'tier', status: 'state' });
    expect(report.rows).toHaveLength(2);
    expect(report.totalRevenue).toBe(1224.5);
    expect(report.errors).toHaveLength(1);
    expect(report.segments.some(segment => segment.label === 'Plan: gold' && segment.revenue === 1200.5)).toBe(true);
    expect(JSON.stringify(report.segments)).not.toContain('example.test');
  });

  it('accepts common currency and negative refund formats without guessing invalid values', () => {
    expect(parseRevenueAmount('($1,240.25)')).toBe(-1240.25);
    expect(parseRevenueAmount('€ 55.10')).toBe(55.1);
    expect(parseRevenueAmount('unknown')).toBeNull();
  });
});
