import {readFileSync} from 'node:fs';
import {describe, expect, it} from 'vitest';
import {parseCSV} from '../src/engine/data';
import {runTool, type ToolInput} from '../src/engine/operations';

const fixture = (name: string) => ({
  ...parseCSV(readFileSync(new URL('./fixtures/merchant-quickstart/' + name, import.meta.url), 'utf8')),
  hash: 'synthetic-quickstart',
});

const defaults = {key: '', otherKey: '', columns: [], price: '', otherPrice: '', currency: 'USD'} satisfies Omit<ToolInput, 'id' | 'table'>;

describe('merchant quickstart downloadable examples', () => {
  it('reports duplicate and blank SKU groups without conflating leading zeros', () => {
    const table = fixture('duplicate-skus.csv');
    const before = JSON.stringify(table);
    const result = runTool({...defaults, id: 'duplicate-sku-finder', table, key: 'SKU'});
    expect(result.summary).toBe('2 duplicate or blank groups');
    expect(result.rows).toEqual([
      {value: '001', rows: [2, 3], issue: 'duplicate'},
      {value: '', rows: [5], issue: 'blank'},
    ]);
    expect(JSON.stringify(table)).toBe(before);
  });

  it('diagnoses the missing supported legacy Shopify field without certifying imports', () => {
    const result = runTool({...defaults, id: 'shopify-csv-validator', table: fixture('shopify-structure.csv')});
    expect(result.summary).toBe('Legacy headings · 1 records · 1 diagnostic issues; NOT import-ready');
    expect(result.rows).toEqual([
      {row: 1, field: 'Cost per item', issue: 'Missing required column in supported diagnostic subset'},
    ]);
    expect(result.download).toBeUndefined();
  });

  it('compares exact costs only for shared text keys and illustrates additions/removals separately', () => {
    const table = fixture('supplier-before.csv');
    const other = fixture('supplier-after.csv');
    const input = {...defaults, table, other, key: 'SKU', otherKey: 'SKU', price: 'Cost', otherPrice: 'Cost'};
    const before = JSON.stringify([table, other]);
    const result = runTool({...input, id: 'supplier-price-comparator'});
    expect(result.summary).toBe('2 common items compared; no conversion');
    expect(result.rows).toEqual([
      {key: '001', before: '20.00', after: '23.00', delta: '3.00', percent: '15%', currency: 'USD'},
      {key: '1', before: '15.00', after: '14.50', delta: '-0.50', percent: '-3.33%', currency: 'USD'},
    ]);
    const comparison = runTool({...input, id: 'catalog-comparison', columns: ['Cost']});
    expect(comparison.rows).toEqual(expect.arrayContaining([
      {key: '002', status: 'missing in second'},
      {key: '003', status: 'added in second'},
    ]));
    expect(comparison.summary).toContain('missing is not a deletion instruction');
    expect(JSON.stringify([table, other])).toBe(before);
  });
});
