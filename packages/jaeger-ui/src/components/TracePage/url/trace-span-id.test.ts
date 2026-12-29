// Copyright (c) 2026 The Jaeger Authors.
// SPDX-License-Identifier: Apache-2.0

import { ensureSubtreeSearch, parseTraceRouteId } from './trace-span-id';

describe('parseTraceRouteId', () => {
  it('returns the id unchanged when there is no span suffix', () => {
    expect(parseTraceRouteId('abc123')).toEqual({ traceId: 'abc123' });
  });

  it('splits a single colon into trace ID and span ID', () => {
    expect(parseTraceRouteId('traceid:spanid')).toEqual({ traceId: 'traceid', spanId: 'spanid' });
  });

  it('does not split when a colon is leading, trailing, or repeated', () => {
    expect(parseTraceRouteId(':span')).toEqual({ traceId: ':span' });
    expect(parseTraceRouteId('trace:')).toEqual({ traceId: 'trace:' });
    expect(parseTraceRouteId('a:b:c')).toEqual({ traceId: 'a:b:c' });
  });
});

describe('ensureSubtreeSearch', () => {
  it('adds a keep-subtree clause', () => {
    const search = ensureSubtreeSearch('', 'child');
    expect(search.startsWith('?')).toBe(true);
    expect(search).toContain('subtree');
    expect(search).toContain('child');
  });

  it('does not duplicate an existing subtree clause for the same span', () => {
    const once = ensureSubtreeSearch('', 'child');
    expect(ensureSubtreeSearch(once, 'child')).toBe(once);
  });
});
