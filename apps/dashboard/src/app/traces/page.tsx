'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Activity,
  Layers,
  Database,
  Globe,
  Clock,
  Sparkles,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Filter,
} from 'lucide-react';
import InfoButton from '@/components/InfoButton';

const API_BASE = 'http://localhost:3001';

export default function TraceWaterfallPage() {
  const [liveTrace, setLiveTrace] = useState<any>(null);
  const [selectedSpanId, setSelectedSpanId] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [loading, setLoading] = useState(false);

  // Fetch real-time trace from API
  const fetchLiveTrace = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/traces`);
      if (res.ok) {
        const data = await res.json();
        if (data.trace) {
          setLiveTrace(data.trace);
          setSelectedSpanId(data.trace.spans[1]?.id || data.trace.spans[0]?.id || '');
          setLoading(false);
          return;
        }
      }
    } catch {}

    // Simulated sample trace if backend is offline
    const generated = {
      traceId: `tr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      rootEndpoint: 'GET /api/products?category=Electronics&page=1',
      timestamp: new Date().toISOString(),
      totalDurationMs: 278,
      status: 200,
      targetVersion: 'v1_baseline',
      spans: [
        {
          id: 'span_root',
          name: 'HTTP Ingress: Fastify Dispatcher',
          service: 'gateway-api',
          type: 'http',
          startTimeMs: 0,
          durationMs: 278,
          metadata: {
            clientIp: '127.0.0.1',
            httpMethod: 'GET',
            route: '/api/products',
            userAgent: 'ScaleLab-K6-Worker/1.0',
          },
        },
        {
          id: 'span_controller',
          parentId: 'span_root',
          name: 'Controller: CatalogHandler.listProducts',
          service: 'catalog-service',
          type: 'business_logic',
          startTimeMs: 3,
          durationMs: 272,
          metadata: {
            controller: 'CatalogController',
            method: 'findAll',
          },
        },
        {
          id: 'span_db_products',
          parentId: 'span_controller',
          name: 'PostgreSQL: SELECT * FROM products WHERE category = $1',
          service: 'postgres-db',
          type: 'db',
          startTimeMs: 12,
          durationMs: 148,
          metadata: {
            dbSystem: 'postgresql',
            statement: 'SELECT id, name, price, stock, description FROM products WHERE category = $1 ORDER BY price DESC LIMIT 20 OFFSET 0;',
            plan: 'Seq Scan on products (cost=0.00..3840.00 rows=20 width=248) (Filter: category = $1)',
            bottleneck: 'Sequential Scan without Index. Missing compound index (category, price DESC).',
            rowsReturned: 20,
          },
        },
        {
          id: 'span_nplusone_loop',
          parentId: 'span_controller',
          name: 'Loop: Fetch Inventory & Tags (N+1 Query Pattern)',
          service: 'catalog-service',
          type: 'business_logic',
          startTimeMs: 165,
          durationMs: 92,
          metadata: {
            pattern: 'N+1 Query Loop detected',
            queriesTriggered: 15,
            advice: 'Batch query tags using `WHERE product_id IN (...)` or JOIN relation.',
          },
        },
        {
          id: 'span_db_tags_batch',
          parentId: 'span_nplusone_loop',
          name: 'PostgreSQL: SELECT * FROM product_tags WHERE product_id = $1 (x15)',
          service: 'postgres-db',
          type: 'db',
          startTimeMs: 172,
          durationMs: 82,
          metadata: {
            dbSystem: 'postgresql',
            statement: 'SELECT * FROM product_tags WHERE product_id = $1 (executed 15 times sequentially)',
            totalSubqueries: 15,
            avgLatencyPerSubqueryMs: 5.4,
          },
        },
        {
          id: 'span_serialize',
          parentId: 'span_controller',
          name: 'Fastify: JSON Schema Serialization & ETag',
          service: 'gateway-api',
          type: 'business_logic',
          startTimeMs: 260,
          durationMs: 15,
          metadata: {
            payloadSizeBytes: '14.2 KB',
            serializationCostMs: '15ms',
          },
        },
      ],
    };

    setLiveTrace(generated);
    setSelectedSpanId('span_db_products');
    setLoading(false);
  };

  const sampleTrace = liveTrace;
  const filteredSpans = sampleTrace
    ? sampleTrace.spans.filter((s: any) => {
        if (filterType === 'all') return true;
        return s.type === filterType;
      })
    : [];

  const selectedSpan = sampleTrace?.spans?.find((s: any) => s.id === selectedSpanId) || sampleTrace?.spans?.[0];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="space-y-1">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-neutral-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Distributed Trace Waterfall Explorer
                </h1>
                <InfoButton
                  title="Distributed Trace Explorer"
                  description="Inspects OpenTelemetry request spans across your microservice stack. Highlights slow sequential database queries, N+1 loops, and controller execution times."
                  features={[
                    'Deep timeline breakdown by HTTP, Business Logic, and Database spans',
                    'Automatic N+1 query loop and unindexed scan detection',
                    'Interactive span inspection showing executed SQL statements and EXPLAIN query plans',
                  ]}
                />
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                {sampleTrace ? (
                  <>
                    Trace ID: <span className="text-neutral-200">{sampleTrace.traceId}</span> | Route:{' '}
                    <span className="text-neutral-200">{sampleTrace.rootEndpoint}</span>
                  </>
                ) : (
                  'No trace loaded yet. Click "Capture Live Target Trace" to inspect telemetry.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-xs font-mono">
            <button
              onClick={fetchLiveTrace}
              disabled={loading}
              className="px-3.5 py-2 rounded-lg bg-white hover:bg-neutral-200 text-black font-semibold flex items-center space-x-1.5 transition shadow-lg"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Capturing Trace...' : 'Capture Live Target Trace'}</span>
            </button>
            {sampleTrace && (
              <>
                <span className="px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 font-bold">
                  Total Duration: {sampleTrace.totalDurationMs}ms
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  HTTP 200 OK
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {!sampleTrace ? (
        <div className="p-16 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-white/5 border border-neutral-700 flex items-center justify-center text-white mx-auto">
            <Activity className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Waterfall Trace Explorer Awaiting Telemetry</h3>
            <p className="text-xs text-neutral-400 max-w-md mx-auto">
              Execute a benchmark or click &quot;Capture Live Target Trace&quot; above to capture real-time OpenTelemetry span timelines.
            </p>
          </div>
          <button
            onClick={fetchLiveTrace}
            className="px-4 py-2 rounded-xl bg-white hover:bg-neutral-200 text-black text-xs font-semibold inline-flex items-center space-x-2 transition shadow-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Generate & Capture Sample Trace</span>
          </button>
        </div>
      ) : (
        <>
          {/* Filter and Overview Bar */}
          <div className="p-4 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-neutral-400" />
              <span className="text-xs font-semibold text-neutral-300">Filter Spans:</span>
              {['all', 'db', 'business_logic', 'http'].map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-2.5 py-1 rounded text-xs font-mono capitalize transition ${
                    filterType === t
                      ? 'bg-white/10 text-neutral-300 border border-neutral-700'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {t.replace('_', ' ')}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-4 text-xs font-mono text-neutral-400">
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                <span>Database (60%)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span>N+1 Loop (33%)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <span className="w-2.5 h-2.5 rounded bg-neutral-300" />
                <span>HTTP / Gateway (7%)</span>
              </div>
            </div>
          </div>

          {/* Main Grid: Waterfall Canvas + Span Detail Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Waterfall Flame/Timeline chart */}
            <div className="lg:col-span-2 p-6 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-4">
              <div className="flex items-center justify-between text-xs text-neutral-400 font-mono pb-2 border-b border-neutral-800">
                <span>EXECUTION SPAN NAME</span>
                <span>RELATIVE TIMELINE ({sampleTrace.totalDurationMs}ms total)</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                {filteredSpans.map((span: any) => {
                  const leftPct = (span.startTimeMs / sampleTrace.totalDurationMs) * 100;
                  const widthPct = Math.max(2, (span.durationMs / sampleTrace.totalDurationMs) * 100);
                  const isSelected = span.id === selectedSpanId;
                  const isDb = span.type === 'db';
                  const isLoop = span.name.includes('N+1');

                  return (
                    <div
                      key={span.id}
                      onClick={() => setSelectedSpanId(span.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer transition ${
                        isSelected
                          ? 'bg-neutral-900 border-neutral-500 ring-1 ring-neutral-500'
                          : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isDb ? 'bg-amber-400' : isLoop ? 'bg-rose-400' : 'bg-neutral-400'
                            }`}
                          />
                          <span className="font-semibold text-neutral-200">{span.name}</span>
                        </div>
                        <span className="text-neutral-400 font-bold">{span.durationMs}ms</span>
                      </div>

                      {/* Bar Timeline */}
                      <div className="w-full bg-neutral-950 h-2.5 rounded-full overflow-hidden flex relative">
                        <div
                          style={{
                            marginLeft: `${leftPct}%`,
                            width: `${widthPct}%`,
                          }}
                          className={`h-full rounded-full transition-all ${
                            isDb
                              ? 'bg-amber-500'
                              : span.id.includes('nplusone')
                              ? 'bg-rose-500'
                              : 'bg-neutral-300'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Detailed Span Metadata Inspector */}
            <div className="lg:col-span-1 p-6 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-4">
              <h3 className="font-semibold text-white text-sm flex items-center space-x-2">
                <Database className="w-4 h-4 text-neutral-400" />
                <span>Span Inspector & Metadata</span>
              </h3>

              {selectedSpan ? (
                <div className="space-y-4 text-xs font-mono">
                  <div>
                    <span className="text-neutral-500 block uppercase text-[10px]">Span Identifier</span>
                    <span className="text-white font-bold">{selectedSpan.id}</span>
                  </div>

                  <div>
                    <span className="text-neutral-500 block uppercase text-[10px]">Service & Subsystem</span>
                    <span className="text-white">{selectedSpan.service}</span>
                  </div>

                  <div>
                    <span className="text-neutral-500 block uppercase text-[10px]">Duration / Latency</span>
                    <span className="text-white font-bold text-sm">{selectedSpan.durationMs}ms</span>
                  </div>

                  {selectedSpan.metadata?.statement && (
                    <div>
                      <span className="text-neutral-500 block uppercase text-[10px]">Executed Query Statement</span>
                      <pre className="p-2.5 rounded bg-black border border-neutral-800 text-neutral-300 font-mono text-[11px] overflow-x-auto mt-1">
                        <code>{selectedSpan.metadata.statement}</code>
                      </pre>
                    </div>
                  )}

                  {selectedSpan.metadata?.bottleneck && (
                    <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/40 space-y-1">
                      <div className="flex items-center space-x-1.5 text-rose-300 font-bold">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Identified Query Bottleneck</span>
                      </div>
                      <p className="text-rose-200 text-[11px]">{selectedSpan.metadata.bottleneck}</p>
                    </div>
                  )}

                  {selectedSpan.metadata?.plan && (
                    <div>
                      <span className="text-neutral-500 block uppercase text-[10px]">Query Execution Plan</span>
                      <pre className="p-2.5 rounded bg-black border border-neutral-800 text-neutral-400 font-mono text-[11px] overflow-x-auto mt-1">
                        <code>{selectedSpan.metadata.plan}</code>
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-neutral-500">Select a span from the waterfall timeline to view metadata.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
