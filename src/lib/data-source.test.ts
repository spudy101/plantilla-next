import { describe, expect, it } from 'vitest';
import { resolveDataSource } from './data-source';

describe('resolveDataSource', () => {
  it('usa la fuente global cuando no hay override', () => {
    expect(resolveDataSource('catalog', { DATA_SOURCE: 'http' })).toBe('http');
    expect(resolveDataSource('orders', { DATA_SOURCE: 'mock' })).toBe('mock');
  });

  it('el override por feature manda sobre la global', () => {
    expect(resolveDataSource('catalog', { DATA_SOURCE: 'mock', DATA_SOURCE_CATALOG: 'http' })).toBe('http');
    expect(resolveDataSource('orders', { DATA_SOURCE: 'mock', DATA_SOURCE_CATALOG: 'http' })).toBe('mock');
  });
});
