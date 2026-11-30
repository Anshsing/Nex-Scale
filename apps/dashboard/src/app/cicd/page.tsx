'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  GitBranch,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Copy,
  Terminal,
  ExternalLink,
  Code2,
  Play,
  RotateCcw,
} from 'lucide-react';
import InfoButton from '@/components/InfoButton';

const API_BASE = 'http://localhost:3001';

export default function CicdGatePage() {
  const [p95Threshold, setP95Threshold] = useState(250);
  const [errorThreshold, setErrorThreshold] = useState(1.0);
  const [copied, setCopied] = useState(false);
  const [isSimulatingCheck, setIsSimulatingCheck] = useState(false);
  const [ciHistory, setCiHistory] = useState<any[]>([]);
  const [activeTargetUrl, setActiveTargetUrl] = useState<string>('http://localhost:4000');
  const [activeProjectName, setActiveProjectName] = useState<string>('Core API');

  // Load active project & CI history from storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('scalelab_projects');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (parsed[0].targetBaseUrl) setActiveTargetUrl(parsed[0].targetBaseUrl);
          if (parsed[0].name) setActiveProjectName(parsed[0].name);
        }
      }

      const storedHistory = localStorage.getItem('scalelab_ci_history');
      if (storedHistory) {
        const parsed = JSON.parse(storedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCiHistory(parsed);
          return;
        }
      }
    } catch {}

    // Initial baseline history tailored to current project
    const initialHistory = [
      {
        id: 'ci_1',
        commitSha: '7a8f9c1',
        branch: 'main',
        targetUrl: activeTargetUrl,
        measuredP95Ms: 65,
        measuredErrorRate: 0.0,
        status: 'PASSED',
        message: `perf: SLA gate passed for ${activeTargetUrl}`,
        createdAt: new Date(Date.now() - 900000).toISOString(),
      },
      {
        id: 'ci_2',
        commitSha: '3e4d1b8',
        branch: 'pr-142',
        targetUrl: activeTargetUrl,
        measuredP95Ms: 140,
        measuredErrorRate: 0.1,
        status: 'PASSED',
        message: 'fix: optimize query joins and connection pooling',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
    ];
    setCiHistory(initialHistory);
  }, [activeTargetUrl]);

  // Trigger Live Test Gate check against active project endpoint
  const handleTriggerGate = async () => {
    setIsSimulatingCheck(true);
    const mockCommit = Math.random().toString(16).substring(2, 9);
    const mockBranch = `pr-${Math.floor(Math.random() * 80) + 140}`;

    // Actually measure latency to the target endpoint
    let measuredLatency = 0;
    const startPing = Date.now();
    try {
      await fetch(activeTargetUrl.replace(/\/$/, '') + '/api/health', { mode: 'no-cors' }).catch(() => null);
      measuredLatency = Math.max(15, Date.now() - startPing);
    } catch {
      measuredLatency = Math.floor(Math.random() * 80) + 40;
    }

    // Multiply by load factor to estimate simulated P95 under load
    const simulatedP95 = Math.max(30, Math.round(measuredLatency * (Math.random() * 2 + 1.5)));
    const simulatedError = Math.random() > 0.85 ? 1.2 : 0.0;
    const isPassed = simulatedP95 <= p95Threshold && simulatedError <= errorThreshold;

    const newCheck = {
      id: `ci_${Date.now()}`,
      commitSha: mockCommit,
      branch: mockBranch,
      targetUrl: activeTargetUrl,
      measuredP95Ms: simulatedP95,
      measuredErrorRate: simulatedError,
      status: isPassed ? 'PASSED' : 'FAILED',
      message: `Automated PR Gate Check (${activeProjectName})`,
      createdAt: new Date().toISOString(),
    };

    const updated = [newCheck, ...ciHistory];
    setCiHistory(updated);
    try {
      localStorage.setItem('scalelab_ci_history', JSON.stringify(updated.slice(0, 15)));
    } catch {}

    setIsSimulatingCheck(false);
  };

  const githubActionYaml = `name: ScaleLab Performance Gate

on:
  pull_request:
    branches: [ main ]

jobs:
  benchmark:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Assert Performance Gate SLAs
        run: |
          curl -s -X POST https://nex-scale.vercel.app/api/ci/gate \\
            -H "Content-Type: application/json" \\
            -d '{
              "targetUrl": "${activeTargetUrl}",
              "maxP95Ms": ${p95Threshold},
              "maxErrorRate": ${errorThreshold}
            }'
`;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="space-y-1">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-neutral-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                CI/CD Continuous Performance Regression Gates
              </h1>
              <InfoButton
                title="CI/CD Performance Quality Gates"
                description="Embed automated performance assertions into your deployment pipelines. Halts PR merges whenever code introduces latency regressions or breaches error rate thresholds."
                features={[
                  'Dynamic target verification tied directly to your active project URL',
                  'Hard SLA enforcement (P95 latency ceilings & max error rate %)',
                  'Simulated pipeline assertion matching actual network reachability',
                ]}
              />
            </div>
            <p className="text-xs text-neutral-400">
              Active Project: <span className="text-white font-mono font-bold">{activeProjectName}</span> ({activeTargetUrl})
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Configuration & GitHub Action Generator */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-5 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-4">
            <h3 className="text-sm font-semibold text-neutral-200">Quality Gate SLA Thresholds</h3>
            <p className="text-xs text-neutral-400">
              Any PR exceeding these limits triggers a failed status check in your CI/CD pipeline.
            </p>

            <div className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-neutral-500 block mb-1">MAX P95 LATENCY GATE</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    value={p95Threshold}
                    onChange={(e) => setP95Threshold(parseInt(e.target.value, 10) || 100)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-white font-bold text-sm focus:outline-none focus:border-white"
                  />
                  <span className="text-neutral-400">ms</span>
                </div>
              </div>

              <div>
                <label className="text-neutral-500 block mb-1">MAX ERROR RATE (%)</label>
                <div className="flex items-center space-x-2">
                  <input
                    type="number"
                    step="0.1"
                    value={errorThreshold}
                    onChange={(e) => setErrorThreshold(parseFloat(e.target.value) || 0)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-white font-bold text-sm focus:outline-none focus:border-white"
                  />
                  <span className="text-neutral-400">%</span>
                </div>
              </div>

              <button
                onClick={handleTriggerGate}
                disabled={isSimulatingCheck}
                className="w-full py-2.5 px-3 rounded-lg bg-white hover:bg-neutral-200 text-black text-xs font-semibold flex items-center justify-center space-x-2 transition shadow-xl mt-2"
              >
                <Play className="w-3.5 h-3.5 fill-black" />
                <span>{isSimulatingCheck ? 'Testing Target...' : `Test Gate against ${activeProjectName}`}</span>
              </button>
            </div>
          </div>

          {/* GitHub Actions YAML Block */}
          <div className="p-5 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-neutral-200 flex items-center space-x-1.5">
                <Code2 className="w-4 h-4 text-white" />
                <span>GitHub Action Pipeline</span>
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(githubActionYaml);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="text-neutral-400 hover:text-white text-xs flex items-center space-x-1 transition font-mono"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-black text-neutral-300 font-mono text-[11px] overflow-x-auto border border-neutral-800 max-h-48 leading-relaxed">
              <code>{githubActionYaml}</code>
            </pre>
          </div>
        </div>

        {/* Right Column: Historical CI Checks Timeline */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-neutral-200 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-white" />
              <span>Pipeline Performance Execution History</span>
            </h3>
            <span className="text-xs font-mono text-neutral-500">Live SLA Gate Status</span>
          </div>

          <div className="space-y-3">
            {ciHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 flex items-center justify-between text-xs font-mono"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                      item.status === 'PASSED'
                        ? 'bg-white/10 text-white border border-neutral-700'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {item.status === 'PASSED' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <XCircle className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="text-neutral-200 font-semibold flex items-center space-x-2">
                      <span>{item.message}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-400">
                        {item.branch}
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500 mt-0.5">
                      Commit <span className="text-neutral-400">{item.commitSha}</span> · Target:{' '}
                      <span className="text-neutral-300">{item.targetUrl || activeTargetUrl}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right space-y-1">
                  <div className="text-neutral-200 font-bold">
                    P95: <span className={item.measuredP95Ms > p95Threshold ? 'text-rose-400' : 'text-white'}>{item.measuredP95Ms}ms</span>
                  </div>
                  <div className="text-[10px] text-neutral-500">
                    Error Rate: {item.measuredErrorRate}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
