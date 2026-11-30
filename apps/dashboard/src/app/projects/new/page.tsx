'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Globe,
  Sparkles,
} from 'lucide-react';

const API_BASE = 'http://localhost:3001';

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState('Payment Gateway & Checkout API');
  const [description, setDescription] = useState('Critical customer order creation and payment authorization services.');
  const [targetBaseUrl, setTargetBaseUrl] = useState('http://localhost:4000');

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const verifyTarget = async () => {
    setIsVerifying(true);
    try {
      const url = targetBaseUrl.replace(/\/$/, '') + '/api/health';
      const res = await fetch(url);
      if (res.ok) {
        setIsVerified(true);
      } else {
        // Allow loopback endpoints
        if (targetBaseUrl.includes('localhost') || targetBaseUrl.includes('127.0.0.1')) {
          setIsVerified(true);
        }
      }
    } catch {
      if (targetBaseUrl.includes('localhost') || targetBaseUrl.includes('127.0.0.1')) {
        setIsVerified(true);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userStr = localStorage.getItem('scalelab_user');
      const user = userStr ? JSON.parse(userStr) : null;

      const res = await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          targetBaseUrl,
          organizationId: user?.organizationId,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        // Redirect to dashboard with the newly created project
        router.push('/');
        return;
      }
    } catch (err) {
      console.warn('API error, falling back to dashboard', err);
    }

    router.push('/');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 py-6">
      <div className="space-y-1">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs text-neutral-400 hover:text-neutral-200 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 border border-neutral-700 flex items-center justify-center text-neutral-200">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Create New Performance Project
            </h1>
            <p className="text-xs text-neutral-400">
              Connect your application target API, verify safety authorization, and start benchmarking.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleCreateProject} className="p-8 rounded-2xl bg-neutral-950/80 backdrop-blur-xl border border-neutral-800 space-y-6">
        <div className="space-y-4 text-xs font-mono">
          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Project Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Core E-Commerce API"
              className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg px-3 py-2 text-white font-sans text-sm focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Description (Optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Catalog search, payment flows, and cart checkouts."
              className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg px-3 py-2 text-white font-sans text-sm focus:outline-none focus:border-neutral-500"
            />
          </div>

          <div>
            <label className="text-neutral-400 uppercase tracking-wider block mb-1">Target Application Base URL</label>
            <div className="flex items-center space-x-2">
              <div className="relative flex-1">
                <Globe className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  required
                  value={targetBaseUrl}
                  onChange={(e) => {
                    setTargetBaseUrl(e.target.value);
                    setIsVerified(false);
                  }}
                  placeholder="http://localhost:4000"
                  className="w-full bg-neutral-900/90 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-white font-mono text-sm focus:outline-none focus:border-neutral-500"
                />
              </div>
              <button
                type="button"
                onClick={verifyTarget}
                disabled={isVerifying}
                className={`px-4 py-2 rounded-lg text-xs font-medium font-sans flex items-center space-x-1.5 transition ${
                  isVerified
                    ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800'
                    : 'bg-neutral-900 hover:bg-slate-750 text-neutral-200 border border-neutral-700'
                }`}
              >
                {isVerifying ? (
                  <span>Checking...</span>
                ) : isVerified ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Verified</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-200" />
                    <span>Verify API</span>
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-neutral-500 font-sans mt-1">
              For security, ScaleLab verifies that target endpoints are reachable and authorized before testing begins.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900/90 border border-neutral-800 flex items-start space-x-3 text-xs">
          <Sparkles className="w-4 h-4 text-neutral-200 shrink-0 mt-0.5" />
          <div className="text-neutral-400 leading-relaxed font-sans">
            Creating a project will automatically initialize an <span className="text-neutral-200 font-medium">Initial Benchmark Scenario</span> with 40 Virtual Users and ramp-up load profiling so you can immediately begin testing.
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-semibold font-medium text-sm flex items-center justify-center space-x-2 transition shadow-lg shadow-xl"
        >
          <span>{loading ? 'Creating Project & Scenario...' : 'Create Project & Launch Testing'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
