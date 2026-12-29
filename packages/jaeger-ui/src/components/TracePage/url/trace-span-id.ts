// Copyright (c) 2026 The Jaeger Authors.
// SPDX-License-Identifier: Apache-2.0

import queryString from 'query-string';

import { decodeClause, encodeClause } from '../spanFilter';

/**
 * Splits `/trace/{traceId}:{spanId}` as proposed in #255. A second colon is
 * left on the trace ID so an unusual ID is not truncated.
 */
export function parseTraceRouteId(id: string): { traceId: string; spanId?: string } {
  const colon = id.indexOf(':');
  if (colon <= 0 || colon === id.length - 1) return { traceId: id };
  if (id.indexOf(':', colon + 1) !== -1) return { traceId: id };
  return { traceId: id.slice(0, colon), spanId: id.slice(colon + 1) };
}

/**
 * Adds `f=k:subtree:{spanId}` when that clause is not already in the query.
 * Returns the original search (including a leading `?`) when nothing changes.
 */
export function ensureSubtreeSearch(search: string, spanId: string): string {
  const trimmed = spanId.trim();
  if (!trimmed) return search;
  const params = queryString.parse(search);
  const existing = params.f;
  const values = (Array.isArray(existing) ? existing : existing == null ? [] : [existing]).filter(
    (v): v is string => typeof v === 'string'
  );
  const encoded = encodeClause({ verb: 'keep', criterion: { shape: 'subtree', spanID: trimmed } });
  const already = values.some(value => {
    const clause = decodeClause(value);
    return clause?.criterion.shape === 'subtree' && clause.criterion.spanID === trimmed;
  });
  if (already) return search;
  params.f = [...values, encoded];
  const result = queryString.stringify(params);
  if (!result) return search;
  return search.startsWith('?') || search === '' ? `?${result}` : result;
}
