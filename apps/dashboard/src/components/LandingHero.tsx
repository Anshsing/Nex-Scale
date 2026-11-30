'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Activity,
  Cpu,
  Layers,
  Sparkles,
  GitCompare,
  CheckCircle2,
  Terminal,
  Shield,
  Zap,
} from 'lucide-react';

export default function LandingHero() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  return (
    <div className="relative z-10 space-y-36 py-16">
      {/* Dynamic Cursor Spotlight Effect */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px, rgba(255,255,255,0.04), transparent 80%)`,
        }}
      />

      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-8 relative z-10 pt-8">
        <div className="inline-flex items-center space-x-2.5 px-3.5 py-1.5 rounded-full bg-neutral-900/80 border border-neutral-700/60 text-neutral-300 text-[11px] font-mono tracking-widest uppercase shadow-2xl backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          <span>ScaleLab — 3D Performance Engineering</span>
        </div>

        <h1 className="text-5xl sm:text-7xl font-black tracking-tight text-white leading-[1.08]">
          MEASURE. DIAGNOSE.<br />
          <span className="text-neutral-500 hover:text-white transition duration-500">
            OPTIMIZE. VERIFY.
          </span>
        </h1>

        <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto leading-relaxed font-light">
          A high-performance observability & load generation architecture. Uncover unindexed database sequential scans, serial N+1 queries, and concurrency bottlenecks with interactive telemetry.
        </p>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/register"
            className="group px-7 py-3.5 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs flex items-center space-x-2.5 transition shadow-2xl hover:shadow-white/20 hover:scale-[1.02]"
          >
            <span>Create Engineering Account</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </Link>
          <Link
            href="/login"
            className="px-7 py-3.5 rounded-xl bg-neutral-950/80 hover:bg-neutral-900 text-neutral-300 hover:text-white border border-neutral-800 font-medium text-xs transition backdrop-blur"
          >
            Sign In to Console
          </Link>
        </div>

        {/* Technical Specs Metric Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto pt-8 border-t border-neutral-800/80 text-left font-mono">
          <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="text-[10px] text-neutral-500 uppercase block">Concurrency</span>
            <span className="text-lg font-bold text-white">5,000+ VUs</span>
            <span className="text-[10px] text-neutral-500 block">k6 Worker Engine</span>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="text-[10px] text-neutral-500 uppercase block">Telemetry</span>
            <span className="text-lg font-bold text-white">&lt; 1ms Ticks</span>
            <span className="text-[10px] text-neutral-500 block">SSE Streaming</span>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="text-[10px] text-neutral-500 uppercase block">Analysis</span>
            <span className="text-lg font-bold text-white">P95 / P99</span>
            <span className="text-[10px] text-neutral-500 block">AI Root-Cause</span>
          </div>
          <div className="p-3.5 rounded-xl bg-neutral-950/60 border border-neutral-800/80">
            <span className="text-[10px] text-neutral-500 uppercase block">Tracing</span>
            <span className="text-lg font-bold text-white">Waterfall</span>
            <span className="text-[10px] text-neutral-500 block">N+1 & SQL Spans</span>
          </div>
        </div>
      </section>

      {/* Interactive Feature Architecture Showcase */}
      <section className="max-w-6xl mx-auto space-y-12 relative z-10">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
            Platform Capabilities
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-white">
            Architected for Modern Engineering Teams
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-7 rounded-2xl bg-neutral-950/70 border border-neutral-800 hover:border-neutral-700 transition duration-300 space-y-4 backdrop-blur-md group">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-white group-hover:scale-110 transition">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Precision Traffic Simulation</h3>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">
              Model complex multi-step user transactions with customizable ramp-ups, spikes, constant saturation, and stress conditions.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-neutral-950/70 border border-neutral-800 hover:border-neutral-700 transition duration-300 space-y-4 backdrop-blur-md group">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-white group-hover:scale-110 transition">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Distributed Waterfall Tracing</h3>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">
              Correlate latency spikes directly with PostgreSQL sequential scans, ORM query loops, and connection pool saturation points.
            </p>
          </div>

          <div className="p-7 rounded-2xl bg-neutral-950/70 border border-neutral-800 hover:border-neutral-700 transition duration-300 space-y-4 backdrop-blur-md group">
            <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-neutral-700/80 flex items-center justify-center text-white group-hover:scale-110 transition">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">Controlled Optimization Lab</h3>
            <p className="text-xs text-neutral-400 leading-relaxed font-light">
              Scientifically compare before-and-after runs to calculate validated SLA scorecards (e.g. -45% latency drop, +85% throughput).
            </p>
          </div>
        </div>
      </section>

      {/* Terminal Preview Card */}
      <section className="max-w-4xl mx-auto p-8 rounded-3xl bg-neutral-950 border border-neutral-800 relative z-10 shadow-2xl backdrop-blur-xl space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <div className="flex items-center space-x-2">
            <span className="w-3 h-3 rounded-full bg-neutral-700" />
            <span className="w-3 h-3 rounded-full bg-neutral-700" />
            <span className="w-3 h-3 rounded-full bg-neutral-700" />
            <span className="text-neutral-500 ml-2">scalelab-worker --fleet --sharded</span>
          </div>
          <span className="text-[10px] text-neutral-500">LIVE WORKER FLEET</span>
        </div>
        <div className="space-y-1.5 text-neutral-400">
          <div className="text-neutral-200">$ scalelab test run --scenario catalog-peak-traffic --vus 250</div>
          <div className="text-neutral-500">✔ Target safety verified: http://localhost:4000/api/health</div>
          <div className="text-neutral-300">⚡ Dispatching load across 3 distributed worker nodes...</div>
          <div className="text-white">● [Tick 14s] VUs: 250 | RPS: 1,840 | P95: 38ms | Error Rate: 0.00%</div>
          <div className="text-neutral-500">✔ Diagnostic completed: 0 critical bottlenecks detected. SLA targets satisfied.</div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="text-center max-w-xl mx-auto space-y-4 relative z-10 pb-8">
        <h3 className="text-2xl font-bold text-white">
          Begin Benchmark Engineering
        </h3>
        <p className="text-xs text-neutral-400">
          Join engineering teams using reproducible telemetry to optimize their software.
        </p>
        <div className="pt-2">
          <Link
            href="/register"
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold text-xs transition shadow-xl"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
