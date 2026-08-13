/**
 * @format
 */

import { hoursFromNow, friendlyDate } from '../src/utils/date';

describe('date helpers', () => {
  it('builds a future iso timestamp', () => {
    const value = hoursFromNow(1);
    expect(new Date(value).getTime()).toBeGreaterThan(Date.now());
  });

  it('formats today labels', () => {
    const label = friendlyDate(new Date().toISOString());
    expect(label).toMatch(/Today/i);
  });

  it('returns null for empty values', () => {
    expect(friendlyDate(null)).toBeNull();
    expect(friendlyDate(undefined)).toBeNull();
  });
});
